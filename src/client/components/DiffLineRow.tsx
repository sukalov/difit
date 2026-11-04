import React from 'react';

import { type DiffLine, type ExpandedLine } from '../../types/diff';
import { type DiffSegment } from '../utils/wordLevelDiff';

import { CommentButton } from './CommentButton';
import { DiffCodeLine } from './DiffCodeLine';
import { OpenInEditorButton } from './OpenInEditorButton';
import type { AppearanceSettings } from './SettingsModal';

interface DiffLineRowProps {
  line: DiffLine | ExpandedLine;
  index: number;
  lineId?: string;
  isCurrentLine?: boolean;
  hoveredLineIndex: number | null;
  selectedLineStyle: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onMouseMove: () => void;
  onCommentButtonMouseDown: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenInEditor?: () => void;
  syntaxTheme?: AppearanceSettings['syntaxTheme'];
  onClick?: (e: React.MouseEvent<HTMLTableRowElement>) => void;
  filename?: string;
  diffSegments?: DiffSegment[];
}

const getLineClass = (line: DiffLine | ExpandedLine) => {
  // Expanded lines have a subtle different background
  if ('isExpanded' in line && line.isExpanded) {
    return 'bg-github-bg-secondary/70';
  }
  switch (line.type) {
    case 'add':
      return 'bg-diff-addition-bg';
    case 'delete':
      return 'bg-diff-deletion-bg';
    default:
      return 'bg-transparent';
  }
};

// Changed lines get a stronger tint in the gutter so additions and deletions
// can be scanned by the line numbers alone.
const getGutterClass = (line: DiffLine | ExpandedLine) => {
  switch (line.type) {
    case 'add':
      return 'bg-diff-addition-gutter text-github-text-secondary';
    case 'delete':
      return 'bg-diff-deletion-gutter text-github-text-secondary';
    default:
      return 'bg-github-bg-secondary/60 text-github-text-muted';
  }
};

export const DiffLineRow: React.FC<DiffLineRowProps> = React.memo(
  ({
    line,
    index,
    lineId,
    isCurrentLine = false,
    hoveredLineIndex,
    selectedLineStyle,
    onMouseEnter,
    onMouseLeave,
    onMouseMove,
    onCommentButtonMouseDown,
    onOpenInEditor,
    syntaxTheme,
    onClick,
    filename,
    diffSegments,
  }) => {
    const lineNumber = line.newLineNumber || line.oldLineNumber;
    const showLineActions = hoveredLineIndex === index && lineNumber;

    const highlightClass = isCurrentLine ? 'keyboard-cursor' : '';

    return (
      <tr
        id={lineId}
        data-diff-line-row="true"
        className={`group ${getLineClass(line)} relative ${selectedLineStyle} ${highlightClass} cursor-pointer`}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseMove={onMouseMove}
        onClick={onClick}
      >
        <td
          className={`diff-line-number w-[var(--line-number-width)] min-w-[var(--line-number-width)] max-w-[var(--line-number-width)] pl-2 pr-2.5 text-right select-none align-top relative ${getGutterClass(line)}`}
        >
          {line.oldLineNumber || ''}
        </td>
        <td
          className={`diff-line-number w-[var(--line-number-width)] min-w-[var(--line-number-width)] max-w-[var(--line-number-width)] pl-2 pr-2.5 text-right border-r border-github-border select-none align-top relative overflow-visible ${getGutterClass(line)}`}
        >
          <span>{line.newLineNumber || ''}</span>
          {showLineActions && (
            <>
              {onOpenInEditor && <OpenInEditorButton onClick={onOpenInEditor} />}
              <CommentButton onMouseDown={onCommentButtonMouseDown} />
            </>
          )}
        </td>
        <td className="p-0 w-full relative align-top">
          <DiffCodeLine
            line={line}
            syntaxTheme={syntaxTheme}
            filename={filename}
            diffSegments={diffSegments}
          />
        </td>
      </tr>
    );
  },
);

DiffLineRow.displayName = 'DiffLineRow';
