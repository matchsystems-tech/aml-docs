'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent,
  type RefObject,
} from 'react';

type MobileDialogCloseOptions = {
  restoreFocus?: boolean;
};

type UseMobileDialogOptions = {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
};

type MobileDialogHandle = {
  dialogRef: RefObject<HTMLDivElement | null>;
  openDialog: () => void;
  closeDialog: (options?: MobileDialogCloseOptions) => void;
  onBackdropPointerDown: (event: PointerEvent<HTMLElement>) => void;
};

const dialogClosers = new Map<string, () => void>();
let activeDialogId: string | undefined;
let bodyLockCount = 0;
let previousBodyOverflow = '';

function requestDialog(id: string) {
  activeDialogId = id;

  for (const [registeredId, close] of dialogClosers) {
    if (registeredId !== id) close();
  }
}

function lockBodyScroll() {
  if (bodyLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  bodyLockCount += 1;
}

function unlockBodyScroll() {
  bodyLockCount = Math.max(0, bodyLockCount - 1);
  if (bodyLockCount > 0) return;

  if (document.body.style.overflow === 'hidden') {
    document.body.style.overflow = previousBodyOverflow;
  }
  previousBodyOverflow = '';
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (element) =>
      !element.hasAttribute('hidden') &&
      element.getAttribute('aria-hidden') !== 'true',
  );
}

function focusIfAvailable(element: HTMLElement | null | undefined) {
  if (!element || !element.isConnected || element.hasAttribute('hidden')) {
    return;
  }
  if (element.getAttribute('aria-hidden') === 'true') return;
  element.focus();
}

export function useMobileDialog({
  id,
  open,
  onOpenChange,
  triggerRef,
  initialFocusRef,
}: UseMobileDialogOptions): MobileDialogHandle {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const skipRestoreFocusRef = useRef(false);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const openDialog = useCallback(() => {
    skipRestoreFocusRef.current = false;
    onOpenChangeRef.current(true);
  }, []);

  const closeDialog = useCallback((options: MobileDialogCloseOptions = {}) => {
    skipRestoreFocusRef.current = options.restoreFocus === false;
    onOpenChangeRef.current(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    requestDialog(id);
    dialogClosers.set(id, () => {
      skipRestoreFocusRef.current = true;
      onOpenChangeRef.current(false);
    });
    lockBodyScroll();
    wasOpenRef.current = true;

    const focusFrame = window.requestAnimationFrame(() => {
      focusIfAvailable(
        initialFocusRef?.current ??
          (dialogRef.current ? getFocusableElements(dialogRef.current)[0] : null),
      );
    });

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = getFocusableElements(dialogRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        focusIfAvailable(event.shiftKey ? last : first);
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      dialogClosers.delete(id);
      if (activeDialogId === id) activeDialogId = undefined;
      unlockBodyScroll();
    };
  }, [closeDialog, id, initialFocusRef, open]);

  useEffect(() => {
    if (open || !wasOpenRef.current) return;

    wasOpenRef.current = false;
    if (!skipRestoreFocusRef.current) focusIfAvailable(triggerRef.current);
    skipRestoreFocusRef.current = false;
  }, [open, triggerRef]);

  useEffect(() => {
    return () => {
      dialogClosers.delete(id);
      if (activeDialogId === id) activeDialogId = undefined;
    };
  }, [id]);

  const onBackdropPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.target === event.currentTarget) closeDialog();
    },
    [closeDialog],
  );

  return { dialogRef, openDialog, closeDialog, onBackdropPointerDown };
}
