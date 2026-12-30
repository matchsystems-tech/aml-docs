'use client';

import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { DEFAULT_THEME, isThemeName } from '@/lib/theme';

export function ThemeStateNormalizer() {
  const { setTheme, theme } = useTheme();

  useEffect(() => {
    if (theme === undefined || isThemeName(theme)) return;

    if (process.env.NODE_ENV === 'development') {
      console.debug('[ThemeState] Normalizing stored theme', {
        category: theme === 'system' ? 'legacy-system' : 'unsupported',
        target: DEFAULT_THEME,
      });
    }

    setTheme(DEFAULT_THEME);
  }, [setTheme, theme]);

  return null;
}
