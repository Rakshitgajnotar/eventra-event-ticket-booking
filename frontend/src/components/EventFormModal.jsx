import { useEffect, useState } from 'react';
import { Dialog } from './ui/Dialog';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Button } from './ui/Button';
import { EVENT_CATEGORIES } from '../utils/formatters';

const emptyForm = {
  eventCode: '',
  name: '',
  description: '',
  category: 'Concert',
  venue: '',
  date: '',
  time: '19:30',
  price: '',
  totalSeats: '',
  image:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80',
  featured: false,
};

export function EventFormModal({ open, onClose, initialEvent, onSubmit, loading = false }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialEvent) {
      const formattedDate = initialEvent.date
        ? new Date(initialEvent.date).toISOString().slice(0, 10)
        : '';
      setForm({
        eventCode: initialEvent.eventCode || '',
        name: initialEvent.name || '',
        description: initialEvent.description || '',
        category: initialEvent.category || 'Concert',
        venue: initialEvent.venue || '',
        date: formattedDate,
        time: initialEvent.time || '19:30',
        price: initialEvent.price ?? '',
        totalSeats: initialEvent.totalSeats ?? '',
        image: initialEvent.image || emptyForm.image,
        featured: Boolean(initialEvent.featured),
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
  }, [initialEvent, open]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.venue.trim() || !form.date || !form.description.trim()) {
      setError('Please complete all required fields.');
      return;
    }

    const payload = {
      ...(form.eventCode.trim() ? { eventCode: form.eventCode.trim().toUpperCase() } : {}),
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      venue: form.venue.trim(),
      date: form.date,
      time: form.time.trim(),
      price: Number(form.price),
      totalSeats: Number(form.totalSeats),
      image: form.image.trim(),
      featured: Boolean(form.featured),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Failed to save event');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialEvent ? 'Edit Event' : 'Create New Event'}
      description={
        initialEvent
          ? 'Update event schedule, pricing, or venue configuration.'
          : 'Publish a new live experience to the EVENTRA catalog.'
      }
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="evt-code">Event Code</Label>
            <Input
              id="evt-code"
              placeholder="EVT-2001 (auto)"
              value={form.eventCode}
              onChange={(e) => handleChange('eventCode', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="evt-name">Event Name *</Label>
            <Input
              id="evt-name"
              placeholder="e.g. Midnight Symphony Live"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="evt-cat">Category *</Label>
            <select
              id="evt-cat"
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="evt-venue">Venue *</Label>
            <Input
              id="evt-venue"
              placeholder="Madison Square Garden, New York"
              value={form.venue}
              onChange={(e) => handleChange('venue', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <Label htmlFor="evt-date">Date *</Label>
            <Input
              id="evt-date"
              type="date"
              value={form.date}
              onChange={(e) => handleChange('date', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="evt-time">Time *</Label>
            <Input
              id="evt-time"
              type="time"
              value={form.time}
              onChange={(e) => handleChange('time', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="evt-price">Price ($) *</Label>
            <Input
              id="evt-price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange('price', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="evt-seats">Total Seats *</Label>
            <Input
              id="evt-seats"
              type="number"
              min="1"
              value={form.totalSeats}
              onChange={(e) => handleChange('totalSeats', e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="evt-image">Cover Image URL *</Label>
          <Input
            id="evt-image"
            type="url"
            value={form.image}
            onChange={(e) => handleChange('image', e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="evt-desc">Description *</Label>
          <textarea
            id="evt-desc"
            rows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe the atmosphere, lineup, and guest experience..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            required
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => handleChange('featured', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-violet-600"
          />
          Feature this event in Hero & Spotlight sections
        </label>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : initialEvent ? 'Save Changes' : 'Publish Event'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
