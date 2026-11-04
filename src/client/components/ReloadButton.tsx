import { RefreshCw } from 'lucide-react';

interface ReloadButtonProps {
  shouldReload: boolean;
  isReloading: boolean;
  onReload: () => void;
  changeType?: 'file' | 'commit' | 'staging' | null;
  className?: string;
  compact?: boolean;
}

export function ReloadButton({
  shouldReload,
  isReloading,
  onReload,
  changeType,
  className = '',
  compact = false,
}: ReloadButtonProps) {
  if (!shouldReload) {
    return null;
  }

  const getChangeMessage = () => {
    switch (changeType) {
      case 'commit':
        return 'New commits available';
      case 'staging':
        return 'Staging changes detected';
      case 'file':
        return 'File changes detected';
      default:
        return 'Changes detected';
    }
  };

  return (
    <button
      onClick={onReload}
      disabled={isReloading}
      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-github-primary text-xs font-semibold text-white shadow-sm transition-colors hover:bg-github-primary/90 disabled:cursor-not-allowed disabled:opacity-80 ${
        compact ? 'w-8' : 'px-3'
      } ${className}`}
      title={`${getChangeMessage()} - Click to refresh`}
      aria-label={compact ? 'Refresh' : undefined}
    >
      <RefreshCw size={14} aria-hidden="true" className={`${isReloading ? 'animate-spin' : ''}`} />
      {compact ? <span className="sr-only">Refresh</span> : 'Refresh'}
    </button>
  );
}
