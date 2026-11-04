import { ChevronDown, Monitor, Moon, Settings, Sun, X } from 'lucide-react';
import { useState, useEffect, type ReactNode } from 'react';
import { useHotkeysContext } from 'react-hotkeys-hook';

import {
  CUSTOM_EDITOR_ID,
  DEFAULT_EDITOR_OPTION,
  EDITOR_OPTIONS,
  NONE_EDITOR_ID,
  type EditorOptionId,
} from '../../utils/editorOptions';
import type { ColorVisionMode } from '../utils/appearanceTheme';
import { formatAutoViewedPatterns, parseAutoViewedPatterns } from '../utils/autoViewedPatterns';
import {
  getFallbackSyntaxTheme,
  getThemesForResolvedTheme,
  isSyntaxThemeForResolvedTheme,
} from '../utils/themeLoader';
import {
  CODE_FONT_FAMILIES,
  DEFAULT_FONT_SIZE,
  normalizeCodeFontFamily,
  SYSTEM_MONO_FONT,
} from '../utils/typography';
import { ui } from '../styles/ui';
import { Tooltip } from './Tooltip';

interface EditorSettings {
  id: EditorOptionId;
  command: string;
  argsTemplate: string;
}

interface AppearanceSettings {
  fontSize: number;
  fontFamily: string;
  theme: 'light' | 'dark' | 'auto';
  syntaxTheme: string;
  editor: EditorSettings;
  colorVision: ColorVisionMode;
  autoViewedPatterns: string[];
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppearanceSettings;
  onSettingsChange: (settings: AppearanceSettings) => void;
}

type SettingsSection = 'appearance' | 'system';

const DEFAULT_SETTINGS: AppearanceSettings = {
  fontSize: DEFAULT_FONT_SIZE,
  fontFamily: SYSTEM_MONO_FONT,
  theme: 'dark',
  syntaxTheme: 'vsDark',
  editor: {
    id: DEFAULT_EDITOR_OPTION.id,
    command: DEFAULT_EDITOR_OPTION.command,
    argsTemplate: DEFAULT_EDITOR_OPTION.argsTemplate,
  },
  colorVision: 'normal',
  autoViewedPatterns: [],
};

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'Auto', icon: Monitor },
] as const;

const COLOR_VISION_MODES = [
  { id: 'normal', label: 'Normal' },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia',
    tooltip: 'Deuteranopia mode uses blue/orange instead of green/red for diffs.',
  },
] as const;

const SETTINGS_SECTIONS = [
  {
    id: 'appearance',
    label: 'Appearance',
  },
  {
    id: 'system',
    label: 'System',
  },
] as const;

export function SettingsModal({ isOpen, onClose, settings, onSettingsChange }: SettingsModalProps) {
  const [autoViewedPatternsInput, setAutoViewedPatternsInput] = useState(
    formatAutoViewedPatterns(settings.autoViewedPatterns),
  );
  const [activeSection, setActiveSection] = useState<SettingsSection>('appearance');
  const { enableScope, disableScope } = useHotkeysContext();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Manage scopes when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      // Disable navigation scope when settings modal is open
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

  // Get current theme (resolve 'auto' to actual theme)
  const getCurrentTheme = (): 'light' | 'dark' => {
    if (settings.theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return settings.theme;
  };

  // Get available themes based on current background color
  const getAvailableThemes = () => {
    return getThemesForResolvedTheme(getCurrentTheme());
  };

  // Handle theme change and auto-select valid syntax theme
  const handleThemeChange = (theme: 'light' | 'dark' | 'auto') => {
    const newSettings = { ...settings, theme };

    // Determine the effective theme
    const effectiveTheme =
      theme === 'auto'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme;

    const isCurrentThemeValid = isSyntaxThemeForResolvedTheme(settings.syntaxTheme, effectiveTheme);

    // If current theme becomes invalid, auto-select first item
    if (!isCurrentThemeValid) {
      const firstTheme = getFallbackSyntaxTheme(effectiveTheme);
      if (firstTheme) {
        newSettings.syntaxTheme = firstTheme.id;
      }
    }

    onSettingsChange(newSettings);
  };

  const handleReset = () => {
    if (activeSection === 'appearance') {
      onSettingsChange({
        ...settings,
        fontSize: DEFAULT_SETTINGS.fontSize,
        fontFamily: DEFAULT_SETTINGS.fontFamily,
        theme: DEFAULT_SETTINGS.theme,
        syntaxTheme: DEFAULT_SETTINGS.syntaxTheme,
        colorVision: DEFAULT_SETTINGS.colorVision,
      });
      return;
    }

    onSettingsChange({
      ...settings,
      editor: { ...DEFAULT_SETTINGS.editor },
      autoViewedPatterns: DEFAULT_SETTINGS.autoViewedPatterns,
    });
    setAutoViewedPatternsInput(formatAutoViewedPatterns(DEFAULT_SETTINGS.autoViewedPatterns));
  };

  if (!isOpen) return null;

  const codeFontValue = normalizeCodeFontFamily(settings.fontFamily);
  const isKnownCodeFont = CODE_FONT_FAMILIES.some((font) => font.value === codeFontValue);
  const selectClassName = `${ui.input} appearance-none pr-9 cursor-pointer`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Light scrim: settings apply live, so the diff behind stays readable */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        className={`${ui.dialog} max-w-3xl max-h-[calc(100vh-2rem)]`}
      >
        <div className={ui.dialogHeader}>
          <h2 id="settings-dialog-title" className={`${ui.dialogTitle} flex items-center gap-2.5`}>
            <Settings size={18} className="text-github-text-secondary" aria-hidden="true" />
            Settings
          </h2>
          <button onClick={onClose} className={ui.iconButton} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav
            aria-label="Settings sections"
            className="shrink-0 border-b border-github-border p-2 sm:w-48 sm:border-b-0 sm:border-r sm:p-3"
          >
            <div className="flex gap-1 sm:flex-col">
              {SETTINGS_SECTIONS.map((section) => {
                const isActive = section.id === activeSection;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    aria-pressed={isActive}
                    className={`flex h-9 flex-1 items-center rounded-md px-3 text-left text-sm font-medium transition-colors sm:flex-none ${
                      isActive
                        ? 'bg-github-primary-subtle text-github-text-primary'
                        : 'text-github-text-secondary hover:bg-github-bg-tertiary hover:text-github-text-primary'
                    }`}
                  >
                    {section.label}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="min-h-[440px] flex-1 overflow-y-auto px-5 py-6 sm:px-8">
            {activeSection === 'appearance' && (
              <div className="space-y-7">
                <Field
                  label="Font Size"
                  htmlFor="settings-font-size"
                  hint="Sets the code size. The rest of the interface scales with it."
                  aside={
                    <span className="text-sm tabular-nums text-github-text-secondary">
                      {settings.fontSize}px
                    </span>
                  }
                >
                  <input
                    id="settings-font-size"
                    type="range"
                    min="10"
                    max="20"
                    step="1"
                    value={settings.fontSize}
                    onChange={(e) =>
                      onSettingsChange({
                        ...settings,
                        fontSize: Number.parseInt(e.target.value, 10),
                      })
                    }
                    className="h-2 w-full cursor-pointer accent-github-primary"
                  />
                </Field>

                <Field
                  label="Code Font"
                  htmlFor="settings-code-font"
                  hint="Fonts that aren't installed fall back to the system monospace font."
                >
                  <SelectShell>
                    <select
                      id="settings-code-font"
                      value={codeFontValue}
                      onChange={(e) =>
                        onSettingsChange({ ...settings, fontFamily: e.target.value })
                      }
                      className={selectClassName}
                    >
                      {!isKnownCodeFont && <option value={codeFontValue}>Custom</option>}
                      {CODE_FONT_FAMILIES.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </SelectShell>
                </Field>

                <Field label="Theme">
                  <div className={ui.segmentGroup} role="group" aria-label="Theme">
                    {THEME_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const isSelected = settings.theme === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => handleThemeChange(option.id)}
                          aria-pressed={isSelected}
                          className={`${ui.segmentLg} ${
                            isSelected ? ui.segmentActive : ui.segmentInactive
                          }`}
                        >
                          <Icon size={15} aria-hidden="true" />
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <Field label="Color Vision">
                  <div className={ui.segmentGroup} role="group" aria-label="Color vision">
                    {COLOR_VISION_MODES.map((mode) => {
                      const isSelected = (settings.colorVision ?? 'normal') === mode.id;
                      const button = (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => onSettingsChange({ ...settings, colorVision: mode.id })}
                          aria-pressed={isSelected}
                          className={`${ui.segmentLg} ${
                            isSelected ? ui.segmentActive : ui.segmentInactive
                          }`}
                        >
                          {mode.label}
                        </button>
                      );

                      if (!('tooltip' in mode)) {
                        return button;
                      }

                      return (
                        <Tooltip key={mode.id} content={mode.tooltip}>
                          {button}
                        </Tooltip>
                      );
                    })}
                  </div>
                </Field>

                <Field label="Syntax Highlighting Theme" htmlFor="settings-syntax-theme">
                  <SelectShell>
                    <select
                      id="settings-syntax-theme"
                      value={settings.syntaxTheme}
                      onChange={(e) =>
                        onSettingsChange({
                          ...settings,
                          syntaxTheme: e.target.value,
                        })
                      }
                      className={selectClassName}
                    >
                      {getAvailableThemes().map((theme) => (
                        <option key={theme.id} value={theme.id}>
                          {theme.label}
                        </option>
                      ))}
                    </select>
                  </SelectShell>
                </Field>
              </div>
            )}

            {activeSection === 'system' && (
              <div className="space-y-7">
                <Field
                  label="Auto-Mark Viewed Patterns"
                  htmlFor="auto-viewed-patterns"
                  description="Files matching these glob patterns are marked as Viewed automatically. Enter one pattern per line."
                >
                  <textarea
                    id="auto-viewed-patterns"
                    value={autoViewedPatternsInput}
                    onChange={(e) => {
                      setAutoViewedPatternsInput(e.target.value);
                      onSettingsChange({
                        ...settings,
                        autoViewedPatterns: parseAutoViewedPatterns(e.target.value),
                      });
                    }}
                    rows={6}
                    spellCheck={false}
                    placeholder={'*.test.ts\n*.stories.tsx\nsrc/generated/**'}
                    className={`${ui.textarea} font-mono`}
                  />
                </Field>

                <Field label="Open In Editor" htmlFor="settings-editor">
                  <SelectShell>
                    <select
                      id="settings-editor"
                      value={settings.editor.id}
                      onChange={(e) => {
                        const nextId = e.target.value as EditorOptionId;
                        const preset = EDITOR_OPTIONS.find((option) => option.id === nextId);
                        onSettingsChange({
                          ...settings,
                          editor: {
                            id: nextId,
                            command: preset?.command ?? '',
                            argsTemplate: preset?.argsTemplate ?? '',
                          },
                        });
                      }}
                      className={selectClassName}
                    >
                      {EDITOR_OPTIONS.map((editor) => (
                        <option key={editor.id} value={editor.id}>
                          {editor.label}
                        </option>
                      ))}
                    </select>
                  </SelectShell>

                  {settings.editor.id !== NONE_EDITOR_ID &&
                    (() => {
                      const isCustom = settings.editor.id === CUSTOM_EDITOR_ID;
                      const commandInvalid = isCustom && settings.editor.command.trim() === '';
                      const argsInvalid = isCustom && settings.editor.argsTemplate.trim() === '';
                      const disabledClass = isCustom ? '' : ' opacity-60 cursor-not-allowed';
                      const invalidClass =
                        ' border-github-danger focus:border-github-danger focus:ring-github-danger/30';
                      return (
                        <div
                          aria-label="Editor command configuration"
                          className="mt-3 space-y-4 rounded-lg border border-github-border bg-github-bg-primary/50 p-4"
                        >
                          <div>
                            <label htmlFor="editor-command" className={`${ui.fieldLabel} mb-1.5`}>
                              Command
                            </label>
                            <input
                              id="editor-command"
                              type="text"
                              value={settings.editor.command}
                              disabled={!isCustom}
                              required={isCustom}
                              aria-invalid={commandInvalid || undefined}
                              onChange={(e) =>
                                onSettingsChange({
                                  ...settings,
                                  editor: {
                                    ...settings.editor,
                                    command: e.target.value,
                                  },
                                })
                              }
                              placeholder="e.g. mate"
                              spellCheck={false}
                              autoComplete="off"
                              className={`${ui.input} font-mono${
                                commandInvalid ? invalidClass : ''
                              }${disabledClass}`}
                            />
                            {commandInvalid && (
                              <p className="mt-1.5 text-xs text-github-danger">
                                Command is required.
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="editor-args" className={`${ui.fieldLabel} mb-1.5`}>
                              Arguments
                            </label>
                            <input
                              id="editor-args"
                              type="text"
                              value={settings.editor.argsTemplate}
                              disabled={!isCustom}
                              required={isCustom}
                              aria-invalid={argsInvalid || undefined}
                              onChange={(e) =>
                                onSettingsChange({
                                  ...settings,
                                  editor: {
                                    ...settings.editor,
                                    argsTemplate: e.target.value,
                                  },
                                })
                              }
                              placeholder="-l %line %file"
                              spellCheck={false}
                              autoComplete="off"
                              className={`${ui.input} font-mono${
                                argsInvalid ? invalidClass : ''
                              }${disabledClass}`}
                            />
                            {argsInvalid && (
                              <p className="mt-1.5 text-xs text-github-danger">
                                Arguments are required.
                              </p>
                            )}
                            <p className={`${ui.fieldHint} mt-2 leading-5`}>
                              {isCustom
                                ? 'Use %file and %line as placeholders. Wrap arguments containing spaces in single or double quotes. Arguments are passed directly to the command without a shell.'
                                : 'Select Custom… above to edit these fields.'}
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                </Field>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-github-border px-5 py-3.5 sm:px-6">
          <button onClick={handleReset} className={ui.buttonGhost}>
            {activeSection === 'appearance' ? 'Reset Appearance Defaults' : 'Reset System Defaults'}
          </button>
          <button onClick={onClose} className={ui.buttonPrimary}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  htmlFor?: string;
  description?: string;
  hint?: string;
  aside?: ReactNode;
  children: ReactNode;
}

function Field({ label, htmlFor, description, hint, aside, children }: FieldProps) {
  const LabelTag = htmlFor ? 'label' : 'span';
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <LabelTag {...(htmlFor ? { htmlFor } : {})} className={ui.fieldLabel}>
          {label}
        </LabelTag>
        {aside}
      </div>
      {description && (
        <p className="-mt-1 mb-3 text-sm leading-5 text-github-text-secondary">{description}</p>
      )}
      {children}
      {hint && <p className={`${ui.fieldHint} mt-2`}>{hint}</p>}
    </div>
  );
}

function SelectShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-github-text-secondary"
      />
    </div>
  );
}

export type { AppearanceSettings };
