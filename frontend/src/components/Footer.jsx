import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight, Globe, ShieldCheck, Ticket } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative border-t border-slate-200 bg-white pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 shadow-sm">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-extrabold tracking-[0.14em] text-slate-900">
                EVENTRA
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Curated live concerts, global tech summits, championship sports, and premier theatre.
              Instant seat locking, transparent pricing, and effortless digital passes.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified Venues
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium">
                <Ticket className="h-3.5 w-3.5 text-violet-600" />
                Instant E-Tickets
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium">
                <Globe className="h-3.5 w-3.5 text-orange-500" />
                Global Curation
              </span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/events" className="hover:text-violet-700 transition-colors">
                  All Events
                </Link>
              </li>
              <li>
                <Link to="/events?category=Concert" className="hover:text-violet-700 transition-colors">
                  Concerts
                </Link>
              </li>
              <li>
                <Link to="/events?category=Conference" className="hover:text-violet-700 transition-colors">
                  Conferences
                </Link>
              </li>
              <li>
                <Link to="/events?category=Sports" className="hover:text-violet-700 transition-colors">
                  Sports
                </Link>
              </li>
              <li>
                <Link to="/events?category=Theatre" className="hover:text-violet-700 transition-colors">
                  Theatre
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/my-bookings" className="hover:text-violet-700 transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-violet-700 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-violet-700 transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Organizer Studio
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">
              Host flagship experiences, manage real-time seat inventory, and track live ticket
              analytics.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-orange-600 transition-colors"
            >
              Open Admin Dashboard
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} EVENTRA Inc. Crafted for unforgettable live moments.</p>
          <p>Incubyte Full-Stack Assessment • MERN Architecture</p>
        </div>
      </div>
    </footer>
  );
}
