import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { TicketQuantitySelector } from '../components/TicketQuantitySelector';
import { BookingModal } from '../components/BookingModal';
import { DigitalTicketModal } from '../components/DigitalTicketModal';
import { EventCard } from '../components/EventCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  FALLBACK_EVENT_IMAGE,
  formatCurrency,
  formatDate,
  formatTime,
  getCategoryStyle,
  isEventPast,
  isEventSoldOut,
} from '../utils/formatters';

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [tickets, setTickets] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getEventById(id);
      setEvent(data.event);
      setRelatedEvents(data.relatedEvents || []);
      setTickets(1);
    } catch (err) {
      setError(err.message || 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleBookClick = () => {
    if (!isAuthenticated) {
      toast.info('Sign in required', 'Please log in to complete your ticket reservation.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    setBookingLoading(true);
    try {
      const res = await bookingService.createBooking({ eventId: event._id, tickets });
      setModalOpen(false);
      toast.success(
        'Tickets Confirmed!',
        `Reference ${res.booking.bookingReference} • ${tickets} seat(s) reserved.`
      );
      await loadEvent();
      setConfirmedBooking(res.booking);
    } catch (err) {
      toast.error('Booking Failed', err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 animate-pulse">
        <div className="h-96 rounded-[2rem] bg-slate-200" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 h-64 rounded-3xl bg-slate-100" />
          <div className="h-72 rounded-3xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-600" />
        <h1 className="font-display text-2xl font-bold text-slate-900">Event Not Available</h1>
        <p className="text-sm text-slate-600">{error || 'This event could not be found.'}</p>
        <Link to="/events">
          <Button variant="secondary" className="mt-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Button>
        </Link>
      </div>
    );
  }

  const past = isEventPast(event);
  const soldOut = isEventSoldOut(event);
  const bookingDisabled = past || soldOut;
  const style = getCategoryStyle(event.category);
  const totalPrice = Number(event.price || 0) * tickets;
  const maxSelectable = Math.min(20, Math.max(1, event.availableSeats || 1));
  const seatPercent = event.totalSeats
    ? Math.round((event.availableSeats / event.totalSeats) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16 pb-20">
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-violet-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Events
        </Link>
      </div>

      {/* Hero Cover */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl"
      >
        <div className="aspect-[16/8] min-h-[280px] max-h-[480px] w-full overflow-hidden">
          <img
            src={event.image || FALLBACK_EVENT_IMAGE}
            alt={event.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_EVENT_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${style.overlayBadge}`}>
              {event.category}
            </span>
            <span className="rounded-full border border-white/25 bg-slate-950/60 px-3 py-1 text-xs font-mono text-white backdrop-blur-md">
              {event.eventCode}
            </span>
            {past && <Badge className="bg-slate-900/80 text-white border-white/20">Event Ended</Badge>}
            {!past && soldOut && (
              <Badge className="bg-rose-600/90 text-white border-rose-400/30">Sold Out</Badge>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-4xl">
            {event.name}
          </h1>
        </div>
      </motion.div>

      {/* Main Details + Booking Panel */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 bg-white">
            <h2 className="font-display text-2xl font-bold text-slate-900">About This Experience</h2>
            <p className="text-base leading-relaxed text-slate-600 whitespace-pre-line">
              {event.description}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-4 border-t border-slate-100">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Calendar className="h-5 w-5 text-violet-600" />
                <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Date
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(event.date)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Clock className="h-5 w-5 text-orange-500" />
                <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Doors Open
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{formatTime(event.time)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <MapPin className="h-5 w-5 text-emerald-600" />
                <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Venue
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{event.venue}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24 border-violet-200 bg-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Standard Admission
                </p>
                <p className="mt-1 font-display text-4xl font-extrabold text-slate-900">
                  {formatCurrency(event.price)}
                  <span className="text-sm font-normal text-slate-500"> / ticket</span>
                </p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-semibold text-violet-800">
                  <Ticket className="h-3.5 w-3.5 text-violet-600" />
                  {event.availableSeats} / {event.totalSeats} left
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Seat Availability</span>
                <span>{seatPercent}% remaining</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-orange-500 transition-all duration-500"
                  style={{ width: `${seatPercent}%` }}
                />
              </div>
            </div>

            {bookingDisabled ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                {past
                  ? 'This event has already taken place. Ticket reservations are closed.'
                  : 'All tickets for this event are currently sold out.'}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Ticket Quantity</p>
                    <p className="text-xs text-slate-500">Max {maxSelectable} per order</p>
                  </div>
                  <TicketQuantitySelector
                    value={tickets}
                    max={maxSelectable}
                    onChange={setTickets}
                  />
                </div>

                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {tickets} × {formatCurrency(event.price)}
                    </span>
                    <span className="font-medium text-slate-900">{formatCurrency(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-xs">
                    <span>Service & Digital Pass Fee</span>
                    <span className="text-emerald-700 font-semibold">Included</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center">
                    <span className="font-semibold text-slate-900">Total Amount</span>
                    <span className="font-display text-2xl font-extrabold text-gradient">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>
              </>
            )}

            <Button
              size="lg"
              className="w-full"
              disabled={bookingDisabled}
              onClick={handleBookClick}
            >
              <Sparkles className="h-4 w-4" />
              {past ? 'Booking Closed (Past Event)' : soldOut ? 'Sold Out' : 'Book Now'}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Instant seat lock • Free pre-event cancellation
            </div>
          </div>
        </div>
      </div>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
                Similar Experiences
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                More in {event.category}
              </h2>
            </div>
            <Link to={`/events?category=${encodeURIComponent(event.category)}`}>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedEvents.map((rel) => (
              <EventCard key={rel._id} event={rel} />
            ))}
          </div>
        </section>
      )}

      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={event}
        tickets={tickets}
        onConfirm={handleConfirmBooking}
        loading={bookingLoading}
      />

      <DigitalTicketModal
        open={Boolean(confirmedBooking)}
        onClose={() => setConfirmedBooking(null)}
        booking={confirmedBooking}
        onViewAllBookings={() => {
          setConfirmedBooking(null);
          navigate('/my-bookings');
        }}
      />
    </div>
  );
}
