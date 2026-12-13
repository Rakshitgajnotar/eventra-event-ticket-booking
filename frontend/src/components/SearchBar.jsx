import { useState } from 'react';
import { Search, MapPin, Tag, ArrowRight } from 'lucide-react';
import { EVENT_CATEGORIES } from '../utils/formatters';
import { Button } from './ui/Button';

export function SearchBar({
  initialQuery = '',
  initialCategory = '',
  onSearch,
  compact = false,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.({ search: query.trim(), category });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-glass sm:flex-row sm:items-center ${
        compact ? '' : 'sm:rounded-full sm:p-2.5'
      }`}
    >
      <div className="flex flex-1 items-center gap-3 px-3">
        <Search className="h-4 w-4 text-violet-600 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search event name, venue, or city..."
          className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="hidden h-7 w-px bg-slate-200 sm:block" />

      <div className="flex items-center gap-2.5 px-3 sm:w-52">
        <Tag className="h-4 w-4 text-orange-500 shrink-0" />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="w-full bg-transparent py-2 text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
        >
          <option value="" className="bg-white text-slate-900">
            All Categories
          </option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat} className="bg-white text-slate-900">
              {cat}
            </option>
          ))}
        </select>
      </div>

      <Button
        type="submit"
        size="md"
        className={compact ? 'rounded-xl' : 'rounded-full px-6'}
      >
        <MapPin className="h-4 w-4 hidden sm:inline" />
        Find Events
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
