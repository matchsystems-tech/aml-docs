import { SyncedArticleToc } from '@/components/article-toc/article-toc';
import { mdxComponents } from '@/components/mdx';
import { MobileWikiHub } from '@/components/wiki-hub/mobile-wiki-hub';
import type { LocaleCode } from '@/lib/i18n-links';
import { getSections, source } from '@/lib/source';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  PageFooter,
} from 'fumadocs-ui/layouts/docs/page';
import styles from './page.module.scss';

type DocsPageProps = {
  params: Promise<{
    slug?: string[];
  }>;
};

function asText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).trim();
  }
  if (Array.isArray(value)) return value.map(asText).join('').trim();
  if (value && typeof value === 'object') {
    const props = (value as { props?: unknown }).props;
    if (props && typeof props === 'object') {
      return asText((props as { children?: unknown }).children);
    }
  }
  return '';
}

function normalizePathname(value: string): string {
  const pathOnly = value.split(/[?#]/, 1)[0];
  try {
    const decoded = decodeURI(pathOnly || '/');
    return `/${decoded.replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '') || '/';
  } catch {
    return pathOnly.replace(/\/+$/, '') || '/';
  }
}

function decodeFragment(value: string): string {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

function getSamePageFragment(value: unknown, pageUrl: string): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  const hashIndex = trimmed.indexOf('#');
  if (hashIndex < 0 || hashIndex === trimmed.length - 1) return undefined;
  const pagePart = trimmed.slice(0, hashIndex);
  if (pagePart && normalizePathname(pagePart) !== normalizePathname(pageUrl)) {
    return undefined;
  }
  const fragment = decodeFragment(trimmed.slice(hashIndex + 1));
  return fragment ? `#${fragment}` : undefined;
}

function normalizeArticleToc(
  page: NonNullable<ReturnType<typeof source.getPage>>,
): Array<{ depth: number; title: string; url: string }> {
  const rawToc = page.data.toc as unknown;
  if (!Array.isArray(rawToc) || rawToc.length === 0) return [];

  const normalized: Array<{ depth: number; title: string; url: string }> = [];
  const seenFragments = new Set<string>();

  for (const item of rawToc) {
    const tocItem =
      item && typeof item === 'object'
        ? (item as { depth?: unknown; title?: unknown; url?: unknown })
        : undefined;
    const title = asText(tocItem?.title);
    const depth = tocItem?.depth;
    const url = getSamePageFragment(tocItem?.url, page.url);
    if (!title || !url || typeof depth !== 'number' || !Number.isFinite(depth) || depth <= 0) {
      continue;
    }
    const fragment = url.slice(1);
    if (seenFragments.has(fragment)) continue;
    seenFragments.add(fragment);
    normalized.push({ depth, title, url });
  }

  return normalized;
}

function renderDocsPage(
  page: NonNullable<ReturnType<typeof source.getPage>>,
) {
  const MDX = page.data.body;
  const articleToc = normalizeArticleToc(page);
  const hasToc = articleToc.length > 0;

  return (
    <DocsPage
      className={styles.contentWrapper}
      toc={hasToc ? page.data.toc : []}
      breadcrumb={{ enabled: true }}
      footer={{
        component: <PageFooter className={styles.pageFooter} />,
      }}
      tableOfContent={{
        enabled: hasToc,
        single: true,
        component: hasToc ? <SyncedArticleToc /> : undefined,
      }}
      tableOfContentPopover={{ enabled: false }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description ? (
        <DocsDescription>{page.data.description}</DocsDescription>
      ) : null}
      <DocsBody>
        <MDX components={mdxComponents(page)} />
      </DocsBody>
    </DocsPage>
  );
}

function resolveHubPage(routeSlug: string[]): {
  isHub: boolean;
  locale: LocaleCode;
  page: ReturnType<typeof source.getPage>;
} {
  if (routeSlug.length === 0 || (routeSlug.length === 1 && routeSlug[0] === 'docs')) {
    return { isHub: true, locale: 'en', page: source.getPage(['api']) };
  }
  if (routeSlug.length === 1 && routeSlug[0] === 'ru') {
    return { isHub: true, locale: 'ru', page: source.getPage(['ru', 'api']) };
  }
  const locale: LocaleCode = routeSlug[0] === 'ru' ? 'ru' : 'en';
  return { isHub: false, locale, page: source.getPage(routeSlug) };
}

export default async function Page(props: DocsPageProps) {
  const params = await props.params;
  const routeSlug = params.slug ?? [];
  const { isHub, locale, page } = resolveHubPage(routeSlug);

  if (isHub) {
    const sections = getSections(locale);
    return (
      <>
        <div className={styles.mobileWikiHub}>
          <MobileWikiHub locale={locale} sections={sections} />
        </div>
        <div className={styles.rootDesktopContent}>
          {page ? (
            renderDocsPage(page)
          ) : (
            <div className={styles.rootFallback}>
              <h1>MatchSystems Docs</h1>
              <p>Documentation is currently unavailable.</p>
            </div>
          )}
        </div>
      </>
    );
  }

  if (!page) notFound();
  return renderDocsPage(page);
}

export async function generateStaticParams() {
  const seen = new Set<string>();
  const all = [
    { slug: [] as string[] },
    { slug: ['docs'] },
    { slug: ['ru'] },
    ...source.generateParams(),
  ];

  return all.filter((entry) => {
    const key = (entry.slug ?? []).join('/');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function generateMetadata(props: DocsPageProps): Promise<Metadata> {
  const params = await props.params;
  const routeSlug = params.slug ?? [];
  const { page } = resolveHubPage(routeSlug);

  if (!page) {
    return {
      title: 'MatchSystems Docs',
      description: 'MatchSystems AML API, Analyzer, and Markup documentation.',
    };
  }

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
