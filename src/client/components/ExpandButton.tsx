import { ArrowDownFromLine, ArrowUpFromLine, Loader2, UnfoldVertical } from 'lucide-react';
import { memo, type ReactElement } from 'react';

const DEFAULT_EXPAND_COUNT = 20;

interface ExpandButtonProps {
  direction: 'up' | 'down' | 'both';
  hiddenLines: number;
  onExpandUp?: () => void;
  onExpandDown?: () => void;
  onExpandAll?: () => void;
  isLoading?: boolean;
  /** Number of line-number columns the diff table shows (2 unified, 1 split) */
  gutterColumns?: 1 | 2;
}

// Memoized to avoid unnecessary re-renders (#8)
export const ExpandButton = memo(function ExpandButton({
  direction,
  hiddenLines,
  onExpandUp,
  onExpandDown,
  onExpandAll,
  isLoading = false,
  gutterColumns = 2,
}: ExpandButtonProps) {
  if (hiddenLines <= 0) {
    return null;
  }

  const lineLabel = `${hiddenLines} ${hiddenLines === 1 ? 'line' : 'lines'}`;
  const showOnlyExpandAll = hiddenLines <= DEFAULT_EXPAND_COUNT;
  // Matches the width of the line-number gutter so the expand controls sit
  // directly above the line numbers they reveal.
  const gridClass =
    gutterColumns === 1
      ? 'grid-cols-[var(--line-number-width)_1fr]'
      : 'grid-cols-[calc(var(--line-number-width)*2)_1fr]';
  const iconButtonClass =
    'flex flex-1 w-full min-h-7 items-center justify-center text-github-text-secondary hover:bg-github-primary-subtle hover:text-github-primary-fg transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

  const actions: {
    key: string;
    onClick: (() => void) | undefined;
    ariaLabel: string;
    icon: ReactElement;
  }[] = [];

  if (showOnlyExpandAll) {
    actions.push({
      key: 'all',
      onClick: onExpandAll,
      ariaLabel: `Expand all ${hiddenLines} hidden lines`,
      icon: <UnfoldVertical size={16} aria-hidden="true" />,
    });
  } else {
    if (direction === 'up' || direction === 'both') {
      actions.push({
        key: 'up',
        onClick: onExpandUp,
        ariaLabel: `Expand ${DEFAULT_EXPAND_COUNT} hidden lines above`,
        icon: <ArrowUpFromLine size={12} aria-hidden="true" className="translate-y-0.5" />,
      });
    }
    if (direction === 'down' || direction === 'both') {
      actions.push({
        key: 'down',
        onClick: onExpandDown,
        ariaLabel: `Expand ${DEFAULT_EXPAND_COUNT} hidden lines below`,
        icon: <ArrowDownFromLine size={12} aria-hidden="true" className="-translate-y-0.5" />,
      });
    }
  }

  return (
    <div
      className={`diff-code grid w-full border-y border-github-border/70 first:border-t-0 bg-github-bg-secondary ${gridClass}`}
    >
      <div className="flex flex-col items-stretch justify-center border-r border-github-border">
        {isLoading ? (
          <Loader2
            size={14}
            className="animate-spin text-github-text-muted self-center"
            aria-hidden="true"
          />
        ) : (
          actions.map((action) => (
            <button
              key={action.key}
              type="button"
              onClick={action.onClick}
              disabled={isLoading || !action.onClick}
              className={iconButtonClass}
              title={action.ariaLabel}
              aria-label={action.ariaLabel}
            >
              {action.icon}
            </button>
          ))
        )}
      </div>
      <div className="flex items-center justify-start px-4 py-1 font-sans text-xs text-github-text-secondary select-none">
        {lineLabel} hidden
      </div>
    </div>
  );
});
