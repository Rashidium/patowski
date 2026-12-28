import type { Section } from './delivery';
import { readHtmlHeading, readMarkdownHeading } from './title';

/** The piece an agent is still working on. Each producing agent has at most one. */
export interface Draft {
  section: DraftSection;
  title: string;
  body: string;
  summary?: string;
  version?: string;
  notes?: string;
  updatedAt?: string;
}

export type DraftSection = Exclude<Section, 'reports'>;

export const DRAFT_FILES: Record<DraftSection, string> = {
  research: 'active-research.md',
  publications: 'active-publication.md',
  products: 'active-product.html',
  ai: 'active-ai.md',
};
export const PRODUCT_NOTES_FILE = 'active-product-notes.md';

const WORKING_TITLE = /^#\s+Aktif\b/;
/** The piece's own title, with the masthead line that may precede it. */
const INNER_OPENING = /^(?:\*[^\n]+\*\n\s*)?# /m;
const VERSION_ROW = /^\|\s*\*\*Sürüm\*\*\s*\|\s*\**(v\d+)/m;
const VERSION_IN_TITLE = /<title[^>]*>[^<]*\((v\d+)\)\s*<\/title>/i;

export function parseDraft(section: DraftSection, source: string): Draft {
  const isProduct = section === 'products';
  const { title, body, summary } = isProduct ? readHtmlHeading(source) : readMarkdownHeading(skipWorkingHeader(source));
  const version = (isProduct ? VERSION_IN_TITLE : VERSION_ROW).exec(source)?.[1];
  return { section, title: title ?? 'Adsız taslak', body, summary, version };
}

function skipWorkingHeader(source: string): string {
  const text = source.trimStart();
  if (!WORKING_TITLE.test(text)) return text;
  const afterWorkingTitle = text.slice(text.indexOf('\n') + 1);
  const inner = afterWorkingTitle.search(INNER_OPENING);
  return inner === -1 ? text : afterWorkingTitle.slice(inner);
}
