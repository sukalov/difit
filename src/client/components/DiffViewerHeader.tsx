import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileDiff,
  FilePen,
  FilePlus,
  FileX,
  Square,
} from 'lucide-react';
import { useState } from 'react';

import type { DiffFile } from '../../types/diff';
import { ui } from '../styles/ui';
import { copyTextToClipboard } from '../utils/clipboard';

interface DiffViewerHeaderProps {
  file: DiffFile;
  isCollapsed: boolean;
  isFocused?: boolean;
  isReviewed: boolean;
  isChangedSinceViewed?: boolean;
  onToggleCollapsed: (path: string) => void;
  onToggleAllCollapsed: (shouldCollapse: boolean) => void;
  onToggleReviewed: (path: string) => void;
}

const getFileIcon = (status: DiffFile['status']) => {
  switch (status) {
    case 'added':
      return <FilePlus size={16} className="text-github-accent" />;
    case 'deleted':
      return <FileX size={16} className="text-github-danger" />;
    case 'renamed':
      return <FilePen size={16} className="text-github-warning" />;
    default:
      return <FileDiff size={16} className="text-github-text-secondary" />;
  }
};

export const DiffViewerHeader = ({
  file,
  isCollapsed,
  isFocused = false,
  isReviewed,
  isChangedSinceViewed = false,
  onToggleCollapsed,
  onToggleAllCollapsed,
  onToggleReviewed,
}: DiffViewerHeaderProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const lastSlash = file.path.lastIndexOf('/');
  const directory = lastSlash >= 0 ? file.path.slice(0, lastSlash + 1) : '';
  const fileName = lastSlash >= 0 ? file.path.slice(lastSlash + 1) : file.path;

  return (
    <div
      className={`bg-github-bg-secondary px-3 py-2 min-h-12 flex items-center justify-between flex-wrap gap-x-4 gap-y-2 sticky top-0 z-10 ${
        isCollapsed ? '' : 'border-b border-github-border'
      } ${isFocused ? 'keyboard-focused-file-header' : ''}`}
    >
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <button
          onClick={(e) => {
            if (e.altKey) {
              // When Alt+clicking, collapse all if this file is expanded, expand all if collapsed
              onToggleAllCollapsed(!isCollapsed);
            } else {
              onToggleCollapsed(file.path);
            }
          }}
          className={ui.iconButtonSm}
          title={
            isCollapsed
              ? 'Expand file (Alt+Click to expand all)'
              : 'Collapse file (Alt+Click to collapse all)'
          }
          aria-expanded={!isCollapsed}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        <span className="flex shrink-0 items-center" aria-hidden="true">
          {getFileIcon(file.status)}
        </span>
        <h2 className="ml-1 min-w-0 m-0 truncate font-mono text-sm leading-6" title={file.path}>
          {directory && <span className="text-github-text-secondary">{directory}</span>}
          <span className="font-semibold text-github-text-primary">{fileName}</span>
        </h2>
        <button
          className={`${ui.iconButtonSm} ${isCopied ? '!text-github-accent' : ''}`}
          onClick={() => {
            void copyTextToClipboard(file.path)
              .then(() => {
                console.log('File path copied to clipboard:', file.path);
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
              })
              .catch((err) => {
                console.error('Failed to copy file path:', err);
              });
          }}
          title="Copy file path"
          aria-label={isCopied ? 'File path copied' : 'Copy file path'}
        >
          {isCopied ? <Check size={14} /> : <Copy size={14} />}
        </button>
        {file.oldPath && file.oldPath !== file.path && (
          <span
            className="min-w-0 truncate text-xs text-github-text-secondary"
            title={`Renamed from ${file.oldPath}`}
          >
            renamed from <span className="font-mono">{file.oldPath}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {isChangedSinceViewed && !isReviewed && (
          <span
            className={`${ui.badge} border-github-warning/60 bg-github-warning/10 text-github-warning`}
            title="Updated since you last viewed this file"
            aria-label="Updated since you last viewed this file"
          >
            Updated
          </span>
        )}
        <div
          className="flex items-center gap-2 font-mono text-xs font-semibold tabular-nums"
          aria-label={`${file.additions} additions, ${file.deletions} deletions`}
        >
          <span className="text-github-accent">+{file.additions}</span>
          <span className="text-github-danger">−{file.deletions}</span>
        </div>
        <button
          onClick={() => onToggleReviewed(file.path)}
          aria-pressed={isReviewed}
          className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
            isReviewed
              ? 'border-github-primary-fg/40 bg-github-primary-subtle text-github-primary-fg hover:bg-github-primary-subtle/70'
              : 'border-github-border bg-github-bg-primary text-github-text-primary hover:border-github-border-strong hover:bg-github-bg-tertiary'
          }`}
          title={isReviewed ? 'Mark as not reviewed' : 'Mark as reviewed'}
        >
          {isReviewed ? <Check size={14} strokeWidth={2.5} /> : <Square size={14} />}
          Viewed
        </button>
      </div>
    </div>
  );
};
