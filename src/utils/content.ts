import type { CollectionEntry } from 'astro:content';
import { formatMonthYear, monthKey } from './date';

export type DiaryEntry = CollectionEntry<'daily'>;
export type PostEntry = CollectionEntry<'posts'>;

/** Newest first, without mutating the input array. */
export function sortByDateDesc<T extends DiaryEntry | PostEntry>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export interface MonthGroup {
  key: string;
  label: string;
  entries: DiaryEntry[];
}

/** Group a date-descending diary list into month buckets (insertion order preserved). */
export function groupByMonth(entries: DiaryEntry[]): MonthGroup[] {
  const groups = new Map<string, MonthGroup>();

  for (const entry of entries) {
    const key = monthKey(entry.data.date);
    let group = groups.get(key);

    if (!group) {
      group = {
        key,
        label: formatMonthYear(entry.data.date),
        entries: [],
      };
      groups.set(key, group);
    }

    group.entries.push(entry);
  }

  return [...groups.values()];
}

/** Plain-text preview of a Markdown body. */
export function excerpt(markdown: string, length = 160): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

/** Estimated reading time at ~200 words per minute, e.g. "3 min read". */
export function readingTime(markdown: string): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');

  const words = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));

  return `${minutes} min read`;
}

/** Title used on diary pages when the entry has no explicit title. */
export function diaryTitle(entry: DiaryEntry): string {
  return entry.data.title ?? formatMonthYear(entry.data.date);
}

export function entryHref(entry: DiaryEntry): string {
  return `/daily/${entry.id}`;
}

export function postHref(entry: PostEntry): string {
  return `/posts/${entry.id}`;
}

/** Drafts are visible while developing and hidden from production builds. */
export function isVisible(data: { draft: boolean }): boolean {
  return !data.draft || !import.meta.env.PROD;
}
