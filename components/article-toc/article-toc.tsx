'use client';

import {
  extractAnchorId,
  isPlainLeftClick,
  navigateToAnchor,
  useSyncedActiveAnchor,
} from '@/components/docs-shared/active-anchor';
import { useTOCItems } from 'fumadocs-ui/components/toc';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import styles from './article-toc.module.scss';

type ItemMeasure = {
  bottom: number;
  top: number;
  x: number;
};

type TrackGeometry = {
  d: string;
  height: number;
  positions: ItemMeasure[];
  width: number;
};

function getItemOffset(depth: number): number {
  if (depth <= 2) return 20;
  if (depth === 3) return 32;
  return 44;
}

function getLineOffset(depth: number): number {
  if (depth <= 2) return 8.5;
  if (depth === 3) return 16.5;
  return 24.5;
}

function TocLinesIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.titleIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <path d="M17 6.1H3M21 12.1H3M15.1 18H3" />
    </svg>
  );
}

export function SyncedArticleToc() {
  const items = useTOCItems();
  const { locale } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [geometry, setGeometry] = useState<TrackGeometry | null>(null);

  const anchorIds = useMemo(
    () =>
      items
        .map((item) => extractAnchorId(item.url))
        .filter((id): id is string => Boolean(id)),
    [items],
  );

  const activeAnchorId = useSyncedActiveAnchor(anchorIds);

  const activeIndex = useMemo(() => {
    if (!activeAnchorId) return -1;
    return items.findIndex((item) => extractAnchorId(item.url) === activeAnchorId);
  }, [activeAnchorId, items]);

  const measureTrack = useCallback(() => {
    const container = listRef.current;
    if (!container || container.clientHeight === 0 || items.length === 0) {
      setGeometry(null);
      return;
    }

    let width = 0;
    let height = 0;
    let d = '';
    const positions: ItemMeasure[] = [];

    for (let i = 0; i < items.length; i += 1) {
      const element = linkRefs.current[i];
      if (!element) continue;

      const computedStyle = getComputedStyle(element);
      const x = getLineOffset(items[i].depth);
      const top = element.offsetTop + parseFloat(computedStyle.paddingTop);
      const bottom =
        element.offsetTop +
        element.clientHeight -
        parseFloat(computedStyle.paddingBottom);

      width = Math.max(width, x + 8);
      height = Math.max(height, bottom);

      if (positions.length === 0) {
        d += `M${x} ${top} L${x} ${bottom}`;
      } else {
        const prev = positions[positions.length - 1];
        d += ` C ${prev.x} ${top - 4} ${x} ${prev.bottom + 4} ${x} ${top} L${x} ${bottom}`;
      }

      positions.push({ top, bottom, x });
    }

    if (positions.length === 0) {
      setGeometry(null);
      return;
    }

    setGeometry({ d, height, positions, width });
  }, [items]);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;

    const observer = new ResizeObserver(measureTrack);
    observer.observe(container);
    measureTrack();

    return () => {
      observer.disconnect();
    };
  }, [measureTrack]);

  useEffect(() => {
    if (activeIndex < 0) return;
    const scrollArea = scrollRef.current;
    const activeLink = linkRefs.current[activeIndex];
    if (!scrollArea || !activeLink) return;

    const areaRect = scrollArea.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const padding = 24;

    if (
      linkRect.top >= areaRect.top + padding &&
      linkRect.bottom <= areaRect.bottom - padding
    ) {
      return;
    }

    const offsetTop = activeLink.offsetTop;
    const targetTop = Math.max(
      0,
      offsetTop - scrollArea.clientHeight / 2 + activeLink.clientHeight / 2,
    );
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollArea.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex]);

  if (items.length === 0) {
    return <div id="nd-toc-placeholder" className={styles.placeholder} />;
  }

  const activeMeasure =
    geometry && activeIndex >= 0 ? geometry.positions[activeIndex] : undefined;

  const trackClipPath = activeMeasure
    ? `polygon(0 ${activeMeasure.top}px, 100% ${activeMeasure.top}px, 100% ${activeMeasure.bottom}px, 0 ${activeMeasure.bottom}px)`
    : 'polygon(0 0, 0 0, 0 0, 0 0)';

  const headingLabel = locale === 'ru' ? 'На этой странице' : 'On this page';

  return (
    <div id="nd-toc" className={styles.toc}>
      <h3 id="toc-title" className={styles.title}>
        <TocLinesIcon />
        <span>{headingLabel}</span>
      </h3>

      <div ref={scrollRef} className={styles.scrollArea}>
        <div ref={listRef} className={styles.list}>
          {geometry ? (
            <svg
              aria-hidden="true"
              className={styles.trackSvg}
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              style={{
                width: `${geometry.width}px`,
                height: `${geometry.height}px`,
              }}
            >
              <path
                d={geometry.d}
                fill="none"
                strokeWidth="1"
                className={styles.passivePath}
              />
              <path
                d={geometry.d}
                fill="none"
                strokeWidth="2"
                className={styles.activePath}
                style={{ clipPath: trackClipPath }}
              />
            </svg>
          ) : null}

          {items.map((item, index) => {
            const anchorId = extractAnchorId(item.url);
            const isActive = Boolean(anchorId && anchorId === activeAnchorId);
            const itemStyle = {
              paddingInlineStart: `${getItemOffset(item.depth)}px`,
            } as CSSProperties;

            const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
              if (isPlainLeftClick(event) && anchorId) {
                event.preventDefault();
                navigateToAnchor(anchorId);
              }
            };

            return (
              <a
                key={`${index}:${item.url}`}
                ref={(el) => {
                  linkRefs.current[index] = el;
                }}
                href={item.url}
                className={styles.itemLink}
                data-active={isActive ? 'true' : undefined}
                aria-current={isActive ? 'location' : undefined}
                style={itemStyle}
                onClick={handleClick}
              >
                {item.title}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
