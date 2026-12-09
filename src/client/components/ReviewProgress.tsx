import type { DiffFile } from '../../types/diff';

import { SparkleAnimation } from './SparkleAnimation';

export interface LineTotals {
  additions: number;
  deletions: number;
}

export function getUnviewedLineTotals(
  files: readonly DiffFile[],
  viewedFiles: ReadonlySet<string>,
): LineTotals {
  return files.reduce<LineTotals>(
    (totals, file) =>
      viewedFiles.has(file.path)
        ? totals
        : {
            additions: totals.additions + file.additions,
            deletions: totals.deletions + file.deletions,
          },
    { additions: 0, deletions: 0 },
  );
}

interface ReviewProgressProps {
  files: readonly DiffFile[];
  viewedFiles: ReadonlySet<string>;
  showSparkles: boolean;
  compact?: boolean;
}

export function ReviewProgress({
  files,
  viewedFiles,
  showSparkles,
  compact = false,
}: ReviewProgressProps) {
  const totalFiles = files.length;
  const viewedCount = viewedFiles.size;
  const isComplete = totalFiles > 0 && viewedCount === totalFiles;
  const viewedPercent = totalFiles > 0 ? (viewedCount / totalFiles) * 100 : 0;
  const unviewed = getUnviewedLineTotals(files, viewedFiles);
  const hasUnviewedLines = unviewed.additions + unviewed.deletions > 0;
  const unviewedLabel = `${unviewed.additions} added and ${unviewed.deletions} deleted lines left to review`;

  return (
    <div
      className="flex items-center gap-2.5"
      title={`${viewedCount} of ${totalFiles} files viewed`}
    >
      <div
        className="relative h-1.5 w-20 overflow-hidden rounded-full bg-github-border"
        role="progressbar"
        aria-label="Files viewed"
        aria-valuemin={0}
        aria-valuemax={totalFiles}
        aria-valuenow={viewedCount}
      >
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-300 ease-out ${
            isComplete ? 'bg-github-accent' : 'bg-github-primary-fg'
          }`}
          style={{ width: `${viewedPercent}%` }}
        />
      </div>
      <div
        className={`relative text-xs font-medium tabular-nums whitespace-nowrap ${
          isComplete ? 'text-github-accent' : 'text-github-text-secondary'
        }`}
      >
        {isComplete ? 'All diffs difit-ed!' : `${viewedCount} / ${totalFiles} files viewed`}
        <SparkleAnimation isActive={showSparkles} />
      </div>
      {!isComplete && hasUnviewedLines && (
        <>
          <span className="h-3.5 w-px bg-github-border" aria-hidden="true" />
          <span
            className="inline-flex items-baseline gap-1.5 text-xs whitespace-nowrap"
            title={unviewedLabel}
            aria-label={unviewedLabel}
            data-testid="unviewed-lines"
          >
            <span className="inline-flex gap-1.5 font-mono font-semibold tabular-nums">
              <span className="text-github-accent">+{unviewed.additions}</span>
              <span className="text-github-danger">−{unviewed.deletions}</span>
            </span>
            {!compact && <span className="font-medium text-github-text-secondary">left</span>}
          </span>
        </>
      )}
    </div>
  );
}
