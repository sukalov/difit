// Shared class recipes for interactive controls. Keeping heights, radii and
// focus treatment in one place keeps every toolbar and dialog on one rhythm:
// controls are 32px tall (h-8), compact controls 28px (h-7).
//
// Each recipe is complete on its own: pick a size variant instead of
// appending conflicting size utilities, whose precedence Tailwind doesn't
// guarantee.

const buttonBase =
  'inline-flex items-center justify-center gap-1.5 rounded-md border font-medium whitespace-nowrap transition-colors disabled:opacity-50 disabled:pointer-events-none';
const secondaryColors =
  'border-github-border bg-github-bg-secondary text-github-text-primary hover:bg-github-bg-tertiary hover:border-github-border-strong';
const ghostColors =
  'border-transparent text-github-text-secondary hover:bg-github-bg-tertiary hover:text-github-text-primary';
const iconButtonBase =
  'inline-flex shrink-0 items-center justify-center rounded-md text-github-text-secondary transition-colors hover:bg-github-bg-tertiary hover:text-github-text-primary';
const fieldBase =
  'w-full rounded-md border border-github-border bg-github-bg-primary px-3 text-sm text-github-text-primary placeholder:text-github-text-muted transition-colors hover:border-github-border-strong focus:border-github-primary-fg focus:outline-none focus:ring-2 focus:ring-github-primary-fg/30';
const segmentBase =
  'inline-flex items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors';

export const ui = {
  iconButton: `${iconButtonBase} h-8 w-8`,
  iconButtonSm: `${iconButtonBase} h-7 w-7`,
  buttonSecondary: `${buttonBase} ${secondaryColors} h-8 px-3 text-sm`,
  buttonSecondarySm: `${buttonBase} ${secondaryColors} h-7 px-2.5 text-xs`,
  buttonPrimary: `${buttonBase} h-8 px-3.5 text-sm border-transparent bg-github-primary text-white hover:bg-github-primary/90`,
  buttonGhost: `${buttonBase} ${ghostColors} h-8 px-3 text-sm`,
  buttonGhostSm: `${buttonBase} ${ghostColors} h-8 px-2 text-xs`,
  input: `${fieldBase} h-8`,
  textarea: `${fieldBase} py-2 leading-6`,
  segmentGroup:
    'inline-flex items-center gap-0.5 rounded-lg border border-github-border bg-github-bg-primary p-0.5',
  segmentSm: `${segmentBase} h-6 px-2 text-xs`,
  segment: `${segmentBase} h-7 px-2.5 text-xs`,
  segmentLg: `${segmentBase} h-8 px-3.5 text-sm`,
  segmentActive: 'bg-github-bg-tertiary text-github-text-primary shadow-sm',
  segmentInactive:
    'text-github-text-secondary hover:bg-github-bg-tertiary/60 hover:text-github-text-primary',
  menu: 'rounded-lg border border-github-border bg-github-bg-secondary shadow-xl shadow-black/20',
  dialog:
    'relative flex w-full flex-col overflow-hidden rounded-xl border border-github-border bg-github-bg-secondary shadow-2xl shadow-black/40',
  dialogHeader:
    'flex items-center justify-between gap-4 border-b border-github-border px-5 py-4 sm:px-6',
  dialogTitle: 'text-base font-semibold text-github-text-primary',
  fieldLabel: 'block text-sm font-medium text-github-text-primary',
  fieldHint: 'text-xs text-github-text-secondary',
  badge:
    'inline-flex h-5 shrink-0 items-center rounded-full border px-2 text-2xs font-medium leading-none',
} as const;
