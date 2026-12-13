import { CalendarX2 } from 'lucide-react';
import { Button } from './ui/Button';

export function EmptyState({
  icon: Icon = CalendarX2,
  title = 'Nothing here yet',
  description = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center bg-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50 text-violet-600">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="mt-5 font-display text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
