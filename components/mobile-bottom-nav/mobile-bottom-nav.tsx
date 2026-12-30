'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode, RefObject } from 'react';
import { ThemeIconToggle } from '@/components/header/mobile-theme-control';
import {
  getLocaleFromPathname,
  getPairedUrl,
  normalizeCleanPath,
} from '@/lib/i18n-links';
import styles from './mobile-bottom-nav.module.scss';

type MobileBottomNavProps = {
  hasTableOfContents?: boolean;
  onOpenTableOfContents?: () => void;
  tableOfContentsDialogId?: string;
  tableOfContentsOpen?: boolean;
  tableOfContentsTriggerRef?: RefObject<HTMLButtonElement | null>;
};

function NavIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function WikiIcon() {
  return (
    <NavIcon>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5A2.5 2.5 0 0 0 17.5 16H4z" />
      <path d="M4 5.5v13A2.5 2.5 0 0 0 6.5 21H20" />
      <path d="M8 7h8M8 10h6" />
    </NavIcon>
  );
}

function LangIcon() {
  return (
    <NavIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8" />
      <path d="M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />
    </NavIcon>
  );
}

function TableOfContentsIcon() {
  return (
    <NavIcon>
      <path d="M5 5h14M5 12h14M5 19h14" />
      <path d="M3 5h.01M3 12h.01M3 19h.01" strokeWidth="2.6" />
    </NavIcon>
  );
}

export function MobileBottomNav({
  hasTableOfContents = false,
  onOpenTableOfContents,
  tableOfContentsDialogId,
  tableOfContentsOpen = false,
  tableOfContentsTriggerRef,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const clean = normalizeCleanPath(pathname);
  const locale = getLocaleFromPathname(clean);
  const canOpenTableOfContents = Boolean(
    hasTableOfContents &&
      onOpenTableOfContents &&
      tableOfContentsDialogId &&
      tableOfContentsTriggerRef,
  );
  const isHub = clean === '/' || clean === '/ru' || clean === '/docs';
  const pairedHref = getPairedUrl(clean);

  return (
    <nav
      className={styles.navigation}
      aria-label={locale === 'ru' ? 'Основная мобильная навигация' : 'Mobile navigation'}
      data-item-count={canOpenTableOfContents ? 4 : 3}
    >
      <Link
        href={locale === 'ru' ? '/ru' : '/'}
        className={`${styles.item} ${isHub ? styles.active : ''}`}
        aria-label={locale === 'ru' ? 'Разделы' : 'Sections'}
        title={locale === 'ru' ? 'Разделы' : 'Sections'}
        aria-current={isHub ? 'page' : undefined}
      >
        <WikiIcon />
        <span className={styles.label}>{locale === 'ru' ? 'Разделы' : 'Docs'}</span>
      </Link>

      <Link
        href={pairedHref}
        className={styles.item}
        aria-label={locale === 'ru' ? 'Switch to English' : 'Переключить на русский'}
        title={locale === 'ru' ? 'English' : 'Русский'}
      >
        <LangIcon />
        <span className={styles.label}>{locale === 'ru' ? 'EN' : 'RU'}</span>
      </Link>

      {canOpenTableOfContents ? (
        <button
          ref={tableOfContentsTriggerRef}
          type="button"
          className={styles.item}
          onClick={onOpenTableOfContents}
          aria-label={locale === 'ru' ? 'Открыть оглавление' : 'Open contents'}
          title={locale === 'ru' ? 'Оглавление' : 'Contents'}
          aria-expanded={tableOfContentsOpen}
          aria-controls={tableOfContentsOpen ? tableOfContentsDialogId : undefined}
          data-expanded={tableOfContentsOpen || undefined}
          data-mobile-toc-trigger
        >
          <TableOfContentsIcon />
          <span className={styles.label}>{locale === 'ru' ? 'Оглавление' : 'Contents'}</span>
        </button>
      ) : null}

      <ThemeIconToggle variant="navigation" />
    </nav>
  );
}
