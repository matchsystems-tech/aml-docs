'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { MatchSystemsMark } from '@/components/brand/matchsystems-mark';
import { getLocaleFromPathname, getPairedUrl, normalizeCleanPath } from '@/lib/i18n-links';
import { LanguageDropdown } from './language-dropdown';
import styles from './mobile-docs-nav.module.scss';

export function MobileDocsNav() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const homeHref = locale === 'ru' ? '/ru/api' : '/api';
  const pairedHref = getPairedUrl(pathname);
  const rawEnHref = locale === 'en' ? normalizeCleanPath(pathname) || '/api' : pairedHref;
  const enHref = rawEnHref === '/' || rawEnHref === '/docs' ? '/api' : rawEnHref;
  const ruHref = locale === 'ru' ? normalizeCleanPath(pathname) : pairedHref;

  return (
    <div className={styles.mobileHeader}>
      <div className={styles.topRow}>
        <Link href={homeHref} className={styles.logo}>
          <MatchSystemsMark size={20} />
          <span>MatchSystems</span>
        </Link>
        <div className={styles.topActions}>
          <SearchTrigger />
          <LanguageDropdown
            compact
            currentCode={locale}
            options={[
              { code: 'en', shortLabel: 'EN', label: 'English', href: enHref },
              { code: 'ru', shortLabel: 'RU', label: 'Русский', href: ruHref },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
