import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useHotkeys, useHotkeysContext } from 'react-hotkeys-hook';

import { ui } from '../styles/ui';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  const { enableScope, disableScope } = useHotkeysContext();

  // Handle Escape key to close modal
  useHotkeys('escape', () => onClose(), { enabled: isOpen }, [onClose, isOpen]);

  // Manage scopes when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      // Disable navigation scope when help modal is open
      disableScope('navigation');
    } else {
      // Re-enable navigation scope when modal closes
      enableScope('navigation');
    }

    return () => {
      // Cleanup: ensure navigation scope is enabled
      enableScope('navigation');
    };
  }, [isOpen, enableScope, disableScope]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-dialog-title"
        className={`${ui.dialog} max-w-4xl max-h-[85vh]`}
      >
        <div className={ui.dialogHeader}>
          <h2 id="help-dialog-title" className={ui.dialogTitle}>
            Keyboard Shortcuts
          </h2>
          <button onClick={onClose} className={ui.iconButton} aria-label="Close help modal">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Line Navigation
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 gap-1.5">
                  <kbd>j</kbd>
                  <kbd>↓</kbd>
                </div>
                <span className="text-github-text-secondary">Next line</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 gap-1.5">
                  <kbd>k</kbd>
                  <kbd>↑</kbd>
                </div>
                <span className="text-github-text-secondary">Previous line</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              File Navigation
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>]</kbd>
                <span className="text-github-text-secondary">Next file</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>[</kbd>
                <span className="text-github-text-secondary">Previous file</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>[</kbd>
                </div>
                <span className="text-github-text-secondary">Jump to first file</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>]</kbd>
                </div>
                <span className="text-github-text-secondary">Jump to last file</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Chunk Navigation
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>n</kbd>
                <span className="text-github-text-secondary">
                  Next change chunk (added/deleted lines)
                </span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>p</kbd>
                <span className="text-github-text-secondary">
                  Previous change chunk (added/deleted lines)
                </span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Comment Navigation
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>N</kbd>
                <span className="text-github-text-secondary">Next comment</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>P</kbd>
                <span className="text-github-text-secondary">Previous comment</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Side Navigation (Side-by-side mode)
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 gap-1.5">
                  <kbd>h</kbd>
                  <kbd>←</kbd>
                </div>
                <span className="text-github-text-secondary">Focus left side</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 gap-1.5">
                  <kbd>l</kbd>
                  <kbd>→</kbd>
                </div>
                <span className="text-github-text-secondary">Focus right side</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Comment Management
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>L</kbd>
                </div>
                <span className="text-github-text-secondary">View all comments list</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>C</kbd>
                </div>
                <span className="text-github-text-secondary">Copy all comments prompt</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>D</kbd>
                </div>
                <span className="text-github-text-secondary">Delete all comments</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-github-text-muted">
              Actions
            </h3>
            <div className="space-y-1.5">
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>v</kbd>
                <span className="text-github-text-secondary">
                  Toggle viewed state of current (or hovered) file
                </span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>V</kbd>
                </div>
                <span className="text-github-text-secondary text-right">
                  Mark file as viewed and go to next unviewed file
                </span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <div className="flex shrink-0 items-center gap-1">
                  <kbd>Shift</kbd>
                  <span className="text-github-text-muted">+</span>
                  <kbd>R</kbd>
                </div>
                <span className="text-github-text-secondary">
                  Refresh diff when changes detected
                </span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>c</kbd>
                <span className="text-github-text-secondary">Add comment at current line</span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>.</kbd>
                <span className="text-github-text-secondary">
                  Move cursor to center of viewport
                </span>
              </div>
              <div className="grid min-h-7 grid-cols-[8rem_1fr] items-center gap-4 text-sm">
                <kbd>?</kbd>
                <span className="text-github-text-secondary">Show/hide this help</span>
              </div>
            </div>
          </section>

          <div className="pt-5 border-t border-github-border lg:col-span-2">
            <p className="text-xs text-github-text-secondary">
              Shortcuts are disabled when typing in input fields.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
