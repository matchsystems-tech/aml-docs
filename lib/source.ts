import { docs } from 'collections/server';
import type { Folder, Item, Root } from 'fumadocs-core/page-tree';
import { loader } from 'fumadocs-core/source';
import type { LocaleCode } from './i18n-links';

export const source = loader({
  baseUrl: '/',
  source: docs.toFumadocsSource(),
});

export interface SectionInfo {
  label: string;
  name: string;
  url: string;
}

const SECTION_ORDER = ['api', 'analyzer', 'markup'] as const;

const SECTION_LABELS: Record<LocaleCode, Record<string, string>> = {
  en: {
    api: 'AML API',
    analyzer: 'Analyzer',
    markup: 'Markup',
  },
  ru: {
    api: 'AML API',
    analyzer: 'Анализатор',
    markup: 'Разметка',
  },
};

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

export function toRawSlug(segment: string): string {
  return decodeUriPart(segment);
}

function findFirstPage(folder: Folder): Item | undefined {
  if (folder.index) return folder.index;
  for (const child of folder.children) {
    if (child.type === 'page') return child;
    if (child.type === 'folder') {
      const page = findFirstPage(child);
      if (page) return page;
    }
  }
  return undefined;
}

function getFolderKey(folder: Folder): string {
  const refPart = folder.$ref?.folder?.split('/').pop();
  if (refPart) return toRawSlug(refPart);
  const landing = findFirstPage(folder);
  if (landing) {
    const segs = landing.url.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    return segs[0] === 'ru' ? (segs[1] ?? 'api') : (segs[0] ?? 'api');
  }
  return toRawSlug(asText(folder.name)).toLowerCase();
}

function getLocaleFolderNodes(locale: LocaleCode): Folder[] {
  const topFolders = source.pageTree.children.filter(
    (child): child is Folder => child.type === 'folder',
  );
  if (locale === 'en') {
    return topFolders.filter((f) => SECTION_ORDER.includes(getFolderKey(f) as (typeof SECTION_ORDER)[number]));
  }
  const ruFolder = topFolders.find((f) => getFolderKey(f) === 'ru');
  if (!ruFolder) return [];
  return ruFolder.children.filter(
    (child): child is Folder =>
      child.type === 'folder' &&
      SECTION_ORDER.includes(getFolderKey(child) as (typeof SECTION_ORDER)[number]),
  );
}

export function getSectionLabel(locale: LocaleCode, name: string, fallback?: string): string {
  return (
    SECTION_LABELS[locale][name.toLowerCase()] ??
    fallback ??
    `${name.charAt(0).toUpperCase()}${name.slice(1)}`
  );
}

export function getSections(locale: LocaleCode): SectionInfo[] {
  const folders = getLocaleFolderNodes(locale);
  const byName = new Map<string, Folder>();
  for (const f of folders) byName.set(getFolderKey(f), f);

  return SECTION_ORDER.flatMap((key) => {
    const folder = byName.get(key);
    if (!folder) return [];
    const landing = findFirstPage(folder);
    if (!landing) return [];
    return [
      {
        name: key,
        label: getSectionLabel(locale, key, asText(folder.name) || undefined),
        url: landing.url,
      },
    ];
  });
}

export function getSectionTree(locale: LocaleCode, section: string): Root {
  const rawSection = toRawSlug(section);
  const folder = getLocaleFolderNodes(locale).find((f) => getFolderKey(f) === rawSection);
  if (!folder) {
    return { name: '', children: [] };
  }
  const hasIndexInChildren = folder.index
    ? folder.children.some(
        (child) => child.type === 'page' && child.url === folder.index?.url,
      )
    : false;
  return {
    name: folder.name,
    children:
      folder.index && !hasIndexInChildren
        ? [folder.index, ...folder.children]
        : folder.children,
  };
}
