'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import styles from './language-dropdown.module.scss';

export type LanguageOption = {
  code: string;
  shortLabel: string;
  label: string;
  href: string;
};

type LanguageDropdownProps = {
  currentCode: string;
  options: LanguageOption[];
  compact?: boolean;
};

export function LanguageDropdown({
  currentCode,
  options,
  compact = false,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const menuId = useId();
  const triggerId = useId();

  useEffect(() => {
    document.documentElement.lang = currentCode;
  }, [currentCode]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (options.length <= 1) return null;

  const activeOption = options.find((opt) => opt.code === currentCode) ?? options[0];

  const focusItem = (index: number) => {
    const items = menuRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitemradio"]');
    if (!items || items.length === 0) return;
    const clamped = ((index % items.length) + items.length) % items.length;
    items[clamped]?.focus();
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      requestAnimationFrame(() => {
        const idx = Math.max(
          0,
          options.findIndex((opt) => opt.code === activeOption.code),
        );
        focusItem(event.key === 'ArrowDown' ? idx : options.length - 1);
      });
    }
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitemradio"]') ?? [],
    );
    if (items.length === 0) return;
    const cur = items.indexOf(document.activeElement as HTMLAnchorElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(cur < 0 ? 0 : cur + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(cur < 0 ? items.length - 1 : cur - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(items.length - 1);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  const selectLocale = (code: string) => {
    try {
      window.localStorage.setItem('docs_locale', code);
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={styles.wrapper}>
      <button
        id={triggerId}
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${compact ? styles.compact : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={currentCode === 'ru' ? 'Выбрать язык' : 'Select language'}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.globe}
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18" />
          <path d="M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span className={styles.code}>{activeOption.shortLabel}</span>
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          ref={menuRef}
          role="menu"
          aria-labelledby={triggerId}
          className={styles.menu}
          onKeyDown={handleMenuKeyDown}
        >
          {options.map((opt) => {
            const isActive = opt.code === activeOption.code;
            return (
              <Link
                key={opt.code}
                href={opt.href}
                role="menuitemradio"
                aria-checked={isActive}
                className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                onClick={() => selectLocale(opt.code)}
              >
                <span className={styles.checkSlot} aria-hidden="true">
                  {isActive ? (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  ) : null}
                </span>
                <span className={styles.itemLabel}>{opt.label}</span>
                <span className={styles.itemShort}>{opt.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}