import Link from 'next/link';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import type { LocaleCode } from '@/lib/i18n-links';
import type { SectionInfo } from '@/lib/source';
import styles from './mobile-wiki-hub.module.scss';

type MobileWikiHubProps = {
  locale: LocaleCode;
  sections: SectionInfo[];
};

export function MobileWikiHub({ locale, sections }: MobileWikiHubProps) {
  const isRu = locale === 'ru';

  return (
    <section className={styles.hub} aria-labelledby="mobile-wiki-heading">
      <div className={styles.brand}>MatchSystems</div>
      <h1 id="mobile-wiki-heading" className={styles.title}>
        {isRu ? 'Документация' : 'Documentation'}
      </h1>
      <p className={styles.description}>
        {isRu
          ? 'Найдите нужный метод или выберите раздел документации.'
          : 'Search the documentation or choose a product section.'}
      </p>

      <FullSearchTrigger className={styles.search} />

      <nav className={styles.catalog} aria-labelledby="mobile-wiki-catalog-heading">
        <h2 id="mobile-wiki-catalog-heading" className={styles.catalogTitle}>
          {isRu ? 'Разделы документации' : 'Documentation Sections'}
        </h2>

        {sections.length > 0 ? (
          <ul className={styles.sectionList}>
            {sections.map((section) => (
              <li key={section.name}>
                <Link
                  href={section.url}
                  className={styles.sectionLink}
                  aria-label={`${isRu ? 'Открыть раздел' : 'Open section'} ${section.label}`}
                >
                  <span>{section.label}</span>
                  <span className={styles.sectionArrow} aria-hidden="true">
                    -&gt;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.emptyState}>
            {isRu ? 'Разделы пока недоступны.' : 'No documentation sections available.'}
          </p>
        )}
      </nav>
    </section>
  );
}
