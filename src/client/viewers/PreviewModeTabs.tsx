import { Eye, FileDiff } from 'lucide-react';

import { ui } from '../styles/ui';

export type PreviewMode = 'diff' | 'diff-preview' | 'full-preview';

type PreviewModeTabsProps = {
  mode: PreviewMode;
  hasFullPreview: boolean;
  onModeChange: (mode: PreviewMode) => void;
};

export const PreviewModeTabs = ({ mode, hasFullPreview, onModeChange }: PreviewModeTabsProps) => (
  <div className={ui.segmentGroup} role="group" aria-label="Preview mode">
    <button
      onClick={() => onModeChange('diff')}
      aria-pressed={mode === 'diff'}
      className={`${ui.segmentSm} ${mode === 'diff' ? ui.segmentActive : ui.segmentInactive}`}
      title="Code Diff"
    >
      <FileDiff size={14} />
      Diff
    </button>
    <button
      onClick={() => onModeChange('diff-preview')}
      aria-pressed={mode === 'diff-preview'}
      className={`${ui.segmentSm} ${mode === 'diff-preview' ? ui.segmentActive : ui.segmentInactive}`}
      title="Diff Preview"
    >
      <Eye size={14} />
      Diff Preview
    </button>
    {hasFullPreview && (
      <button
        onClick={() => onModeChange('full-preview')}
        aria-pressed={mode === 'full-preview'}
        className={`${ui.segmentSm} ${mode === 'full-preview' ? ui.segmentActive : ui.segmentInactive}`}
        title="Full Preview"
      >
        <Eye size={14} />
        Full Preview
      </button>
    )}
  </div>
);
