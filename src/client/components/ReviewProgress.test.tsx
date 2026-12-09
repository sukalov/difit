import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { DiffFile } from '../../types/diff';

import { ReviewProgress, getUnviewedLineTotals } from './ReviewProgress';

const makeFile = (path: string, additions: number, deletions: number): DiffFile => ({
  path,
  status: 'modified',
  additions,
  deletions,
  chunks: [],
});

const files = [makeFile('a.ts', 1200, 40), makeFile('b.ts', 5, 3), makeFile('c.ts', 0, 7)];

describe('getUnviewedLineTotals', () => {
  it('sums additions and deletions of files that are not viewed', () => {
    expect(getUnviewedLineTotals(files, new Set(['b.ts']))).toEqual({
      additions: 1200,
      deletions: 47,
    });
  });

  it('returns zero when every file is viewed', () => {
    expect(getUnviewedLineTotals(files, new Set(['a.ts', 'b.ts', 'c.ts']))).toEqual({
      additions: 0,
      deletions: 0,
    });
  });
});

describe('ReviewProgress', () => {
  it('shows remaining line counts that shrink as files are viewed', () => {
    const { rerender } = render(
      <ReviewProgress files={files} viewedFiles={new Set()} showSparkles={false} />,
    );

    const unviewed = screen.getByTestId('unviewed-lines');
    expect(unviewed).toHaveTextContent('+1205−50left');
    expect(screen.getByText('0 / 3 files viewed')).toBeInTheDocument();

    rerender(<ReviewProgress files={files} viewedFiles={new Set(['a.ts'])} showSparkles={false} />);

    expect(screen.getByTestId('unviewed-lines')).toHaveTextContent('+5−10left');
    expect(screen.getByTestId('unviewed-lines')).toHaveAttribute(
      'aria-label',
      '5 added and 10 deleted lines left to review',
    );
  });

  it('hides the "left" suffix in compact mode', () => {
    render(<ReviewProgress files={files} viewedFiles={new Set()} showSparkles={false} compact />);

    expect(screen.getByTestId('unviewed-lines')).toHaveTextContent('+1205−50');
    expect(screen.getByTestId('unviewed-lines')).not.toHaveTextContent('left');
  });

  it('hides the remaining line counts once everything is viewed', () => {
    render(
      <ReviewProgress
        files={files}
        viewedFiles={new Set(['a.ts', 'b.ts', 'c.ts'])}
        showSparkles={false}
      />,
    );

    expect(screen.queryByTestId('unviewed-lines')).not.toBeInTheDocument();
    expect(screen.getByText('All diffs difit-ed!')).toBeInTheDocument();
  });
});
