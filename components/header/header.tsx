'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import type { LocaleCode } from '@/lib/i18n-links';
import {
  getLocaleFromPathname,
  getPairedUrl,
  normalizeCleanPath,
} from '@/lib/i18n-links';
import type { SectionInfo } from '@/lib/source';
import { LanguageDropdown } from './language-dropdown';
import { ThemeIconToggle } from './mobile-theme-control';
import styles from './header.module.scss';

function getRouteSection(pathname: string, locale: LocaleCode): string {
  const clean = normalizeCleanPath(pathname);
  const segments = clean.split('/').filter(Boolean);
  if (locale === 'ru') {
    return segments[1] ?? 'api';
  }
  if (!segments[0] || segments[0] === 'docs') return 'api';
  return segments[0];
}

export function DocHeader({
  sectionsByLocale,
}: {
  sectionsByLocale: Record<LocaleCode, SectionInfo[]>;
}) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const sections = sectionsByLocale[locale] ?? [];
  const routeSection = getRouteSection(pathname, locale);
  const pairedUrl = getPairedUrl(pathname);
  const rawEnHref = locale === 'en' ? normalizeCleanPath(pathname) || '/api' : pairedUrl;
  const enHref = rawEnHref === '/' || rawEnHref === '/docs' ? '/api' : rawEnHref;
  const ruHref = locale === 'ru' ? normalizeCleanPath(pathname) : pairedUrl;

  return (
    <header className={styles.header}>
      {sections.length > 0 ? (
        <nav
          className={styles.tabs}
          aria-label={locale === 'ru' ? 'Разделы документации' : 'Documentation sections'}
        >
          {sections.map((section) => {
            const isActive = routeSection === section.name;

            return (
              <Link
                key={section.name}
                href={section.url}
                className={`${styles.tab} ${isActive ? styles.active : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {section.label}
              </Link>
            );
          })}
        </nav>
      ) : null}
      <div className={styles.actions} data-docs-header-actions="">
        <SearchTrigger />
        <a
          className={styles.extLink}
          href="https://app.matchsystems.com/api/docs/?urls.primaryName=v4"
          target="_blank"
          rel="noopener noreferrer"
        >
          Swagger v4
        </a>
        <a
          className={styles.extLink}
          href="https://app.matchsystems.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {locale === 'ru' ? 'Кабинет' : 'Open App'}
        </a>
        <LanguageDropdown
          currentCode={locale}
          options={[
            { code: 'en', shortLabel: 'EN', label: 'English', href: enHref },
            { code: 'ru', shortLabel: 'RU', label: 'Русский', href: ruHref },
          ]}
        />
        <ThemeIconToggle />
      </div>
    </header>
  );
}
