import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from './ui/Badge';

export function BookingStatusBadge({ status }) {
  const isConfirmed = status === 'confirmed';

  return (
    <Badge variant={isConfirmed ? 'success' : 'danger'} className="capitalize">
      {isConfirmed ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <XCircle className="h-3.5 w-3.5" />
      )}
      {status}
    </Badge>
  );
}
