import { formatDate } from './date';
import { readHtmlHeading, readMarkdownHeading } from './title';

export const SECTIONS = ['research', 'publications', 'products', 'reports'] as const;
export type Section = (typeof SECTIONS)[number];

/** A finished, dated piece of work by one agent. */
export interface Delivery {
  section: Section;
  slug: string;
  date: string;
  title: string;
  number?: number;
  summary?: string;
  /** Markdown without its title, or a product's complete HTML document. */
  body: string;
}

const DATED_NAME = /^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)$/;
const REPORT_NAME = /^(\d{4}-\d{2}-\d{2})$/;

/** Returns null when the file name breaks the naming rule for its section. */
export function parseDelivery(section: Section, fileName: string, source: string): Delivery | null {
  const extension = section === 'products' ? '.html' : '.md';
  if (!fileName.endsWith(extension)) return null;
  const slug = fileName.slice(0, -extension.length);
  const name = (section === 'reports' ? REPORT_NAME : DATED_NAME).exec(slug);
  if (!name || !isCalendarDate(name[1])) return null;

  const [, date, topic] = name;
  const heading = section === 'products' ? readHtmlHeading(source) : readMarkdownHeading(source);
  const fallbackTitle = topic ? sentenceCase(topic) : `${formatDate(date)} raporu`;
  return { ...heading, section, slug, date, title: heading.title ?? fallbackTitle };
}

function isCalendarDate(date: string): boolean {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

function sentenceCase(topic: string): string {
  const words = topic.replace(/-/g, ' ');
  return words.charAt(0).toLocaleUpperCase('tr') + words.slice(1);
}
