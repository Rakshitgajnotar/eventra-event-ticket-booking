import { SlidersHorizontal, RotateCcw, Calendar, DollarSign, Tag } from 'lucide-react';
import { EVENT_CATEGORIES } from '../utils/formatters';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Button } from './ui/Button';

export function FilterSidebar({ filters, onChange, onClear }) {
  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const hasActiveFilters = Boolean(
    filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.startDate ||
      filters.endDate ||
      (filters.sort && filters.sort !== 'date_asc')
  );

  return (
    <aside className="glass-card rounded-3xl p-6 space-y-6 h-fit lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-violet-600" />
          <h2 className="font-display text-base font-bold text-slate-900">Refine Events</h2>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      <div>
        <Label className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-violet-600" />
          Category
        </Label>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleField('category', '')}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
              !filters.category
                ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50'
            }`}
          >
            All
          </button>
          {EVENT_CATEGORIES.map((category) => {
            const active = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleField('category', active ? '' : category)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label className="flex items-center gap-1.5">
          <DollarSign className="h-3.5 w-3.5 text-orange-500" />
          Price Range (USD)
        </Label>
        <div className="grid grid-cols-2 gap-2.5 mt-2">
          <Input
            type="number"
            min="0"
            placeholder="Min $"
            value={filters.minPrice || ''}
            onChange={(e) => handleField('minPrice', e.target.value)}
          />
          <Input
            type="number"
            min="0"
            placeholder="Max $"
            value={filters.maxPrice || ''}
            onChange={(e) => handleField('maxPrice', e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-violet-600" />
          Date Window
        </Label>
        <div className="space-y-2.5 mt-2">
          <div>
            <span className="text-[11px] font-medium text-slate-500 block mb-1">From</span>
            <Input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleField('startDate', e.target.value)}
            />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 block mb-1">To</span>
            <Input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleField('endDate', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="sort-select">Sort By</Label>
        <select
          id="sort-select"
          value={filters.sort || 'date_asc'}
          onChange={(e) => handleField('sort', e.target.value)}
          className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 focus:border-violet-500 focus:outline-none cursor-pointer"
        >
          <option value="date_asc">Date: Soonest First</option>
          <option value="date_desc">Date: Latest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" size="sm" onClick={onClear} className="w-full">
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </Button>
      )}
    </aside>
  );
}
