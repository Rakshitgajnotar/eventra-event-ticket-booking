import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Sparkles, ArrowRight, Ticket } from 'lucide-react';
import {
  FALLBACK_EVENT_IMAGE,
  formatCurrency,
  formatDate,
  formatTime,
  getCategoryStyle,
  isEventPast,
  isEventSoldOut,
} from '../utils/formatters';
import { Button } from './ui/Button';

export function FeaturedEventCard({ event }) {
  if (!event) return null;
  const style = getCategoryStyle(event.category);
  const past = isEventPast(event);
  const soldOut = isEventSoldOut(event);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-glass"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="relative min-h-[280px] lg:col-span-7 overflow-hidden">
          <img
            src={event.image || FALLBACK_EVENT_IMAGE}
            alt={event.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_EVENT_IMAGE;
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/25 via-transparent to-transparent" />

          <div className="absolute top-5 left-5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 px-3.5 py-1 text-xs font-bold text-white shadow-glow">
              <Sparkles className="h-3.5 w-3.5" />
              Featured Spotlight
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${style.overlayBadge}`}>
              {event.category}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10 bg-white">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono font-semibold uppercase tracking-wider text-violet-700">
                {event.eventCode}
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <Ticket className="h-3.5 w-3.5" />
                {soldOut ? 'Sold Out' : `${event.availableSeats} seats open`}
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
              {event.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
              {event.description}
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-violet-600 shrink-0" />
                <span>
                  {formatDate(event.date)} • {formatTime(event.time)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-orange-500 shrink-0" />
                <span>{event.venue}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Starting at</span>
              <p className="font-display text-2xl font-extrabold text-slate-900">
                {formatCurrency(event.price)}
              </p>
            </div>
            <Link to={`/events/${event._id}`}>
              <Button size="lg">
                {past || soldOut ? 'Explore Event' : 'Book Tickets'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
