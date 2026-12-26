import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  const Icon =
    toast.type === 'warning'
      ? AlertTriangle
      : toast.type === 'info'
      ? Info
      : CheckCircle2;

  const iconColor =
    toast.type === 'warning'
      ? '#E7B96E'
      : toast.type === 'info'
      ? '#D99379'
      : '#B7C9B0';

  return (
    <div className="toast" role="status" aria-live="polite">
      <Icon size={17} color={iconColor} />
      <span>{toast.message}</span>
    </div>
  );
}
