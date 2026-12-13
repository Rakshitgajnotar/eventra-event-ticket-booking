import { Calendar, MapPin, ShieldCheck, Ticket, Sparkles } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Button } from './ui/Button';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';

export function BookingModal({
  open,
  onClose,
  event,
  tickets,
  onConfirm,
  loading = false,
}) {
  if (!event) return null;
  const totalPrice = Number(event.price || 0) * Number(tickets || 1);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Confirm Your Reservation"
      description="Instant seat allocation with digital pass confirmation."
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-violet-700">
                {event.eventCode}
              </span>
              <h4 className="font-display text-base font-bold text-slate-900 mt-0.5">{event.name}</h4>
            </div>
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
              {event.category}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-violet-600" />
              <span>
                {formatDate(event.date)} at {formatTime(event.time)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-orange-500" />
              <span>{event.venue}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between text-slate-600">
            <span>Ticket Price</span>
            <span className="font-medium text-slate-900">{formatCurrency(event.price)}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-4 w-4 text-violet-600" />
              Quantity
            </span>
            <span className="font-medium text-slate-900">
              {tickets} {tickets === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2.5 flex items-center justify-between">
            <span className="font-semibold text-slate-900">Total Payable</span>
            <span className="font-display text-xl font-extrabold text-gradient">
              {formatCurrency(totalPrice)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Simulated instant reservation (no payment charged). Free cancellation before event start.
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Review Order
          </Button>
          <Button onClick={onConfirm} disabled={loading}>
            <Sparkles className="h-4 w-4" />
            {loading ? 'Securing Seats...' : 'Complete Booking'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
