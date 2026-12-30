import type { ReactNode } from "react";
import { Callout } from "fumadocs-ui/components/callout";
import type { CalloutType } from "fumadocs-ui/components/callout";
import { Card, Cards } from "fumadocs-ui/components/card";
import type { CardProps } from "fumadocs-ui/components/card";
import { Step, Steps } from "fumadocs-ui/components/steps";
import styles from "./docs-shared.module.scss";

type Tone = "default" | "info" | "success" | "warning";

type DocIntroProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
};

type DocBadgeProps = {
  children: ReactNode;
  tone?: Tone;
};

type DocStatProps = {
  label: ReactNode;
  value: ReactNode;
  caption?: ReactNode;
};

type DocNoteProps = {
  title?: ReactNode;
  type?: CalloutType;
  children: ReactNode;
};

const badgeToneClassName: Record<Tone, string> = {
  default: styles.badgeDefault,
  info: styles.badgeInfo,
  success: styles.badgeSuccess,
  warning: styles.badgeWarning
};

function joinClassNames(...classNames: Array<string | false | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

export function DocIntro({
  eyebrow,
  title,
  description,
  children
}: DocIntroProps) {
  return (
    <section className={styles.intro}>
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      <h2 className={styles.introTitle}>{title}</h2>
      {description ? (
        <p className={styles.introDescription}>{description}</p>
      ) : null}
      {children ? <div className={styles.introActions}>{children}</div> : null}
    </section>
  );
}

export function DocBadge({ children, tone = "default" }: DocBadgeProps) {
  return (
    <span className={joinClassNames(styles.badge, badgeToneClassName[tone])}>
      {children}
    </span>
  );
}

export function DocStats({ children }: { children: ReactNode }) {
  return <div className={styles.stats}>{children}</div>;
}

export function DocStat({ label, value, caption }: DocStatProps) {
  return (
    <div className={styles.stat}>
      <p className={styles.statValue}>{value}</p>
      <p className={styles.statLabel}>{label}</p>
      {caption ? <p className={styles.statCaption}>{caption}</p> : null}
    </div>
  );
}

export function DocFeatureGrid({ children }: { children: ReactNode }) {
  return <Cards className={styles.featureGrid}>{children}</Cards>;
}

export function DocFeatureCard({
  className,
  ...props
}: CardProps) {
  return (
    <Card
      {...props}
      className={joinClassNames(styles.featureCard, className)}
    />
  );
}

export function DocNote({ title, type = "info", children }: DocNoteProps) {
  return (
    <Callout className={styles.note} title={title} type={type}>
      {children}
    </Callout>
  );
}

export function DocSteps({ children }: { children: ReactNode }) {
  return <Steps>{children}</Steps>;
}

export function DocStep({ children }: { children: ReactNode }) {
  return <Step>{children}</Step>;
}
