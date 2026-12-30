'use client';

import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';
import type { SortedResult } from 'fumadocs-core/search';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getLocaleFromPathname, type LocaleCode } from '@/lib/i18n-links';
import styles from './resilient-search-dialog.module.scss';

type SearchIndexEntry = {
  id: string;
  url: string;
  type: 'page' | 'heading' | 'text';
  content: string;
  lang: LocaleCode;
  title: string;
  searchText: string;
};

type ResilientSearchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  api?: string;
  locale?: string;
  delayMs?: number;
};

let cachedEntries: SearchIndexEntry[] | null = null;
let inflightLoad: Promise<SearchIndexEntry[]> | null = null;

async function loadSearchIndex(): Promise<SearchIndexEntry[]> {
  if (cachedEntries) return cachedEntries;
  if (!inflightLoad) {
    inflightLoad = fetch('/search-index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SearchIndexEntry[]>;
      })
      .then((rows) => {
        cachedEntries = Array.isArray(rows) ? rows : [];
        return cachedEntries;
      })
      .finally(() => {
        inflightLoad = null;
      });
  }
  return inflightLoad;
}

function rankEntries(
  entries: SearchIndexEntry[],
  rawQuery: string,
  activeLocale: LocaleCode,
): SortedResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);

  const scored: Array<{ score: number; entry: SearchIndexEntry }> = [];
  for (const entry of entries) {
    const matched = tokens.filter((t) => entry.searchText.includes(t));
    if (matched.length === 0) continue;
    if (tokens.length > 1 && matched.length < tokens.length) continue;

    const titleLow = entry.title.toLowerCase();
    let score = matched.length * 5;
    if (entry.lang === activeLocale) score += 12;
    if (entry.type === 'page') score += 10;
    if (titleLow === q) score += 35;
    else if (titleLow.includes(q)) score += 20;
    else if (tokens.every((t) => titleLow.includes(t))) score += 14;

    scored.push({ score, entry });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 24).map(({ entry }) => ({
    id: entry.id,
    url: entry.url,
    type: entry.type,
    content: entry.content,
  }));
}

export function ResilientSearchDialog({
  open,
  onOpenChange,
  delayMs = 80,
}: ResilientSearchDialogProps) {
  const pathname = usePathname();
  const activeLocale = getLocaleFromPathname(pathname);
  const isRu = activeLocale === 'ru';

  const [search, setSearch] = useState('');
  const [results, setResults] = useState<SortedResult[] | null>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const prevPathnameRef = useRef(pathname);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setSearch('');
        setResults([]);
        setHasError(false);
        setIsLoading(false);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const query = search.trim();
    if (!query) {
      setResults([]);
      setHasError(false);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      void loadSearchIndex()
        .then((entries) => {
          if (cancelled) return;
          setResults(rankEntries(entries, query, activeLocale));
          setHasError(false);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setHasError(true);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeLocale, delayMs, open, search]);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname && open) {
      handleOpenChange(false);
    }
    prevPathnameRef.current = pathname;
  }, [handleOpenChange, open, pathname]);

  return (
    <SearchDialog
      open={open}
      onOpenChange={handleOpenChange}
      search={search}
      onSearchChange={setSearch}
      isLoading={isLoading}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon aria-hidden="true" />
          <SearchDialogInput
            aria-label={isRu ? 'Поиск по документации' : 'Search documentation'}
          />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList
          items={results}
          Empty={() => (
            <div className={styles.emptyState} role={isLoading ? 'status' : undefined}>
              {isLoading
                ? isRu
                  ? 'Поиск...'
                  : 'Searching...'
                : search.trim()
                  ? isRu
                    ? 'Ничего не найдено.'
                    : 'No results found.'
                  : isRu
                    ? 'Введите запрос для поиска по методам и разделам.'
                    : 'Type to search API methods and guides.'}
            </div>
          )}
        />
        {hasError ? (
          <div className={styles.errorState} role="alert">
            <p>
              {isRu
                ? 'Не удалось загрузить индекс поиска.'
                : 'Failed to load search index.'}
            </p>
          </div>
        ) : null}
      </SearchDialogContent>
    </SearchDialog>
  );
}
