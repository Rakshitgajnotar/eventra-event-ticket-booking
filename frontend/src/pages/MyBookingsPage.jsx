import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Ticket, Clock, ArrowUpRight, Ban, QrCode } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { useToast } from '../hooks/useToast';
import { BookingStatusBadge } from '../components/BookingStatusBadge';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { DigitalTicketModal } from '../components/DigitalTicketModal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Button } from '../components/ui/Button';
import {
  FALLBACK_EVENT_IMAGE,
  formatCurrency,
  formatDate,
  formatTime,
  isEventPast,
} from '../utils/formatters';

export function MyBookingsPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketTarget, setTicketTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error('Failed to load bookings', err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingService.cancelBooking(cancelTarget._id);
      toast.success('Booking Cancelled', 'Your seats have been released back to inventory.');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      toast.error('Cancellation Failed', err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 pb-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
            Digital Passes
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track upcoming reservations, ticket quantities, and cancellation eligibility.
          </p>
        </div>
        <Link to="/events">
          <Button variant="secondary" size="sm">
            Discover More Events
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} type="table" />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No bookings yet"
          description="You haven't reserved tickets for any experiences yet. Explore our live catalog to book your first pass."
          actionLabel="Explore Events"
          onAction={() => navigate('/events')}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, index) => {
            const event = booking.event;
            const past = event ? isEventPast(event) : false;
            const canCancel = booking.status === 'confirmed' && event && !past;

            return (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="glass-card overflow-hidden rounded-3xl p-5 sm:p-6 bg-white"
              >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-col sm:flex-row gap-5 flex-1 min-w-0">
                    <div className="h-28 w-full sm:w-40 shrink-0 overflow-hidden rounded-2xl border border-slate-200">
                      <img
                        src={event?.image || FALLBACK_EVENT_IMAGE}
                        alt={event?.name || 'Event'}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <BookingStatusBadge status={booking.status} />
                        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-violet-700">
                          {booking.bookingReference}
                        </span>
                        {event?.category && (
                          <span className="text-xs font-semibold text-slate-500">
                            {event.category}
                          </span>
                        )}
                      </div>

                      {event ? (
                        <Link
                          to={`/events/${event._id}`}
                          className="block font-display text-xl font-bold text-slate-900 hover:text-violet-700 transition-colors truncate"
                        >
                          {event.name}
                        </Link>
                      ) : (
                        <p className="font-display text-xl font-bold text-slate-500">
                          Event Removed from Catalog
                        </p>
                      )}

                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                        {event && (
                          <>
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-violet-600" />
                              {formatDate(event.date)} • {formatTime(event.time)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-orange-500" />
                              {event.venue}
                            </span>
                          </>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          Booked on {formatDate(booking.bookingDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t border-slate-100 pt-4 md:border-t-0 md:pt-0 shrink-0">
                    <div className="md:text-right">
                      <p className="text-xs text-slate-500">
                        {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                      </p>
                      <p className="font-display text-2xl font-extrabold text-slate-900">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setTicketTarget(booking)}
                      >
                        <QrCode className="h-3.5 w-3.5 text-violet-600" />
                        View Pass
                      </Button>

                      {canCancel ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Cancel Booking
                        </Button>
                      ) : (
                        booking.status === 'confirmed' &&
                        past && (
                          <span className="text-xs text-slate-500">Event already passed</span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <DigitalTicketModal
        open={Boolean(ticketTarget)}
        onClose={() => setTicketTarget(null)}
        booking={ticketTarget}
      />

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel this reservation?"
        description={`This will cancel ${cancelTarget?.tickets || 0} ticket(s) for "${
          cancelTarget?.event?.name || 'this event'
        }" and release those seats back to public inventory.`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Tickets"
        loading={cancelling}
      />
    </div>
  );
}
