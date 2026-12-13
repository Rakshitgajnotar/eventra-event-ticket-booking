import { useCallback, useEffect, useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminService } from '../services/adminService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { DataTable } from '../components/DataTable';
import { BookingStatusBadge } from '../components/BookingStatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { formatCurrency, formatDate } from '../utils/formatters';

export function AdminBookingsPage() {
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllBookings({
        search: debouncedSearch,
        status,
        page,
        limit: 10,
      });
      setBookings(data.bookings || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error('Failed to load bookings', err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page, toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const columns = [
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
          <p className="font-semibold text-slate-900 max-w-[230px] truncate">
            {row.event?.name || 'Removed Event'}
          </p>
          <p className="text-xs text-slate-500">{row.event?.eventCode}</p>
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
      header: 'Total',
      render: (row) => (
        <span className="font-semibold text-slate-900">{formatCurrency(row.totalPrice)}</span>
      ),
    },
    {
      key: 'bookingDate',
      header: 'Date',
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.bookingDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <BookingStatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search reference, customer, or event..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 focus:border-violet-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton type="table" count={6} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={bookings}
            emptyMessage="No bookings match your search criteria."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-600">
                Total: <strong className="text-slate-900">{pagination.total}</strong> bookings
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="text-xs text-slate-600 px-2">
                  {page} / {pagination.totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
