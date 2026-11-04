import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useHotkeysContext } from 'react-hotkeys-hook';

import { type DiffSelection, type RevisionsResponse } from '../../types/diff';
import { createDiffSelection } from '../../utils/diffSelection';
import { ui } from '../styles/ui';

import { RevisionSelector } from './RevisionSelector';

interface RevisionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: RevisionsResponse;
  selection: DiffSelection;
  resolvedBaseRevision?: string;
  resolvedTargetRevision?: string;
  onApply: (selection: DiffSelection) => void;
}

export function RevisionDetailModal({
  isOpen,
  onClose,
  options,
  selection,
  resolvedBaseRevision,
  resolvedTargetRevision,
  onApply,
}: RevisionDetailModalProps) {
  const [localSelection, setLocalSelection] = useState(selection);
  const { enableScope, disableScope } = useHotkeysContext();
  const localBase = localSelection.baseCommitish;
  const localTarget = localSelection.targetCommitish;

  useEffect(() => {
    setLocalSelection(selection);
  }, [selection]);

  useEffect(() => {
    if (isOpen) {
      disableScope('navigation');
    } else {
      enableScope('navigation');
    }

    return () => {
      enableScope('navigation');
    };
  }, [isOpen, enableScope, disableScope]);

  const baseDisabledValues = useMemo(() => {
    const targetCommitish = resolvedTargetRevision || localTarget;
    const targetIndex = options.commits.findIndex(
      (commit) => commit.shortHash === targetCommitish || commit.hash === targetCommitish,
    );
    if (targetIndex === -1) return localTarget ? [localTarget] : [];
    const disabledValues = options.commits
      .slice(0, targetIndex + 1)
      .map((commit) => commit.shortHash);
    if (localTarget && !disabledValues.includes(localTarget)) {
      disabledValues.push(localTarget);
    }
    if (!disabledValues.includes('working')) {
      disabledValues.push('working');
    }
    return disabledValues;
  }, [localTarget, resolvedTargetRevision, options.commits]);

  const targetDisabledValues = useMemo(() => {
    const baseCommitish = resolvedBaseRevision || localBase;
    const baseIndex = options.commits.findIndex(
      (commit) => commit.shortHash === baseCommitish || commit.hash === baseCommitish,
    );
    if (baseIndex === -1) return localBase ? [localBase] : [];
    const disabledValues = options.commits.slice(baseIndex).map((commit) => commit.shortHash);
    if (localBase && !disabledValues.includes(localBase)) {
      disabledValues.push(localBase);
    }
    return disabledValues;
  }, [localBase, resolvedBaseRevision, options.commits]);

  if (!isOpen) return null;

  const handleApply = () => {
    onApply(createDiffSelection(localSelection.baseCommitish, localSelection.targetCommitish));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="revision-dialog-title"
        className={`${ui.dialog} max-w-xl`}
      >
        <div className={ui.dialogHeader}>
          <h2 id="revision-dialog-title" className={ui.dialogTitle}>
            Detailed Diff
          </h2>
          <button onClick={onClose} className={ui.iconButton} aria-label="Close detailed diff">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-6">
          <div className="flex flex-wrap items-end justify-center gap-3">
            <RevisionSelector
              label="Base"
              value={localBase}
              resolvedValue={resolvedBaseRevision}
              onChange={(value) =>
                setLocalSelection(createDiffSelection(value, localSelection.targetCommitish))
              }
              options={options}
              disabledValues={baseDisabledValues}
            />
            <span className="pb-1.5 font-mono text-github-text-muted" aria-hidden="true">
              …
            </span>
            <RevisionSelector
              label="Target"
              value={localTarget}
              resolvedValue={resolvedTargetRevision}
              onChange={(value) =>
                setLocalSelection(createDiffSelection(localSelection.baseCommitish, value))
              }
              options={options}
              disabledValues={targetDisabledValues}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={onClose} className={ui.buttonSecondary} type="button">
              Cancel
            </button>
            <button onClick={handleApply} className={ui.buttonPrimary} type="button">
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
