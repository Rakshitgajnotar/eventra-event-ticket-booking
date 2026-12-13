import { cn } from '../../utils/cn';

export function Label({ className, children, ...props }) {
  return (
    <label
      className={cn('block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5', className)}
      {...props}
    >
      {children}
    </label>
  );
}
