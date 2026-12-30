import pairSlugsRaw from './pair-slugs.json';

const pairSlugs = pairSlugsRaw as Record<string, string>;

export type LocaleCode = 'en' | 'ru';

export function normalizeCleanPath(pathname: string): string {
  const pathOnly = pathname.split(/[?#]/, 1)[0] || '/';
  try {
    const decoded = decodeURI(pathOnly);
    const trimmed = decoded.replace(/\/+$/, '');
    return trimmed || '/';
  } catch {
    return pathOnly.replace(/\/+$/, '') || '/';
  }
}

export function isRuPathname(pathname: string): boolean {
  const clean = normalizeCleanPath(pathname);
  return clean === '/ru' || clean.startsWith('/ru/');
}

export function getLocaleFromPathname(pathname: string): LocaleCode {
  return isRuPathname(pathname) ? 'ru' : 'en';
}

export function getPairedUrl(pathname: string): string {
  const clean = normalizeCleanPath(pathname);
  if (clean === '/' || clean === '/docs') return '/ru/api';
  if (clean === '/ru') return '/api';
  if (pairSlugs[clean]) return pairSlugs[clean];
  return isRuPathname(clean) ? '/api' : '/ru/api';
}
