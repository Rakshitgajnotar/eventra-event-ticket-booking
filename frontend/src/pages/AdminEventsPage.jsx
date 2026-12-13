import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { eventService } from '../services/eventService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { DataTable } from '../components/DataTable';
import { EventFormModal } from '../components/EventFormModal';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import {
  EVENT_CATEGORIES,
  formatCurrency,
  formatDate,
  isEventPast,
  isEventSoldOut,
} from '../utils/formatters';

export function AdminEventsPage() {
  const toast = useToast();

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [seatsTarget, setSeatsTarget] = useState(null);
  const [addingSeats, setAddingSeats] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventService.getEvents({
        search: debouncedSearch,
        category,
        page,
        limit: 8,
        sort: 'newest',
      });
      setEvents(data.events || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error('Failed to load events', err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, page, toast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSaveEvent = async (payload) => {
    setSaving(true);
    try {
      if (editingEvent) {
        await eventService.updateEvent(editingEvent._id, payload);
        toast.success('Event updated', `${payload.name} has been updated.`);
      } else {
        await eventService.createEvent(payload);
        toast.success('Event published', `${payload.name} is now live.`);
      }
      setFormOpen(false);
      setEditingEvent(null);
      await loadEvents();
    } finally {
      setSaving(false);
    }
  };

  const handleAddSeats = async (eventId, seatsToAdd) => {
    setAddingSeats(true);
    try {
      await eventService.addSeats(eventId, seatsToAdd);
      toast.success('Seats added', `Added ${seatsToAdd} new seats to capacity.`);
      setSeatsTarget(null);
      await loadEvents();
    } catch (err) {
      toast.error('Failed to add seats', err.message);
    } finally {
      setAddingSeats(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventService.deleteEvent(deleteTarget._id);
      toast.success('Event deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      toast.error('Delete failed', err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Event',
      render: (row) => (
        <div className="min-w-[200px]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-violet-700">
              {row.eventCode}
            </span>
            {row.featured && <Badge variant="orange">Featured</Badge>}
          </div>
          <p className="font-semibold text-slate-900 mt-0.5">{row.name}</p>
          <p className="text-xs text-slate-500">{row.venue}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="violet">{row.category}</Badge>,
    },
    {
      key: 'date',
      header: 'Schedule',
      render: (row) => (
        <div className="text-xs">
          <p className="text-slate-900 font-semibold">{formatDate(row.date)}</p>
          <p className="text-slate-500">{row.time}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (row) => (
        <span className="font-semibold text-slate-900">{formatCurrency(row.price)}</span>
      ),
    },
    {
      key: 'seats',
      header: 'Inventory',
      render: (row) => {
        const past = isEventPast(row);
        const soldOut = isEventSoldOut(row);
        return (
          <div className="text-xs space-y-1">
            <p className="text-slate-900 font-semibold">
              {row.availableSeats} / {row.totalSeats} left
            </p>
            {past ? (
              <Badge variant="muted">Ended</Badge>
            ) : soldOut ? (
              <Badge variant="danger">Sold Out</Badge>
            ) : (
              <Badge variant="success">On Sale</Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title="Add Seats"
            onClick={() => setSeatsTarget(row)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Edit Event"
            onClick={() => {
              setEditingEvent(row);
              setFormOpen(true);
            }}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Delete Event"
            onClick={() => setDeleteTarget(row)}
            className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search name, code, or venue..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10"
            />
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 focus:border-violet-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <Button
          onClick={() => {
            setEditingEvent(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton type="table" count={6} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={events}
            emptyMessage="No events match your current search or filter."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-600">
                Total: <strong className="text-slate-900">{pagination.total}</strong> events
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

      <EventFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        initialEvent={editingEvent}
        onSubmit={handleSaveEvent}
        loading={saving}
      />

      <AddSeatsModal
        open={Boolean(seatsTarget)}
        onClose={() => setSeatsTarget(null)}
        event={seatsTarget}
        onSubmit={handleAddSeats}
        loading={addingSeats}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this event?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}"? Confirmed bookings for this event will be marked cancelled.`}
        confirmLabel="Delete Event"
        loading={deleting}
      />
    </div>
  );
}
