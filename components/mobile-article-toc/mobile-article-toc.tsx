'use client';

import {
  FileNavigation,
  FileNavigationProvider,
} from '@/components/sidebar/file-navigation';
import type { SectionNavigation } from '@/lib/section-navigation';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MobileBottomNav } from '@/components/mobile-bottom-nav/mobile-bottom-nav';
import { useMobileDialog } from '@/components/mobile-interactions/use-mobile-dialog';
import styles from './mobile-article-toc.module.scss';

type MobileSectionNavigationProps = {
  navigation: SectionNavigation;
};

const DRAWER_ID = 'mobile-section-navigation-drawer';
const DRAWER_TITLE_ID = 'mobile-section-navigation-title';

export function MobileSectionNavigation({
  navigation,
}: MobileSectionNavigationProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const navigationKey = useMemo(() => JSON.stringify(navigation), [navigation]);
  const hasNavigation = navigation.pages.length > 0;

  const dialog = useMobileDialog({
    id: DRAWER_ID,
    open,
    onOpenChange: setOpen,
    triggerRef,
    initialFocusRef: closeButtonRef,
  });

  const closeDrawer = () => dialog.closeDialog();

  useEffect(() => {
    setOpen(false);
  }, [navigationKey, pathname]);

  useEffect(() => {
    if (!open || process.env.NEXT_PUBLIC_DEBUG_FIX !== '1') return;

    const overlay = dialog.dialogRef.current?.parentElement;
    const bottomNavigation = document.querySelector<HTMLElement>(
      'nav[aria-label="Основная мобильная навигация"]',
    );
    const overlayRect = overlay?.getBoundingClientRect();
    const navigationRect = bottomNavigation?.getBoundingClientRect();

    console.debug('[FIX:mobile-menu-layer] drawer_opened', {
      pathname,
      overlayBottom: overlayRect?.bottom ?? null,
      navigationTop: navigationRect?.top ?? null,
      navigationExposed:
        overlayRect && navigationRect
          ? overlayRect.bottom <= navigationRect.top
          : false,
    });
  }, [open, pathname, dialog.dialogRef]);

  const mobileNavigation = (
    <MobileBottomNav
      hasTableOfContents={hasNavigation}
      onOpenTableOfContents={hasNavigation ? dialog.openDialog : undefined}
      tableOfContentsDialogId={hasNavigation ? DRAWER_ID : undefined}
      tableOfContentsOpen={open}
      tableOfContentsTriggerRef={hasNavigation ? triggerRef : undefined}
    />
  );

  if (!hasNavigation) return mobileNavigation;

  return (
    <FileNavigationProvider
      navigation={navigation}
      onNavigate={closeDrawer}
      variant="mobile"
    >
      {mobileNavigation}

      {open ? (
        <div
          className={styles.mobileToc}
          onPointerDown={dialog.onBackdropPointerDown}
        >
          <div
            className={styles.backdrop}
            aria-hidden="true"
            onPointerDown={dialog.onBackdropPointerDown}
          />
          <div
            ref={dialog.dialogRef}
            id={DRAWER_ID}
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby={DRAWER_TITLE_ID}
            tabIndex={-1}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <div className={styles.header}>
              <h2 id={DRAWER_TITLE_ID} className={styles.title}>
                Оглавление
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.closeButton}
                onClick={closeDrawer}
                aria-label="Закрыть оглавление"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className={styles.scrollRegion}>
              <FileNavigation />
            </div>
          </div>
        </div>
      ) : null}
    </FileNavigationProvider>
  );
}
