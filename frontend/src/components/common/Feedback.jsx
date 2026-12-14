import { Loader2, Inbox, AlertTriangle } from 'lucide-react';

export const Spinner = ({ className = 'h-5 w-5' }) => <Loader2 className={`animate-spin ${className}`} aria-hidden />;

export const PageLoader = ({ text = 'Loading…' }) => (
  <div className="flex min-h-[40vh] items-center justify-center gap-3 text-pine-700" role="status"><Spinner className="h-6 w-6" /> {text}</div>
);

export const EmptyState = ({ title, text, action }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-pine-200 bg-white/60 px-6 py-14 text-center">
    <Inbox className="mb-3 h-9 w-9 text-pine-200" aria-hidden />
    <h3 className="text-lg font-semibold text-pine-900">{title}</h3>
    {text && <p className="mt-1 max-w-md text-sm text-slate-600">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center" role="alert">
    <AlertTriangle className="mb-2 h-8 w-8 text-red-600" aria-hidden />
    <p className="text-sm text-red-800">{message}</p>
    {onRetry && <button className="btn btn-outline btn-sm mt-4" onClick={() => onRetry()}>Try again</button>}
  </div>
);
