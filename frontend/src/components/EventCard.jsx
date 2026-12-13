import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Ticket, ArrowUpRight } from 'lucide-react';
import {
  FALLBACK_EVENT_IMAGE,
  formatCurrency,
  formatShortDate,
  formatTime,
  getCategoryStyle,
  isEventPast,
  isEventSoldOut,
} from '../utils/formatters';
import { Badge } from './ui/Badge';

export function EventCard({ event }) {
  const { month, day } = formatShortDate(event.date);
  const categoryStyle = getCategoryStyle(event.category);
  const past = isEventPast(event);
  const soldOut = isEventSoldOut(event);
  const occupancy = event.totalSeats
    ? Math.round(((event.totalSeats - event.availableSeats) / event.totalSeats) * 100)
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.28 }}
      className="group glass-card flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:border-violet-300 hover:shadow-glow"
    >
      <Link to={`/events/${event._id}`} className="relative aspect-[16/10] overflow-hidden block">
        <img
          src={event.image || FALLBACK_EVENT_IMAGE}
          alt={event.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_EVENT_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />

        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md shadow-sm ${categoryStyle.overlayBadge}`}
          >
            {event.category}
          </span>
          {past && <Badge className="bg-slate-900/80 text-white border-white/20">Ended</Badge>}
          {!past && soldOut && (
            <Badge className="bg-rose-600/90 text-white border-rose-400/30">Sold Out</Badge>
          )}
        </div>

        <div className="absolute top-3.5 right-3.5 flex flex-col items-center rounded-2xl border border-white/40 bg-white/95 px-3 py-1.5 text-center shadow-md backdrop-blur-md">
          <span className="text-[10px] font-bold tracking-widest text-orange-600">{month}</span>
          <span className="font-display text-lg font-extrabold leading-tight text-slate-900">{day}</span>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between">
          <span className="rounded-lg bg-slate-950/65 px-2.5 py-1 text-[11px] font-mono text-white backdrop-blur-md">
            {event.eventCode}
          </span>
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-sm">
            {formatCurrency(event.price)}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 bg-white">
        <div>
          <Link to={`/events/${event._id}`}>
            <h3 className="font-display text-lg font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-violet-700 transition-colors">
              {event.name}
            </h3>
          </Link>

          <div className="mt-3 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-orange-500 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-violet-600 shrink-0" />
              <span>{formatTime(event.time)}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="inline-flex items-center gap-1.5 text-slate-700 font-semibold">
              <Ticket className="h-3.5 w-3.5 text-violet-600" />
              {soldOut ? '0 seats left' : `${event.availableSeats} seats left`}
            </span>
            <span className="text-slate-500">{occupancy}% booked</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-orange-500 transition-all duration-500"
              style={{ width: `${Math.min(100, occupancy)}%` }}
            />
          </div>

          <Link
            to={`/events/${event._id}`}
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800"
          >
            <span>{past ? 'View Archive' : soldOut ? 'View Details' : 'Reserve Seats'}</span>
            <ArrowUpRight className="h-4 w-4 text-orange-500" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
