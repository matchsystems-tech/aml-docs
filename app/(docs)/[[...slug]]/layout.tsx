import { DocsShell } from '@/components/docs-shell/docs-shell';
import { MobileDocsNav } from '@/components/header/mobile-docs-nav';
import { MobileBottomNav } from '@/components/mobile-bottom-nav/mobile-bottom-nav';
import { MobileSectionNavigation } from '@/components/mobile-article-toc/mobile-article-toc';
import { SectionDocsLayout } from '@/components/section-docs-layout';
import type { LocaleCode } from '@/lib/i18n-links';
import { getSectionNavigation } from '@/lib/section-navigation';
import { getSections, getSectionTree, toRawSlug } from '@/lib/source';
import type { ReactNode } from 'react';
import styles from './layout.module.scss';

type DocsRouteLayoutProps = {
  children: ReactNode;
  params: Promise<{ slug?: string[] }>;
};

export default async function DocsRouteLayout({
  children,
  params,
}: DocsRouteLayoutProps) {
  const { slug } = await params;
  const routeSlug = slug ?? [];
  const locale: LocaleCode = routeSlug[0] === 'ru' ? 'ru' : 'en';
  const isHubRoute =
    routeSlug.length === 0 ||
    (routeSlug.length === 1 && (routeSlug[0] === 'docs' || routeSlug[0] === 'ru'));

  const sections = getSections(locale);
  const rawSectionName = isHubRoute
    ? 'api'
    : locale === 'ru'
      ? toRawSlug(routeSlug[1] ?? 'api')
      : toRawSlug(routeSlug[0] ?? 'api');

  const section = sections.find((item) => item.name === rawSectionName) ?? sections[0];
  const sectionName = section?.name ?? 'api';
  const sectionLabel = section?.label ?? 'AML API';
  const tree = getSectionTree(locale, sectionName);
  const navigation = getSectionNavigation(locale, sectionName, tree);

  return (
    <div className={styles.layout}>
      {isHubRoute ? (
        <MobileBottomNav />
      ) : (
        <>
          <MobileDocsNav />
          <MobileSectionNavigation navigation={navigation} />
        </>
      )}
      <DocsShell>
        <SectionDocsLayout
          containerClassName={styles.desktopLayout}
          tree={tree}
          sectionLabel={sectionLabel}
          sectionNavigation={navigation}
        >
          {children}
        </SectionDocsLayout>
      </DocsShell>
    </div>
  );
}
