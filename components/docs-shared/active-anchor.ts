'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export type ClickLikeEvent = {
  altKey: boolean;
  button: number;
  ctrlKey: boolean;
  defaultPrevented?: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

type PinnedAnchorState = {
  id: string;
  pinnedAt: number;
  settled: boolean;
  settledScrollY: number;
  userScrollIntent: boolean;
};

type Subscriber = () => void;

const ACTIVATION_OFFSET_PX = 140;
const PIN_SETTLE_IDLE_MS = 450;
const PIN_GESTURE_GRACE_MS = 120;
const UNPIN_SCROLL_THRESHOLD_PX = 16;

const SCROLL_KEYS = new Set([
  ' ',
  'ArrowDown',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
]);

let pinnedAnchor: PinnedAnchorState | null = null;
let settleTimerId: number | null = null;
let rafNotifyId: number | null = null;
let listenersAttached = false;
const subscribers = new Set<Subscriber>();

export function extractAnchorId(url: string): string | undefined {
  const hashIndex = url.indexOf('#');
  if (hashIndex === -1 || hashIndex === url.length - 1) return undefined;

  const raw = url.slice(hashIndex + 1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function isPlainLeftClick(event: ClickLikeEvent): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.defaultPrevented
  );
}

function clearSettleTimer() {
  if (settleTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }
}

function scheduleSettleMark() {
  if (typeof window === 'undefined') return;
  clearSettleTimer();
  settleTimerId = window.setTimeout(() => {
    settleTimerId = null;
    if (!pinnedAnchor) return;
    pinnedAnchor = {
      ...pinnedAnchor,
      settled: true,
      settledScrollY: window.scrollY,
    };
  }, PIN_SETTLE_IDLE_MS);
}

function notifySubscribers() {
  for (const subscriber of subscribers) {
    subscriber();
  }
}

function scheduleNotify() {
  if (typeof window === 'undefined') return;
  if (rafNotifyId !== null) return;
  rafNotifyId = window.requestAnimationFrame(() => {
    rafNotifyId = null;
    notifySubscribers();
  });
}

function markUserScrollIntent(eventTarget: EventTarget | null, checkInteractiveTarget: boolean) {
  if (!pinnedAnchor) return;
  if (Date.now() - pinnedAnchor.pinnedAt <= PIN_GESTURE_GRACE_MS) return;

  if (checkInteractiveTarget && eventTarget instanceof Element) {
    if (eventTarget.closest('a[href], button')) return;
  }

  pinnedAnchor = {
    ...pinnedAnchor,
    userScrollIntent: true,
  };
}

function isEditableElement(element: Element | null): boolean {
  if (!element) return false;
  const tag = element.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return element instanceof HTMLElement && element.isContentEditable;
}

function handleUserWheelOrTouch() {
  markUserScrollIntent(null, false);
}

function handleUserPointerDown(event: PointerEvent) {
  markUserScrollIntent(event.target, true);
}

function handleUserKeyDown(event: KeyboardEvent) {
  if (!SCROLL_KEYS.has(event.key)) return;
  if (isEditableElement(document.activeElement)) return;
  markUserScrollIntent(null, false);
}

function handleWindowScroll() {
  if (pinnedAnchor) {
    if (!pinnedAnchor.userScrollIntent && !pinnedAnchor.settled) {
      pinnedAnchor = {
        ...pinnedAnchor,
        settledScrollY: window.scrollY,
      };
      scheduleSettleMark();
    } else if (
      Math.abs(window.scrollY - pinnedAnchor.settledScrollY) >
      UNPIN_SCROLL_THRESHOLD_PX
    ) {
      pinnedAnchor = null;
      clearSettleTimer();
    }
  }

  scheduleNotify();
}

function handleWindowScrollEnd() {
  if (!pinnedAnchor || pinnedAnchor.userScrollIntent) return;
  clearSettleTimer();
  pinnedAnchor = {
    ...pinnedAnchor,
    settled: true,
    settledScrollY: window.scrollY,
  };
}

function handleWindowHashOrPop() {
  const hashId = extractAnchorId(window.location.hash);
  if (hashId) {
    pinActiveAnchor(hashId);
  } else {
    clearPinnedAnchor();
  }
}

function handleDocumentClick(event: MouseEvent) {
  if (!isPlainLeftClick(event)) return;
  if (!(event.target instanceof Element)) return;

  const link = event.target.closest<HTMLAnchorElement>('article a[href*="#"]');
  if (!link) return;

  const href = link.getAttribute('href') ?? '';
  const targetId = extractAnchorId(href);
  if (!targetId) return;

  try {
    const resolved = new URL(link.href, window.location.href);
    if (resolved.pathname !== window.location.pathname) return;
  } catch {
    return;
  }

  if (document.getElementById(targetId)) {
    pinActiveAnchor(targetId);
  }
}

function attachGlobalListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  window.addEventListener('wheel', handleUserWheelOrTouch, { passive: true });
  window.addEventListener('touchmove', handleUserWheelOrTouch, { passive: true });
  window.addEventListener('pointerdown', handleUserPointerDown, { passive: true });
  window.addEventListener('keydown', handleUserKeyDown);
  window.addEventListener('scroll', handleWindowScroll, { passive: true });
  window.addEventListener('scrollend', handleWindowScrollEnd, { passive: true });
  window.addEventListener('resize', scheduleNotify, { passive: true });
  window.addEventListener('hashchange', handleWindowHashOrPop);
  window.addEventListener('popstate', handleWindowHashOrPop);
  document.addEventListener('click', handleDocumentClick, true);
}

function detachGlobalListeners() {
  if (!listenersAttached || typeof window === 'undefined') return;
  listenersAttached = false;

  clearSettleTimer();
  if (rafNotifyId !== null) {
    window.cancelAnimationFrame(rafNotifyId);
    rafNotifyId = null;
  }

  window.removeEventListener('wheel', handleUserWheelOrTouch);
  window.removeEventListener('touchmove', handleUserWheelOrTouch);
  window.removeEventListener('pointerdown', handleUserPointerDown);
  window.removeEventListener('keydown', handleUserKeyDown);
  window.removeEventListener('scroll', handleWindowScroll);
  window.removeEventListener('scrollend', handleWindowScrollEnd);
  window.removeEventListener('resize', scheduleNotify);
  window.removeEventListener('hashchange', handleWindowHashOrPop);
  window.removeEventListener('popstate', handleWindowHashOrPop);
  document.removeEventListener('click', handleDocumentClick, true);
}

export function pinActiveAnchor(id: string): void {
  const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
  pinnedAnchor = {
    id,
    pinnedAt: Date.now(),
    settled: false,
    settledScrollY: scrollY,
    userScrollIntent: false,
  };
  scheduleSettleMark();
  notifySubscribers();
}

export function clearPinnedAnchor(): void {
  clearSettleTimer();
  if (!pinnedAnchor) return;
  pinnedAnchor = null;
  notifySubscribers();
}

export function navigateToAnchor(id: string): void {
  pinActiveAnchor(id);
  if (typeof window === 'undefined') return;

  const encodedHash = /^[A-Za-z0-9_-]+$/.test(id)
    ? `#${id}`
    : `#${encodeURIComponent(id)}`;

  if (window.location.hash !== encodedHash) {
    window.history.pushState(null, '', encodedHash);
  }

  const target = document.getElementById(id);
  if (!target) return;

  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
    target.style.outline = 'none';
  }
  target.focus({ preventScroll: true });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function computeScrollActiveAnchor(
  anchorIds: readonly string[],
): string | undefined {
  if (anchorIds.length === 0 || typeof document === 'undefined') {
    return anchorIds[0];
  }

  const scrollY = window.scrollY;
  const headings: Array<{ id: string; top: number; docTop: number }> = [];

  for (const id of anchorIds) {
    const element = document.getElementById(id);
    if (!element) continue;
    const top = element.getBoundingClientRect().top;
    headings.push({
      id,
      top,
      docTop: top + scrollY,
    });
  }

  if (headings.length === 0) {
    return anchorIds[0];
  }

  let activeIndex = 0;
  for (let i = 0; i < headings.length; i += 1) {
    if (headings[i].top <= ACTIVATION_OFFSET_PX) {
      activeIndex = i;
    }
  }

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const docHeight = document.documentElement.scrollHeight;
  const maxScroll = Math.max(0, docHeight - viewportHeight);

  if (maxScroll > 4 && activeIndex < headings.length - 1) {
    const firstUnreachableIndex = headings.findIndex(
      (heading, index) =>
        index > activeIndex &&
        heading.docTop - ACTIVATION_OFFSET_PX > maxScroll,
    );

    if (firstUnreachableIndex !== -1) {
      const unreachableCount = headings.length - firstUnreachableIndex;
      const prevReachableScroll =
        firstUnreachableIndex > 0
          ? Math.max(
              0,
              headings[firstUnreachableIndex - 1].docTop - ACTIVATION_OFFSET_PX,
            )
          : 0;
      const zoneSize = Math.min(
        240,
        Math.max(48, maxScroll - prevReachableScroll),
        Math.max(48, maxScroll * 0.5),
      );
      const zoneStart = Math.max(0, maxScroll - zoneSize);

      if (scrollY >= zoneStart) {
        const progress = Math.min(
          1,
          Math.max(0, (scrollY - zoneStart) / Math.max(1, maxScroll - zoneStart)),
        );
        const step = Math.min(
          unreachableCount,
          Math.floor(progress * (unreachableCount + 1)),
        );
        if (step > 0) {
          const candidateIndex = firstUnreachableIndex + step - 1;
          if (headings[candidateIndex].top < viewportHeight - 32) {
            activeIndex = candidateIndex;
          }
        }
      }
    }
  }

  return headings[activeIndex]?.id ?? anchorIds[0];
}

export function useSyncedActiveAnchor(
  anchorIds: readonly string[],
): string | undefined {
  const pathname = usePathname();
  const anchorKey = anchorIds.join('\0');
  const [activeId, setActiveId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const compute = () => {
      if (anchorIds.length === 0) {
        setActiveId(undefined);
        return;
      }

      const nextId =
        pinnedAnchor && anchorIds.includes(pinnedAnchor.id)
          ? pinnedAnchor.id
          : computeScrollActiveAnchor(anchorIds);

      setActiveId((prev) => (prev === nextId ? prev : nextId));
    };

    const hashId = extractAnchorId(window.location.hash);
    if (hashId && anchorIds.includes(hashId)) {
      pinActiveAnchor(hashId);
    } else if (pinnedAnchor && !anchorIds.includes(pinnedAnchor.id)) {
      clearPinnedAnchor();
    }

    subscribers.add(compute);
    attachGlobalListeners();
    compute();

    const rafId = window.requestAnimationFrame(compute);

    return () => {
      window.cancelAnimationFrame(rafId);
      subscribers.delete(compute);
      if (subscribers.size === 0) {
        detachGlobalListeners();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, anchorKey]);

  return activeId;
}
