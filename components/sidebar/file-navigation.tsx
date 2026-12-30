'use client';

import {
  clearPinnedAnchor,
  extractAnchorId,
  isPlainLeftClick,
  navigateToAnchor,
  pinActiveAnchor,
  useSyncedActiveAnchor,
} from '@/components/docs-shared/active-anchor';
import type {
  NavigationAnchor,
  NavigationPage,
  SectionNavigation,
} from '@/lib/section-navigation';
import type { Folder, Item, Separator } from 'fumadocs-core/page-tree';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './file-navigation.module.scss';

type FileNavigationVariant = 'desktop' | 'mobile';

type FileNavigationContextValue = {
  currentUrl: string;
  expandedUrls: ReadonlySet<string>;
  navigation: SectionNavigation;
  onNavigate?: () => void;
  togglePage: (url: string) => void;
  variant: FileNavigationVariant;
};

const FileNavigationContext = createContext<FileNavigationContextValue | null>(
  null,
);

function normalizePathname(value: string): string {
  const pathOnly = value.split(/[?#]/, 1)[0];
  if (!pathOnly) return '/';

  try {
    const decoded = decodeURI(pathOnly);
    const withLeadingSlash = decoded.startsWith('/') ? decoded : `/${decoded}`;
    const normalized = withLeadingSlash.replace(/\/+$/, '') || '/';

    return encodeURI(normalized);
  } catch {
    return pathOnly;
  }
}

function getAnchorsId(pageUrl: string): string {
  return `file-anchors-${encodeURIComponent(pageUrl).replaceAll('%', '')}`;
}

function useFileNavigation(): FileNavigationContextValue {
  const value = useContext(FileNavigationContext);
  if (!value) {
    throw new Error(
      'FileNavigation должен использоваться внутри FileNavigationProvider.',
    );
  }

  return value;
}

export function FileNavigationProvider({
  navigation,
  onNavigate,
  variant,
  children,
}: {
  navigation: SectionNavigation;
  onNavigate?: () => void;
  variant: FileNavigationVariant;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const currentUrl = normalizePathname(pathname);
  const [expandedUrls, setExpandedUrls] = useState<Set<string>>(
    () =>
      new Set(
        navigation.pages.some((page) => page.url === currentUrl)
          ? [currentUrl]
          : [],
      ),
  );

  useEffect(() => {
    if (!navigation.pages.some((page) => page.url === currentUrl)) return;

    setExpandedUrls((previous) => {
      if (previous.has(currentUrl)) return previous;

      const next = new Set(previous);
      next.add(currentUrl);
      return next;
    });
  }, [currentUrl, navigation.pages]);

  const togglePage = useCallback((url: string) => {
    setExpandedUrls((previous) => {
      const next = new Set(previous);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });
  }, []);

  const value = useMemo<FileNavigationContextValue>(
    () => ({
      currentUrl,
      expandedUrls,
      navigation,
      onNavigate,
      togglePage,
      variant,
    }),
    [currentUrl, expandedUrls, navigation, onNavigate, togglePage, variant],
  );

  return (
    <FileNavigationContext.Provider value={value}>
      {children}
    </FileNavigationContext.Provider>
  );
}

function DocumentIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.fileIcon}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M5.25 2.75h6l3.5 3.5v10.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V3.25a.5.5 0 0 1 .5-.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M11.25 2.9v3.35h3.35"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.chevronIcon}
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="m6 4 4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnchorItems({
  anchors,
  minDepth,
  onNavigate,
}: {
  anchors: NavigationAnchor[];
  minDepth: number;
  onNavigate?: () => void;
}) {
  const anchorIds = useMemo(
    () =>
      anchors
        .map((anchor) => extractAnchorId(anchor.url))
        .filter((id): id is string => Boolean(id)),
    [anchors],
  );
  const activeAnchorId = useSyncedActiveAnchor(anchorIds);

  return anchors.map((anchor) => {
    const anchorId = extractAnchorId(anchor.url);
    const isActive = Boolean(anchorId && anchorId === activeAnchorId);
    const style = {
      '--anchor-level': Math.max(0, anchor.depth - minDepth),
    } as CSSProperties;

    return (
      <Link
        key={anchor.url}
        href={anchor.url}
        className={styles.anchorLink}
        data-active={isActive || undefined}
        aria-current={isActive ? 'location' : undefined}
        style={style}
        onClick={(event) => {
          if (isPlainLeftClick(event) && anchorId) {
            event.preventDefault();
            navigateToAnchor(anchorId);
          }
          onNavigate?.();
        }}
      >
        <span className={styles.anchorDot} aria-hidden="true" />
        <span className={styles.anchorLabel}>{anchor.title}</span>
      </Link>
    );
  });
}

function FileNavigationEntry({ page }: { page: NavigationPage }) {
  const { currentUrl, expandedUrls, onNavigate, togglePage, variant } =
    useFileNavigation();
  const isCurrent = page.url === currentUrl;
  const hasAnchors = page.anchors.length > 0;
  const isExpanded = hasAnchors && expandedUrls.has(page.url);
  const anchorsId = getAnchorsId(page.url);
  const minDepth = hasAnchors
    ? Math.min(...page.anchors.map((anchor) => anchor.depth))
    : 0;

  const anchors = (
    <div
      id={anchorsId}
      className={styles.anchorList}
      data-expanded={isExpanded || undefined}
      hidden={!isExpanded}
    >
      {isCurrent ? (
        <AnchorItems
          anchors={page.anchors}
          minDepth={minDepth}
          onNavigate={onNavigate}
        />
      ) : (
        page.anchors.map((anchor) => {
          const anchorId = extractAnchorId(anchor.url);
          const style = {
            '--anchor-level': Math.max(0, anchor.depth - minDepth),
          } as CSSProperties;

          return (
            <Link
              key={anchor.url}
              href={anchor.url}
              className={styles.anchorLink}
              style={style}
              onClick={(event) => {
                if (isPlainLeftClick(event) && anchorId) {
                  pinActiveAnchor(anchorId);
                }
                onNavigate?.();
              }}
            >
              <span className={styles.anchorDot} aria-hidden="true" />
              <span className={styles.anchorLabel}>{anchor.title}</span>
            </Link>
          );
        })
      )}
    </div>
  );

  return (
    <div
      className={styles.fileEntry}
      data-api={page.method ? 'true' : undefined}
      data-current={isCurrent || undefined}
      data-variant={variant}
    >
      <div className={styles.fileRow}>
        <Link
          href={page.url}
          className={styles.fileLink}
          aria-current={isCurrent ? 'page' : undefined}
          onClick={(event) => {
            if (isPlainLeftClick(event)) {
              clearPinnedAnchor();
              if (
                isCurrent &&
                typeof window !== 'undefined' &&
                (window.location.hash || window.scrollY > 0)
              ) {
                event.preventDefault();
                if (window.location.hash) {
                  window.history.pushState(
                    null,
                    '',
                    `${window.location.pathname}${window.location.search}`,
                  );
                }
                const reducedMotion = window.matchMedia(
                  '(prefers-reduced-motion: reduce)',
                ).matches;
                window.scrollTo({
                  top: 0,
                  behavior: reducedMotion ? 'auto' : 'smooth',
                });
              }
            }
            onNavigate?.();
          }}
        >
          {page.method ? (
            <span className={styles.methodBadge} data-method={page.method}>
              {page.method}
            </span>
          ) : (
            <DocumentIcon />
          )}
          <span className={styles.fileLabel}>{page.label}</span>
        </Link>
        {hasAnchors ? (
          <button
            type="button"
            className={styles.chevronButton}
            data-expanded={isExpanded || undefined}
            aria-expanded={isExpanded}
            aria-controls={anchorsId}
            aria-label={`${isExpanded ? 'Свернуть' : 'Развернуть'} оглавление файла «${page.label}»`}
            onClick={() => togglePage(page.url)}
          >
            <ChevronIcon />
          </button>
        ) : null}
      </div>
      {hasAnchors ? anchors : null}
    </div>
  );
}

export function FileNavigation({ className }: { className?: string }) {
  const { navigation, variant } = useFileNavigation();

  return (
    <nav
      aria-label="Файлы текущего раздела"
      className={[styles.navigation, className].filter(Boolean).join(' ')}
      data-variant={variant}
    >
      {navigation.pages.map((page, index) => {
        const prevGroup =
          index > 0 ? navigation.pages[index - 1].group : undefined;
        const showGroup = Boolean(page.group && page.group !== prevGroup);

        return (
          <Fragment key={page.url}>
            {showGroup ? (
              <div className={styles.groupHeader}>{page.group}</div>
            ) : null}
            <FileNavigationEntry page={page} />
          </Fragment>
        );
      })}
    </nav>
  );
}

export function FileNavigationPageTreeItem({ item }: { item: Item }) {
  const { navigation } = useFileNavigation();
  const itemUrl = normalizePathname(item.url);
  const page = navigation.pages.find((entry) => entry.url === itemUrl);

  return page ? <FileNavigationEntry page={page} /> : null;
}

export function FileNavigationFolder({
  item,
  children,
}: {
  item: Folder;
  children: ReactNode;
}) {
  return (
    <div className={styles.folderGroup}>
      {item.name ? (
        <div className={styles.groupHeader}>{item.name}</div>
      ) : null}
      {item.index ? <FileNavigationPageTreeItem item={item.index} /> : null}
      {children}
    </div>
  );
}

export function FileNavigationSeparator({ item }: { item: Separator }) {
  if (!item.name) return null;

  return <div className={styles.groupHeader}>{item.name}</div>;
}
