'use client';

import { RootProvider } from 'fumadocs-ui/provider/next';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ResilientSearchDialog } from '@/components/search/resilient-search-dialog';
import { ThemeStateNormalizer } from '@/components/theme/theme-state-normalizer';
import { isRuPathname } from '@/lib/i18n-links';
import {
  DEFAULT_THEME,
  THEME_NAMES,
  THEME_STORAGE_KEY,
} from '@/lib/theme';

const ruTranslations = {
  'Collapse Sidebar(sidebar)(aria-label)': 'Свернуть боковую панель',
  'Copy Anchor Link(heading anchor)(aria-label)': 'Скопировать ссылку на раздел',
  'Copy Markdown(page actions)': 'Скопировать Markdown',
  'Copied Text(code block)(aria-label)': 'Текст скопирован',
  'Copy Text(code block)(aria-label)': 'Скопировать текст',
  'Dark(theme switcher)(aria-label)': 'Темная тема',
  'Last updated on(page footer)': 'Последнее обновление',
  'Light(theme switcher)(aria-label)': 'Светлая тема',
  'Next Page(pagination)': 'Следующая страница',
  'No Headings(table of contents)': 'На этой странице пока нет разделов',
  'On this page(table of contents)': 'На этой странице',
  'Open Search(search trigger)(aria-label)': 'Открыть поиск',
  'Open Sidebar(sidebar)(aria-label)': 'Открыть боковую панель',
  'Page Not Found(404 page)': 'Страница не найдена',
  'Previous Page(pagination)': 'Предыдущая страница',
  'Search(search dialog)': 'Поиск',
  'Search(search trigger)': 'Поиск',
  'Table of Contents(inline table of contents)': 'Содержание',
  'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.(404 page)':
    'Страница была удалена, переименована или временно недоступна.',
  'Toggle Menu(mobile menu)(aria-label)': 'Переключить меню',
  'Toggle Theme(theme switcher)(aria-label)': 'Переключить тему',
  displayName: 'Русский',
};

export function Provider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isRu = isRuPathname(pathname);

  return (
    <RootProvider
      theme={{
        themes: [...THEME_NAMES],
        enableSystem: false,
        defaultTheme: DEFAULT_THEME,
        storageKey: THEME_STORAGE_KEY,
      }}
      i18n={
        isRu
          ? {
              locale: 'ru',
              translations: ruTranslations,
            }
          : {
              locale: 'en',
            }
      }
      search={{
        enabled: true,
        SearchDialog: ResilientSearchDialog,
        options: {
          delayMs: 80,
        },
      }}
    >
      <ThemeStateNormalizer />
      {children}
    </RootProvider>
  );
}
