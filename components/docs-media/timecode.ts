export interface DocMediaChapter {
  time: number | string;
  label: string;
  description?: string;
  id?: string;
}

export function normalizeTimecode(raw: number | string): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? raw : -1;
  }

  const value = raw.trim();

  if (/^\d+$/.test(value)) {
    return Number.parseInt(value, 10);
  }

  const hhmmss = value.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{1,2})$/);
  if (hhmmss) {
    const hours = Number.parseInt(hhmmss[1] || "0", 10);
    const minutes = Number.parseInt(hhmmss[2], 10);
    const seconds = Number.parseInt(hhmmss[3], 10);
    if (minutes >= 60 || seconds >= 60) return -1;
    return hours * 3600 + minutes * 60 + seconds;
  }

  const mmss = value.match(/^(\d{1,2}):(\d{1,2})$/);
  if (mmss) {
    const minutes = Number.parseInt(mmss[1], 10);
    const seconds = Number.parseInt(mmss[2], 10);
    if (seconds >= 60) return -1;
    return minutes * 60 + seconds;
  }

  return -1;
}

export function formatTimecode(totalSeconds: number): string {
  const floored = Math.floor(totalSeconds);
  const h = Math.floor(floored / 3600);
  const m = Math.floor((floored % 3600) / 60);
  const s = floored % 60;

  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
