import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Button } from './ui/Button';

export function AddSeatsModal({ open, onClose, event, onSubmit, loading = false }) {
  const [seatsToAdd, setSeatsToAdd] = useState(50);

  if (!event) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(seatsToAdd) >= 1) {
      onSubmit(event._id, Number(seatsToAdd));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Expand Seat Capacity"
      description={`Add extra inventory to ${event.name}`}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div>
            <span className="text-slate-500">Current Total</span>
            <p className="mt-1 font-display text-lg font-bold text-slate-900">{event.totalSeats}</p>
          </div>
          <div>
            <span className="text-slate-500">Available Now</span>
            <p className="mt-1 font-display text-lg font-bold text-emerald-700">
              {event.availableSeats}
            </p>
          </div>
        </div>

        <div>
          <Label htmlFor="seats-add">Additional Seats to Release</Label>
          <Input
            id="seats-add"
            type="number"
            min="1"
            max="10000"
            value={seatsToAdd}
            onChange={(e) => setSeatsToAdd(e.target.value)}
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            <PlusCircle className="h-4 w-4" />
            {loading ? 'Updating...' : `Add ${seatsToAdd || 0} Seats`}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
