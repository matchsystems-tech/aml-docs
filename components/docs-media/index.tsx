"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { DocMediaChapter } from "./timecode";
import { normalizeTimecode, formatTimecode } from "./timecode";
import styles from "./docs-media.module.scss";

type DocMediaKind = "video" | "gif";

export interface DocMediaProps {
  src: string;
  kind?: DocMediaKind;
  poster?: string;
  title?: string;
  description?: string;
  alt?: string;
  chapters?: DocMediaChapter[];
  startAt?: number | string;
}

export function DocMedia({
  src,
  kind = "video",
  poster,
  title,
  description,
  alt,
  chapters,
  startAt
}: DocMediaProps) {
  if (kind === "gif") {
    return (
      <figure className={styles.figure}>
        <img
          src={src}
          alt={alt || title || description || ""}
          className={styles.gifImage}
          loading="lazy"
        />
        {(title || description) && (
          <figcaption className={styles.caption}>
            {title && <strong className={styles.captionTitle}>{title}</strong>}
            {description && <p className={styles.captionText}>{description}</p>}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <VideoPlayer
      src={src}
      poster={poster}
      title={title}
      description={description}
      chapters={chapters}
      startAt={startAt}
    />
  );
}

function VideoPlayer({
  src,
  poster,
  title,
  description,
  chapters,
  startAt
}: Omit<DocMediaProps, "kind" | "alt">) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const seekTo = useCallback((timeSeconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    if (!Number.isFinite(timeSeconds) || timeSeconds < 0) {
      return;
    }
    const clamped = Math.min(timeSeconds, video.duration || timeSeconds);
    video.currentTime = clamped;
    video.play().catch(() => {
    });
    video.focus();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onMetadata = () => {
      setDuration(video.duration);
      setReady(true);
      if (startAt !== undefined) {
        const s = normalizeTimecode(startAt);
        if (s >= 0) {
          video.currentTime = s;
        }
      }
    };

    const onError = () => {
      setError("Не удалось загрузить видео.");
    };

    video.addEventListener("loadedmetadata", onMetadata);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("loadedmetadata", onMetadata);
      video.removeEventListener("error", onError);
    };
  }, [src, startAt]);

  const validChapters = chapters?.filter((ch) => normalizeTimecode(ch.time) >= 0) ?? [];

  return (
    <figure className={styles.figure}>
      <div className={styles.videoContainer}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls
          playsInline
          preload="metadata"
          className={styles.video}
          aria-label={title || description || "Видео"}
        />
        {error && (
          <div className={styles.errorBanner} role="alert">
            {error}
          </div>
        )}
      </div>

      {(title || description) && (
        <figcaption className={styles.caption}>
          {title && <strong className={styles.captionTitle}>{title}</strong>}
          {description && <p className={styles.captionText}>{description}</p>}
        </figcaption>
      )}

      {ready && validChapters.length > 0 && (
        <div className={styles.chapters}>
          <span className={styles.chaptersLabel}>Содержание видео</span>
          <ul className={styles.chapterList}>
            {validChapters.map((ch, i) => {
              const seconds = normalizeTimecode(ch.time);
              const id = ch.id ?? `ch-${i}`;
              return (
                <li key={id} className={styles.chapterItem}>
                  <button
                    type="button"
                    className={styles.chapterButton}
                    onClick={() => seekTo(seconds)}
                    aria-label={`Перейти к ${formatTimecode(seconds)}: ${ch.label}`}
                  >
                    <span className={styles.chapterTime}>
                      {formatTimecode(seconds)}
                    </span>
                    <span className={styles.chapterLabel}>{ch.label}</span>
                  </button>
                  {ch.description && (
                    <p className={styles.chapterDescription}>{ch.description}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </figure>
  );
}

export function DocVideo(props: Omit<DocMediaProps, "kind">) {
  return <DocMedia {...props} kind="video" />;
}

export function DocGif(props: Omit<DocMediaProps, "kind">) {
  return <DocMedia {...props} kind="gif" />;
}
