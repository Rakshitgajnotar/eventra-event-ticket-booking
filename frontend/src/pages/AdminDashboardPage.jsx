import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, TicketCheck, DollarSign, Armchair, ArrowRight } from 'lucide-react';
import { adminService } from '../services/adminService';
import { useToast } from '../hooks/useToast';
import { StatCard } from '../components/StatCard';
import {
  BookingTrendsChart,
  RevenueTrendsChart,
  RevenueChart,
  EventOccupancyPanel,
} from '../components/Charts';
import { DataTable } from '../components/DataTable';
import { BookingStatusBadge } from '../components/BookingStatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Button } from '../components/ui/Button';
import { formatCurrency, formatDate } from '../utils/formatters';

export function AdminDashboardPage() {
  const toast = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const data = await adminService.getDashboard();
        if (active) setAnalytics(data);
      } catch (err) {
        if (active) toast.error('Failed to load analytics', err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className="space-y-8">
        <LoadingSkeleton type="stat" />
        <LoadingSkeleton type="table" count={5} />
      </div>
    );
  }

  const overview = analytics?.overview || {
    totalEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
    availableTickets: 0,
    totalSeats: 0,
    confirmedBookings: 0,
  };

  const recentColumns = [
    {
      key: 'bookingReference',
      header: 'Reference',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-violet-700">
          {row.bookingReference}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.user?.name || 'Unknown'}</p>
          <p className="text-xs text-slate-500">{row.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'event',
      header: 'Event',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900 max-w-[220px] truncate">
            {row.event?.name || 'Removed Event'}
          </p>
          <p className="text-xs text-slate-500">{row.event?.category}</p>
        </div>
      ),
    },
    {
      key: 'tickets',
      header: 'Tickets',
      render: (row) => <span className="font-semibold text-slate-900">{row.tickets}</span>,
    },
    {
      key: 'totalPrice',
      header: 'Amount',
      render: (row) => (
        <span className="font-semibold text-slate-900">{formatCurrency(row.totalPrice)}</span>
      ),
    },
    {
      key: 'bookingDate',
      header: 'Booked',
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.bookingDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <BookingStatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Events"
          value={overview.totalEvents}
          subtitle="Active & archived listings"
          icon={CalendarDays}
          accent="violet"
        />
        <StatCard
          title="Active Bookings"
          value={overview.confirmedBookings}
          subtitle={`${overview.cancelledBookings || 0} cancelled excluded`}
          icon={TicketCheck}
          accent="sky"
        />
        <StatCard
          title="Confirmed Revenue"
          value={formatCurrency(overview.totalRevenue)}
          subtitle={`${overview.soldTickets || 0} confirmed tickets sold`}
          icon={DollarSign}
          accent="orange"
        />
        <StatCard
          title="Available Seats"
          value={overview.availableTickets.toLocaleString()}
          subtitle={`Out of ${overview.totalSeats.toLocaleString()} total seats`}
          icon={Armchair}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BookingTrendsChart data={analytics?.bookingTrends || []} />
        <RevenueTrendsChart data={analytics?.bookingTrends || []} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RevenueChart data={analytics?.revenueByCategory || []} />
        <EventOccupancyPanel events={analytics?.eventOccupancy || []} />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Recent Bookings</h2>
            <p className="text-xs text-slate-500">Latest customer ticket reservations</p>
          </div>
          <Link to="/admin/bookings">
            <Button variant="secondary" size="sm">
              View Full Ledger
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <DataTable
          columns={recentColumns}
          data={analytics?.recentBookings || []}
          emptyMessage="No bookings recorded yet."
        />
      </div>
    </div>
  );
}
