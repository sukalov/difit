import { applyTypography } from './typography';

type ThemePreference = 'light' | 'dark' | 'auto';

export type ColorVisionMode = 'normal' | 'deuteranopia';

export type ResolvedTheme = 'light' | 'dark';

type ThemeStorage = Pick<Storage, 'getItem'>;

type ThemeWindow = Pick<Window, 'matchMedia'>;

const THEME_ATTRIBUTE = 'data-theme';

// Palette notes: every text token clears WCAG AA (4.5:1) against all three
// surfaces and both diff backgrounds; border-strong clears 3:1 for controls.
const DARK_THEME_VALUES = {
  '--color-github-bg-primary': '#0f1216',
  '--color-github-bg-secondary': '#161a20',
  '--color-github-bg-tertiary': '#1f242b',
  '--color-github-border': '#2b313a',
  '--color-github-border-strong': '#5b6370',
  '--color-github-text-primary': '#e6e9ed',
  '--color-github-text-secondary': '#b2b9c3',
  '--color-github-text-muted': '#8b94a1',
  '--color-github-accent': '#4cc36c',
  '--color-github-danger': '#f6736b',
  '--color-github-warning': '#dcaa3c',
  '--color-github-primary': '#3a66db',
  '--color-github-primary-fg': '#86a8ff',
  '--color-github-primary-subtle': 'rgba(58, 102, 219, 0.2)',
  '--color-diff-addition-bg': '#152c1e',
  '--color-diff-addition-gutter': '#183d24',
  '--color-diff-addition-border': '#2ea043',
  '--color-diff-deletion-bg': '#341c1e',
  '--color-diff-deletion-gutter': '#502424',
  '--color-diff-deletion-border': '#f85149',
  '--color-diff-neutral-bg': '#1f242b',
  '--color-diff-selected-bg': 'rgba(210, 153, 34, 0.16)',
  '--color-diff-selected-border': 'rgba(210, 153, 34, 0.7)',
  '--color-comment-bg': '#1a1f26',
  '--color-comment-border': '#3a3f47',
  '--color-comment-text': '#e6e9ed',
  '--color-yellow-btn-bg': 'rgba(210, 153, 34, 0.14)',
  '--color-yellow-btn-border': 'rgba(210, 153, 34, 0.45)',
  '--color-yellow-btn-text': '#f2c14e',
  '--color-yellow-btn-hover-bg': 'rgba(210, 153, 34, 0.24)',
  '--color-yellow-btn-hover-border': '#d29922',
  '--color-yellow-path-bg': 'rgba(210, 153, 34, 0.16)',
  '--color-yellow-path-text': '#f2c14e',
  '--color-editor-btn-bg': '#1f242b',
  '--color-editor-btn-border': '#3c434e',
  '--color-editor-btn-text': '#e6e9ed',
  '--color-editor-btn-hover-bg': '#2a3039',
  '--color-editor-btn-hover-border': '#5b6370',
};

const LIGHT_THEME_VALUES = {
  '--color-github-bg-primary': '#ffffff',
  '--color-github-bg-secondary': '#f6f8fa',
  '--color-github-bg-tertiary': '#edf0f3',
  '--color-github-border': '#d8dde3',
  '--color-github-border-strong': '#8b949f',
  '--color-github-text-primary': '#1b1f24',
  '--color-github-text-secondary': '#47505b',
  '--color-github-text-muted': '#5f6874',
  '--color-github-accent': '#157135',
  '--color-github-danger': '#b91c27',
  '--color-github-warning': '#845400',
  '--color-github-primary': '#2f5bd3',
  '--color-github-primary-fg': '#2453c7',
  '--color-github-primary-subtle': 'rgba(47, 91, 211, 0.12)',
  '--color-diff-addition-bg': '#e6f6ea',
  '--color-diff-addition-gutter': '#c9eed2',
  '--color-diff-addition-border': '#2da44e',
  '--color-diff-deletion-bg': '#fdeceb',
  '--color-diff-deletion-gutter': '#f9d2cf',
  '--color-diff-deletion-border': '#cf222e',
  '--color-diff-neutral-bg': '#edf0f3',
  '--color-diff-selected-bg': 'rgba(191, 135, 0, 0.14)',
  '--color-diff-selected-border': 'rgba(191, 135, 0, 0.65)',
  '--color-comment-bg': '#fffaf0',
  '--color-comment-border': '#e3b341',
  '--color-comment-text': '#1b1f24',
  '--color-yellow-btn-bg': '#fdf3dc',
  '--color-yellow-btn-border': '#e3b341',
  '--color-yellow-btn-text': '#7a4a00',
  '--color-yellow-btn-hover-bg': '#fbe7b5',
  '--color-yellow-btn-hover-border': '#c99a2e',
  '--color-yellow-path-bg': '#fbe7b5',
  '--color-yellow-path-text': '#7a4a00',
  '--color-editor-btn-bg': '#ffffff',
  '--color-editor-btn-border': '#c3cad3',
  '--color-editor-btn-text': '#1b1f24',
  '--color-editor-btn-hover-bg': '#f6f8fa',
  '--color-editor-btn-hover-border': '#8b949f',
};

const THEME_VALUES: Record<ResolvedTheme, Record<string, string>> = {
  dark: DARK_THEME_VALUES,
  light: LIGHT_THEME_VALUES,
};

export const APPEARANCE_STORAGE_KEY = 'reviewit-appearance-settings';

const isThemePreference = (value: unknown): value is ThemePreference =>
  value === 'light' || value === 'dark' || value === 'auto';

const isColorVisionMode = (value: unknown): value is ColorVisionMode =>
  value === 'normal' || value === 'deuteranopia';

const isResolvedTheme = (value: string | null): value is ResolvedTheme =>
  value === 'light' || value === 'dark';

const getThemeStorage = (): ThemeStorage | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

const getThemeWindow = (): ThemeWindow | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return window;
};

type StoredAppearanceSettings = {
  colorVision?: ColorVisionMode;
  theme?: ThemePreference;
  fontSize?: unknown;
  fontFamily?: unknown;
};

function getStoredAppearanceSettings(
  storage: ThemeStorage | undefined = getThemeStorage(),
): StoredAppearanceSettings | null {
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const settings: StoredAppearanceSettings = {};
      const candidate = parsed as {
        colorVision?: unknown;
        theme?: unknown;
        fontSize?: unknown;
        fontFamily?: unknown;
      };
      settings.fontSize = candidate.fontSize;
      settings.fontFamily = candidate.fontFamily;

      if (isThemePreference(candidate.theme)) {
        settings.theme = candidate.theme;
      }

      if (isColorVisionMode(candidate.colorVision)) {
        settings.colorVision = candidate.colorVision;
      }

      return settings;
    }
  } catch {
    return null;
  }

  return null;
}

function getSystemTheme(themeWindow: ThemeWindow | undefined = getThemeWindow()): ResolvedTheme {
  const matchesDark = themeWindow?.matchMedia('(prefers-color-scheme: dark)').matches ?? true;
  return matchesDark ? 'dark' : 'light';
}

export function resolveThemePreference(
  preference: ThemePreference | null | undefined,
  systemTheme: ResolvedTheme = getSystemTheme(),
): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }

  return systemTheme;
}

export function getResolvedTheme(
  doc: Document | undefined = typeof document === 'undefined' ? undefined : document,
  storage: ThemeStorage | undefined = getThemeStorage(),
  themeWindow: ThemeWindow | undefined = getThemeWindow(),
): ResolvedTheme {
  const documentTheme = doc?.documentElement.getAttribute(THEME_ATTRIBUTE) ?? null;
  if (isResolvedTheme(documentTheme)) {
    return documentTheme;
  }

  return resolveThemePreference(
    getStoredAppearanceSettings(storage)?.theme,
    getSystemTheme(themeWindow),
  );
}

// Color overrides for deuteranopia (red-green color blindness)
// Uses blue for additions and orange for deletions instead of green/red
const DEUTERANOPIA_DARK_OVERRIDES: Record<string, string> = {
  '--color-github-accent': '#58a6ff',
  '--color-github-danger': '#d29922',
  '--color-diff-addition-bg': '#162840',
  '--color-diff-addition-gutter': '#1b365b',
  '--color-diff-addition-border': '#388bfd',
  '--color-diff-deletion-bg': '#2c2618',
  '--color-diff-deletion-gutter': '#423519',
  '--color-diff-deletion-border': '#d29922',
};

const DEUTERANOPIA_LIGHT_OVERRIDES: Record<string, string> = {
  '--color-github-accent': '#0969da',
  '--color-github-danger': '#875c00',
  '--color-diff-addition-bg': '#ddf4ff',
  '--color-diff-addition-gutter': '#b6e3ff',
  '--color-diff-addition-border': '#0969da',
  '--color-diff-deletion-bg': '#fff8c5',
  '--color-diff-deletion-gutter': '#fae17d',
  '--color-diff-deletion-border': '#bf8700',
};

const DEUTERANOPIA_OVERRIDES: Record<ResolvedTheme, Record<string, string>> = {
  dark: DEUTERANOPIA_DARK_OVERRIDES,
  light: DEUTERANOPIA_LIGHT_OVERRIDES,
};

/**
 * Backgrounds that code text is drawn on for a resolved theme (canvas plus the
 * addition/deletion tints in every color vision mode). Used to keep syntax
 * highlighting colors legible on all of them.
 */
export function getCodeSurfaceColors(theme: ResolvedTheme): string[] {
  const base = THEME_VALUES[theme];
  const overrides = DEUTERANOPIA_OVERRIDES[theme];
  return [
    base['--color-github-bg-primary'],
    base['--color-diff-addition-bg'],
    base['--color-diff-deletion-bg'],
    overrides['--color-diff-addition-bg'],
    overrides['--color-diff-deletion-bg'],
  ].filter((color): color is string => typeof color === 'string');
}

export function applyResolvedTheme(
  theme: ResolvedTheme,
  colorVision: ColorVisionMode = 'normal',
  doc = document,
) {
  const root = doc.documentElement;
  root.setAttribute(THEME_ATTRIBUTE, theme);
  root.setAttribute('data-color-vision', colorVision);

  const themeValues = THEME_VALUES[theme];
  Object.entries(themeValues).forEach(([property, value]) => {
    root.style.setProperty(property, value);
  });

  if (colorVision === 'deuteranopia') {
    const overrides = DEUTERANOPIA_OVERRIDES[theme];
    Object.entries(overrides).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
  }

  if (doc.body) {
    doc.body.style.backgroundColor = 'var(--color-github-bg-primary)';
    doc.body.style.color = 'var(--color-github-text-primary)';
  }
}

export function bootstrapAppearanceTheme(
  doc: Document | undefined = typeof document === 'undefined' ? undefined : document,
  storage: ThemeStorage | undefined = getThemeStorage(),
  themeWindow: ThemeWindow | undefined = getThemeWindow(),
) {
  if (!doc) {
    return null;
  }

  const storedSettings = getStoredAppearanceSettings(storage);
  const resolvedTheme = resolveThemePreference(storedSettings?.theme, getSystemTheme(themeWindow));
  const colorVision = storedSettings?.colorVision ?? 'normal';
  applyResolvedTheme(resolvedTheme, colorVision, doc);
  applyTypography(storedSettings?.fontSize, storedSettings?.fontFamily, doc);
  return resolvedTheme;
}
