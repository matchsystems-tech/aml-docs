'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { getLocaleFromPathname, getPairedUrl } from '@/lib/i18n-links';
import styles from './mobile-docs-nav.module.scss';

export function MobileDocsNav() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const homeHref = locale === 'ru' ? '/ru/api' : '/api';
  const pairedHref = getPairedUrl(pathname);

  return (
    <div className={styles.mobileHeader}>
      <div className={styles.topRow}>
        <Link href={homeHref} className={styles.logo}>
          MatchSystems
        </Link>
        <div className={styles.topActions}>
          <SearchTrigger />
          <Link
            href={pairedHref}
            className={styles.langSwitch}
            aria-label={locale === 'ru' ? 'Switch to English' : 'Переключить на русский'}
          >
            {locale === 'ru' ? 'EN' : 'RU'}
          </Link>
        </div>
      </div>
    </div>
  );
}
