import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Clock, MapPin, Printer, Sparkles, Ticket, ArrowRight } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Button } from './ui/Button';
import { BookingStatusBadge } from './BookingStatusBadge';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';

export function DigitalTicketModal({
  open,
  onClose,
  booking,
  onViewAllBookings,
}) {
  if (!booking) return null;

  const event = booking.event || {};
  const qrPayload = JSON.stringify({
    issuer: 'EVENTRA',
    bookingId: booking._id,
    ref: booking.bookingReference,
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      className="max-w-xl p-0 overflow-hidden border-slate-200 bg-white print-ticket-dialog"
    >
      <div id="printable-ticket" className="relative">
        <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-violet-500 to-orange-500 px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-display text-base font-extrabold tracking-[0.18em]">EVENTRA</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                  Official Digital Pass
                </p>
              </div>
            </div>
            <div className="rounded-full bg-white/95 px-1 py-0.5 shadow-sm">
              <BookingStatusBadge status={booking.status} />
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6 bg-white">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-violet-700">
              Booking ID • {booking.bookingReference}
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 leading-snug">
              {event.name || 'Live Event Pass'}
            </h3>
            {event.category && (
              <span className="mt-2 inline-block rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 text-xs font-semibold text-slate-700">
                {event.category}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Calendar className="h-3 w-3 text-violet-600" />
                Date
              </span>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(event.date)}</p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Clock className="h-3 w-3 text-orange-500" />
                Time
              </span>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatTime(event.time)}</p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Ticket className="h-3 w-3 text-emerald-600" />
                Quantity
              </span>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
              </p>
            </div>
            <div className="sm:col-span-3 pt-2 border-t border-slate-200">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3 w-3 text-orange-500" />
                Venue
              </span>
              <p className="mt-0.5 text-sm font-medium text-slate-800">{event.venue || 'TBA'}</p>
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="-ml-9 h-6 w-6 rounded-full bg-slate-100 border border-slate-200" />
            <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
            <div className="-mr-9 h-6 w-6 rounded-full bg-slate-100 border border-slate-200" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Total Paid
                </p>
                <p className="font-display text-3xl font-extrabold text-gradient">
                  {formatCurrency(booking.totalPrice)}
                </p>
              </div>
              <p className="text-xs text-slate-500 font-mono break-all">ID: {booking._id}</p>
              <p className="text-[11px] text-slate-500">
                Present this QR identifier at venue entry.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shrink-0">
              <QRCodeSVG
                value={qrPayload}
                size={112}
                level="M"
                bgColor="#ffffff"
                fgColor="#0F172A"
              />
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <Button variant="secondary" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print Ticket
          </Button>
          <div className="flex items-center gap-2.5">
            {onViewAllBookings && (
              <Button size="sm" onClick={onViewAllBookings}>
                My Bookings
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
