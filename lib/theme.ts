export const THEME_NAMES = ['light', 'dark'] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export const DEFAULT_THEME: ThemeName = 'light';
export const THEME_STORAGE_KEY = 'theme';

export function isThemeName(theme: unknown): theme is ThemeName {
  return typeof theme === 'string' && THEME_NAMES.includes(theme as ThemeName);
}

export function normalizeTheme(theme: unknown): ThemeName {
  return isThemeName(theme) ? theme : DEFAULT_THEME;
}

export function getNextTheme(theme: ThemeName): ThemeName {
  const currentIndex = THEME_NAMES.indexOf(theme);

  return THEME_NAMES[(currentIndex + 1) % THEME_NAMES.length] ?? DEFAULT_THEME;
}
