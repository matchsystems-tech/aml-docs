import type {
  Folder as PageTreeFolder,
  Item as PageTreeItem,
  Node as PageTreeNode,
  Root as PageTreeRoot,
} from 'fumadocs-core/page-tree';
import type { LocaleCode } from './i18n-links';
import sidebarMetaRaw from './sidebar-meta.json';
import { getSectionTree, source, toRawSlug } from './source';

const sidebarMeta = sidebarMetaRaw as {
  hiddenUrls?: string[];
  labels?: Record<string, string>;
};
const hiddenUrls = new Set(sidebarMeta.hiddenUrls ?? []);
const sidebarLabels = sidebarMeta.labels ?? {};

export interface NavigationAnchor {
  depth: number;
  title: string;
  url: string;
}

export interface NavigationPage {
  anchors: NavigationAnchor[];
  group?: string;
  label: string;
  method?: string;
  url: string;
}

export interface SectionNavigation {
  pages: NavigationPage[];
  section: string;
}

type SourcePage = ReturnType<typeof source.getPages>[number];

function asText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).trim();
  }
  if (Array.isArray(value)) {
    return value.map(asText).join('').trim();
  }
  if (value && typeof value === 'object') {
    const props = (value as { props?: unknown }).props;
    if (props && typeof props === 'object') {
      return asText((props as { children?: unknown }).children);
    }
  }
  return '';
}

function decodeUriPart(value: string): string {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

export function normalizeNavigationUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('//') || /^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    return undefined;
  }
  const pathOnly = trimmed.split(/[?#]/, 1)[0];
  if (!pathOnly) return '/';
  const decoded = decodeUriPart(pathOnly);
  const withLeadingSlash = decoded.startsWith('/') ? decoded : `/${decoded}`;
  const normalized = withLeadingSlash.replace(/\/+$/, '') || '/';
  return encodeURI(normalized);
}

function getAnchorHash(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const hashIndex = value.indexOf('#');
  if (hashIndex < 0 || hashIndex === value.length - 1) return undefined;
  const rawHash = value.slice(hashIndex + 1).split(/[?#]/, 1)[0];
  if (!rawHash) return undefined;
  return `#${decodeUriPart(rawHash)}`;
}

function isPageNode(node: PageTreeNode): node is PageTreeItem {
  return node.type === 'page';
}

function isFolderNode(node: PageTreeNode): node is PageTreeFolder {
  return node.type === 'folder';
}

function getPageData(page: SourcePage): {
  method?: string;
  title: string;
  toc: unknown;
} {
  const data = page.data as {
    title?: unknown;
    toc?: unknown;
  };
  const title = asText(data.title);
  const methodMatch = title.match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/i);

  return {
    method: methodMatch ? methodMatch[1].toUpperCase() : undefined,
    title,
    toc: data.toc,
  };
}

function buildAnchors(page: SourcePage, pageUrl: string): NavigationAnchor[] {
  const { toc } = getPageData(page);
  if (!Array.isArray(toc)) return [];

  const anchors: NavigationAnchor[] = [];
  const seenUrls = new Set<string>();

  for (const item of toc) {
    if (!item || typeof item !== 'object') continue;
    const tocItem = item as { depth?: unknown; title?: unknown; url?: unknown };
    const title = asText(tocItem.title);
    const hash = getAnchorHash(tocItem.url);
    const depth = tocItem.depth;

    if (!title || !hash || typeof depth !== 'number' || !Number.isFinite(depth) || depth <= 0) {
      continue;
    }

    const url = `${pageUrl}${hash}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    anchors.push({ depth, title, url });
  }

  return anchors;
}

export function getSectionNavigation(
  locale: LocaleCode,
  section: string,
  sectionTree: PageTreeRoot = getSectionTree(locale, section),
): SectionNavigation {
  const pagesByUrl = new Map<string, SourcePage>();

  for (const page of source.getPages()) {
    const pageUrl = normalizeNavigationUrl(page.url);
    if (!pageUrl || pagesByUrl.has(pageUrl)) continue;
    pagesByUrl.set(pageUrl, page);
  }

  const pages: NavigationPage[] = [];
  const seenPageUrls = new Set<string>();

  let currentGroup: string | undefined;

  const visitNode = (node: PageTreeNode, groupOverride?: string): void => {
    if (node.type === 'separator') {
      currentGroup = asText(node.name) || undefined;
      return;
    }

    if (isPageNode(node)) {
      const pageUrl = normalizeNavigationUrl(node.url);
      if (!pageUrl || hiddenUrls.has(pageUrl) || seenPageUrls.has(pageUrl)) return;
      const page = pagesByUrl.get(pageUrl);
      if (!page) return;
      const pageData = getPageData(page);
      const label = sidebarLabels[pageUrl] || pageData.title || asText(node.name);
      if (!label) return;

      const activeGroup = groupOverride ?? currentGroup;
      seenPageUrls.add(pageUrl);
      pages.push({
        anchors: buildAnchors(page, pageUrl),
        ...(activeGroup ? { group: activeGroup } : {}),
        label,
        method: pageData.method,
        url: pageUrl,
      });
      return;
    }

    if (isFolderNode(node)) {
      const folderGroup = asText(node.name) || groupOverride || currentGroup;
      const prevGroup = currentGroup;
      if (node.index) visitNode(node.index, folderGroup);
      node.children.forEach((child) => visitNode(child, folderGroup));
      currentGroup = prevGroup;
    }
  };

  sectionTree.children.forEach((child) => visitNode(child));

  return {
    pages,
    section: `${locale}:${toRawSlug(section)}`,
  };
}
