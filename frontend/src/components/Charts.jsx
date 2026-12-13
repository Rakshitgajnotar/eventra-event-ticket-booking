import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatCurrency } from '../utils/formatters';

function CustomTooltip({ active, payload, label, isCurrency = false }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 text-xs shadow-xl backdrop-blur-xl">
      <p className="font-semibold text-slate-900 mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-slate-600">
          <span className="capitalize">{entry.name}:</span>
          <span className="font-bold text-slate-900">
            {isCurrency || entry.dataKey === 'revenue'
              ? formatCurrency(entry.value)
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BookingTrendsChart({ data = [] }) {
  return (
    <div className="glass-card rounded-3xl p-6 bg-white">
      <div className="mb-6">
        <h3 className="font-display text-lg font-bold text-slate-900">Booking Velocity</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Confirmed bookings and ticket volume over recent activity
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No confirmed booking trends recorded yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="ticketsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={12} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="tickets"
                name="Tickets"
                stroke="#7C3AED"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#ticketsGradient)"
              />
              <Area
                type="monotone"
                dataKey="bookings"
                name="Bookings"
                stroke="#F97316"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#bookingsGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function RevenueTrendsChart({ data = [] }) {
  return (
    <div className="glass-card rounded-3xl p-6 bg-white">
      <div className="mb-6">
        <h3 className="font-display text-lg font-bold text-slate-900">Revenue Trends</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Daily confirmed ticket revenue trajectory
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No confirmed revenue trends recorded yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748B"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip isCurrency />} />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#F97316"
                strokeWidth={3}
                dot={{ r: 4, fill: '#F97316', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#7C3AED' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function RevenueChart({ data = [] }) {
  return (
    <div className="glass-card rounded-3xl p-6 bg-white">
      <div className="mb-6">
        <h3 className="font-display text-lg font-bold text-slate-900">Revenue by Category</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Confirmed ticket revenue across live event categories
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No revenue data available yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="category" stroke="#64748B" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748B"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip isCurrency />} />
              <Bar dataKey="revenue" name="Revenue" fill="url(#revenueBar)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function EventOccupancyPanel({ events = [] }) {
  return (
    <div className="glass-card rounded-3xl p-6 bg-white">
      <div className="mb-6">
        <h3 className="font-display text-lg font-bold text-slate-900">Event Occupancy</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Seat sell-through across top-performing events
        </p>
      </div>

      {events.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No events found in catalog.
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((evt) => (
            <div key={evt._id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-[11px] text-violet-700 mr-2">
                    {evt.eventCode}
                  </span>
                  <span className="font-semibold text-slate-900 truncate">{evt.name}</span>
                </div>
                <span className="shrink-0 font-semibold text-slate-700">
                  {evt.occupancyRate}% ({evt.soldSeats}/{evt.totalSeats})
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-orange-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, evt.occupancyRate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
