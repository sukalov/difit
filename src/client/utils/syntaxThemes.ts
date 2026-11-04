import { type PrismTheme, themes } from 'prism-react-renderer';

import { getCodeSurfaceColors, type ResolvedTheme } from './appearanceTheme';
import { isSyntaxThemeForResolvedTheme } from './themeLoader';

// WCAG AA for normal-size text. Token colors below this against any code
// surface (canvas, added line, deleted line) are nudged until they pass.
const MIN_CODE_CONTRAST = 4.5;

type Rgb = [number, number, number];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function parseColor(value: string): Rgb | null {
  const color = value.trim().toLowerCase();

  const hexMatch = /^#([0-9a-f]{3,8})$/.exec(color);
  if (hexMatch?.[1]) {
    const digits = hexMatch[1];
    if (digits.length === 3 || digits.length === 4) {
      return [0, 1, 2].map((i) => parseInt(`${digits[i]}${digits[i]}`, 16) / 255) as Rgb;
    }
    if (digits.length === 6 || digits.length === 8) {
      return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255) as Rgb;
    }
    return null;
  }

  const rgbMatch = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(color);
  if (rgbMatch) {
    return [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map((c) => Number(c) / 255) as Rgb;
  }

  const hslMatch = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/.exec(color);
  if (hslMatch) {
    return hslToRgb(
      Number(hslMatch[1]) / 360,
      Number(hslMatch[2]) / 100,
      Number(hslMatch[3]) / 100,
    );
  }

  return null;
}

function relativeLuminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  ) as Rgb;
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function rgbToHsl([r, g, b]: Rgb): Rgb {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) return [l, l, l];
  const hueToChannel = (p: number, q: number, t: number) => {
    const tt = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hueToChannel(p, q, h + 1 / 3), hueToChannel(p, q, h), hueToChannel(p, q, h - 1 / 3)];
}

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((c) =>
      Math.round(clamp01(c) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/**
 * Returns `color` unchanged when it is already legible on every surface;
 * otherwise shifts its lightness (keeping hue and saturation) away from the
 * background until it clears MIN_CODE_CONTRAST.
 */
function ensureLegibleColor(color: string, surfaces: Rgb[], theme: ResolvedTheme): string {
  const rgb = parseColor(color);
  if (!rgb || surfaces.length === 0) return color;

  const worstContrast = (candidate: Rgb) =>
    Math.min(...surfaces.map((surface) => contrastRatio(candidate, surface)));
  if (worstContrast(rgb) >= MIN_CODE_CONTRAST) return color;

  const [h, s, initialLightness] = rgbToHsl(rgb);
  const step = theme === 'dark' ? 0.01 : -0.01;
  let lightness = initialLightness;
  let candidate = rgb;
  for (let i = 0; i < 100 && worstContrast(candidate) < MIN_CODE_CONTRAST; i += 1) {
    lightness = clamp01(lightness + step);
    candidate = hslToRgb(h, s, lightness);
  }
  return toHex(candidate);
}

function adaptTheme(theme: PrismTheme, resolvedTheme: ResolvedTheme): PrismTheme {
  const surfaces = getCodeSurfaceColors(resolvedTheme)
    .map(parseColor)
    .filter((rgb): rgb is Rgb => rgb !== null);
  const legible = (color: string | undefined) =>
    color ? ensureLegibleColor(color, surfaces, resolvedTheme) : color;

  return {
    ...theme,
    plain: {
      ...theme.plain,
      color: legible(theme.plain.color),
      backgroundColor: undefined,
      textShadow: undefined,
    },
    styles: theme.styles.map((style: PrismTheme['styles'][number]) => ({
      ...style,
      style: {
        ...style.style,
        color: legible(style.style.color),
        background: undefined,
        backgroundColor: undefined,
        textShadow: undefined,
      },
    })),
  };
}

function getBaseTheme(syntaxTheme: string): PrismTheme {
  // Map theme IDs to prism-react-renderer built-in themes
  switch (syntaxTheme) {
    case 'github':
      return themes.github;
    case 'vsLight':
      return themes.vsLight;
    case 'oneLight':
      return themes.oneLight;
    case 'gruvboxMaterialLight':
      return themes.gruvboxMaterialLight;
    case 'nightOwlLight':
      return themes.nightOwlLight;
    case 'vsDark':
      return themes.vsDark;
    case 'oneDark':
      return themes.oneDark;
    case 'gruvboxMaterialDark':
      return themes.gruvboxMaterialDark;
    case 'nightOwl':
      return themes.nightOwl;
    case 'dracula':
      return themes.dracula;
    case 'okaidia':
      return themes.okaidia;
    default:
      return themes.vsDark; // Default to VS Dark
  }
}

const themeCache = new Map<string, PrismTheme>();

export function getSyntaxTheme(syntaxTheme: string) {
  const cached = themeCache.get(syntaxTheme);
  if (cached) return cached;

  const resolvedTheme: ResolvedTheme = isSyntaxThemeForResolvedTheme(syntaxTheme, 'light')
    ? 'light'
    : 'dark';
  const adapted = adaptTheme(getBaseTheme(syntaxTheme), resolvedTheme);
  themeCache.set(syntaxTheme, adapted);
  return adapted;
}
