"use client";

import { useEffect, useState, type ReactNode } from 'react';
import { useTheme } from "next-themes";
import {
  DEFAULT_THEME,
  getNextTheme,
  normalizeTheme,
  THEME_NAMES,
  type ThemeName,
} from '@/lib/theme';
import styles from "./mobile-theme-control.module.scss";

type ThemeIconToggleProps = {
  variant?: "control" | "navigation";
};

const ICONS: Record<ThemeName, ReactNode> = {
  light: (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  ),
  dark: (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
};

const LABELS: Record<ThemeName, string> = {
  light: "Светлая тема",
  dark: "Темная тема"
};

export function ThemeIconToggle({
  variant = "control"
}: ThemeIconToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const current = mounted ? normalizeTheme(theme) : null;
  const next = current ? getNextTheme(current) : THEME_NAMES[0];

  const handleClick = () => {
    if (!mounted) return;
    setTheme(next);
    setAnnouncement(`Тема изменена: ${LABELS[next]}.`);
  };

  const icon = current ? ICONS[current] : ICONS[DEFAULT_THEME];
  const label = current
    ? `Переключить тему. Сейчас: ${LABELS[current]}`
    : "Переключить тему";

  return (
    <>
      <button
        type="button"
        className={`${styles.control} ${variant === "navigation" ? styles.navigation : ""}`}
        onClick={handleClick}
        disabled={!mounted}
        aria-label={label}
        title={label}
      >
        {icon}
        {variant === "navigation" ? (
          <span className={styles.navigationLabel}>Тема</span>
        ) : null}
      </button>
      <span className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}
