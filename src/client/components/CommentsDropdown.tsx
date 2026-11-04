import { Copy, Eraser, ChevronDown, Check, List } from 'lucide-react';
import { useState, useRef } from 'react';

import { useClickOutside } from '../hooks/useClickOutside';
import { ui } from '../styles/ui';

interface CommentsDropdownProps {
  commentsCount: number;
  isCopiedAll: boolean;
  onCopyAll: () => void;
  onDeleteAll: () => void;
  onViewAll?: () => void;
  direction?: 'down' | 'up';
  compact?: boolean;
}

export function CommentsDropdown({
  commentsCount,
  isCopiedAll,
  onCopyAll,
  onDeleteAll,
  onViewAll,
  direction = 'down',
  compact = false,
}: CommentsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isCompact = compact;
  const isUp = direction === 'up';

  useClickOutside(dropdownRef, () => setIsOpen(false));

  const handleCopyAll = () => {
    onCopyAll();
    setIsOpen(false);
  };

  const handleDeleteAll = () => {
    onDeleteAll();
    setIsOpen(false);
  };

  const handleViewAll = () => {
    onViewAll?.();
    setIsOpen(false);
  };

  const copyLabel = isCompact
    ? isCopiedAll
      ? 'Copied'
      : `Copy All (${commentsCount})`
    : isCopiedAll
      ? 'Copied All!'
      : `Copy All Prompt (${commentsCount})`;

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex">
        <button
          onClick={handleCopyAll}
          className={`inline-flex h-8 items-center gap-1.5 rounded-l-md pl-3 pr-2.5 text-xs font-medium transition-colors ${
            isCompact ? 'whitespace-normal' : 'whitespace-nowrap'
          }`}
          style={{
            backgroundColor: 'var(--color-yellow-btn-bg)',
            color: 'var(--color-yellow-btn-text)',
            border: '1px solid var(--color-yellow-btn-border)',
            borderRight: 'none',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-yellow-btn-hover-bg)';
            e.currentTarget.style.borderColor = 'var(--color-yellow-btn-hover-border)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-yellow-btn-bg)';
            e.currentTarget.style.borderColor = 'var(--color-yellow-btn-border)';
          }}
          title={`Copy all ${commentsCount} comments to AI coding agent`}
        >
          {isCopiedAll ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Copy size={14} aria-hidden="true" />
          )}
          {copyLabel}
        </button>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex h-8 items-center rounded-r-md px-2 transition-colors"
          style={{
            backgroundColor: 'var(--color-yellow-btn-bg)',
            color: 'var(--color-yellow-btn-text)',
            borderTop: '1px solid var(--color-yellow-btn-border)',
            borderRight: '1px solid var(--color-yellow-btn-border)',
            borderBottom: '1px solid var(--color-yellow-btn-border)',
            borderLeft: '1px solid var(--color-yellow-btn-border)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-yellow-btn-hover-bg)';
            e.currentTarget.style.borderColor = 'var(--color-yellow-btn-hover-border)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-yellow-btn-bg)';
            e.currentTarget.style.borderColor = 'var(--color-yellow-btn-border)';
          }}
          title="More options"
          aria-label="More comment options"
          aria-expanded={isOpen}
          aria-haspopup="menu"
        >
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {isOpen && (
        <div
          role="menu"
          className={`${ui.menu} absolute right-0 z-50 min-w-full w-max p-1 ${
            isUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {onViewAll && (
            <button
              onClick={handleViewAll}
              role="menuitem"
              className="flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-github-text-primary transition-colors hover:bg-github-bg-tertiary"
              disabled={commentsCount === 0}
            >
              <List size={15} className="text-github-text-secondary" aria-hidden="true" />
              View All Comments
            </button>
          )}
          <button
            onClick={handleDeleteAll}
            role="menuitem"
            className="flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-github-text-primary transition-colors hover:bg-github-bg-tertiary"
          >
            <Eraser size={15} className="text-github-text-secondary" aria-hidden="true" />
            Cleanup All Prompt
          </button>
        </div>
      )}
    </div>
  );
}
