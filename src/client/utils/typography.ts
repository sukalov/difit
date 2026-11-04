// The interface is always set in the system UI typeface; the "font family"
// appearance setting chooses the typeface for code only.

export const DEFAULT_FONT_SIZE = 14;

export const SYSTEM_MONO_FONT =
  'ui-monospace, "SF Mono", SFMono-Regular, "JetBrains Mono", "Cascadia Code", Menlo, Consolas, "Liberation Mono", monospace';

export const CODE_FONT_FAMILIES = [
  { name: 'System Monospace', value: SYSTEM_MONO_FONT },
  { name: 'SF Mono', value: '"SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace' },
  { name: 'Menlo', value: 'Menlo, Monaco, ui-monospace, monospace' },
  { name: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, Menlo, monospace' },
  { name: 'Fira Code', value: '"Fira Code", ui-monospace, Menlo, monospace' },
  { name: 'Cascadia Code', value: '"Cascadia Code", ui-monospace, Consolas, monospace' },
] as const;

// Values stored by earlier versions, when the setting applied to the whole UI.
const LEGACY_FONT_FAMILIES: Record<string, string> = {
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif':
    SYSTEM_MONO_FONT,
  'Menlo, Monaco, "Courier New", monospace': 'Menlo, Monaco, ui-monospace, monospace',
  'SF Mono, Consolas, "Liberation Mono", monospace':
    '"SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace',
  '"Fira Code", "Courier New", monospace': '"Fira Code", ui-monospace, Menlo, monospace',
  '"JetBrains Mono", "Courier New", monospace': '"JetBrains Mono", ui-monospace, Menlo, monospace',
};

export function normalizeCodeFontFamily(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    return SYSTEM_MONO_FONT;
  }
  return LEGACY_FONT_FAMILIES[value] ?? value;
}

export function normalizeFontSize(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_FONT_SIZE;
  }
  return Math.min(20, Math.max(10, Math.round(value)));
}

/**
 * Applies the typography settings to the document root. The font size is the
 * code size in px at the browser's default text size; the rest of the UI
 * scales with it so hierarchy is preserved at every size.
 */
export function applyTypography(fontSize: unknown, fontFamily: unknown, doc: Document = document) {
  const root = doc.documentElement;
  const scale = normalizeFontSize(fontSize) / DEFAULT_FONT_SIZE;
  root.style.setProperty('--app-ui-scale', String(Number(scale.toFixed(4))));
  root.style.setProperty('--app-code-font-family', normalizeCodeFontFamily(fontFamily));
}
