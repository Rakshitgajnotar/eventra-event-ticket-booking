import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  TicketCheck,
  ArrowLeft,
  Sparkles,
  X,
} from 'lucide-react';

const navItems = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Events Studio', to: '/admin/events', icon: CalendarDays },
  { label: 'All Bookings', to: '/admin/bookings', icon: TicketCheck },
];

export function DashboardSidebar({ open, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-gradient-to-r from-violet-50 to-orange-50 text-violet-800 border border-violet-200 shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
    }`;

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white p-5 transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 shadow-sm">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-[0.12em] text-slate-900">
                EVENTRA
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-8 flex-1 space-y-2">
          <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Management
          </p>
          <nav className="space-y-1.5 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={linkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <Link
            to="/events"
            className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 text-violet-600" />
            Back to Public Storefront
          </Link>
        </div>
      </aside>
    </>
  );
}
