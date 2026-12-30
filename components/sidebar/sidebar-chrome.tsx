import styles from './sidebar-chrome.module.scss';

export function SidebarBrand({
  sectionLabel,
  className,
}: {
  sectionLabel: string;
  className?: string;
}) {
  return (
    <span className={`${styles.brand} ${className ?? ''}`}>
      <span className={styles.brandMark} aria-hidden="true">
        <span>MS</span>
      </span>
      <span className={styles.brandCopy}>
        <span className={styles.productName}>MatchSystems</span>
        <span className={styles.sectionName}>{sectionLabel}</span>
      </span>
    </span>
  );
}
