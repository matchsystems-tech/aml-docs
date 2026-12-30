import type { ReactNode } from 'react';
import styles from './docs-shell.module.scss';

export function DocsShell({ children }: { children: ReactNode }) {
  return <div className={styles.root}>{children}</div>;
}
