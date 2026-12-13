import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { eventService } from '../services/eventService';
import { useDebounce } from '../hooks/useDebounce';
import { SearchBar } from '../components/SearchBar';
import { FilterSidebar } from '../components/FilterSidebar';
import { EventCard } from '../components/EventCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/ui/Button';

export function ExploreEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    sort: searchParams.get('sort') || 'date_asc',
    page: Number(searchParams.get('page')) || 1,
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(filters.search, 300);

  const syncUrlParams = useCallback(
    (nextFilters) => {
      const nextParams = new URLSearchParams();
      Object.entries(nextFilters).forEach(([key, val]) => {
        if (val !== '' && val !== undefined && val !== null && !(key === 'page' && val === 1)) {
          nextParams.set(key, String(val));
        }
      });
      setSearchParams(nextParams, { replace: true });
    },
    [setSearchParams]
  );

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...filters,
        search: debouncedSearch,
        limit: 9,
      };
      const data = await eventService.getEvents(params);
      setEvents(data.events || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Could not load events.');
    } finally {
      setLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    syncUrlParams(filters);
    fetchEvents();
  }, [filters, debouncedSearch, syncUrlParams, fetchEvents]);

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      startDate: '',
      endDate: '',
      sort: 'date_asc',
      page: 1,
    });
  };

  const handleSearchBar = ({ search, category }) => {
    setFilters((prev) => ({
      ...prev,
      search,
      category: category ?? prev.category,
      page: 1,
    }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
              Curated Catalog
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Explore Live Events
            </h1>
          </div>
          <p className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{events.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.total}</span> experiences
          </p>
        </div>

        <SearchBar
          key={`${filters.search}-${filters.category}`}
          initialQuery={filters.search}
          initialCategory={filters.category}
          onSearch={handleSearchBar}
          compact
        />

        <div className="lg:hidden">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="w-full"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showMobileFilters ? 'Hide Filters' : 'Show Filters & Sorting'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className={`lg:col-span-3 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            onClear={handleClearFilters}
          />
        </div>

        <div className="lg:col-span-9 space-y-8">
          {loading ? (
            <LoadingSkeleton count={6} />
          ) : error ? (
            <div className="glass-card rounded-3xl p-10 text-center space-y-4 bg-white">
              <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
              <h3 className="font-display text-xl font-bold text-slate-900">Failed to load events</h3>
              <p className="text-sm text-slate-600">{error}</p>
              <Button onClick={fetchEvents}>Try Again</Button>
            </div>
          ) : events.length === 0 ? (
            <EmptyState
              title="No matching events found"
              description="We couldn't find any experiences matching your current search or filter settings."
              actionLabel="Clear All Filters"
              onAction={handleClearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
                    }
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-slate-600 px-3">
                    Page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
                    <strong className="text-slate-900">{pagination.totalPages}</strong>
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.min(pagination.totalPages, prev.page + 1),
                      }))
                    }
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
