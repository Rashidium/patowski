import type { Section } from './delivery';
import { readHtmlHeading, readMarkdownHeading } from './title';

/** The piece an agent is still working on. Each producing agent has at most one. */
export interface Draft {
  section: DraftSection;
  title: string;
  body: string;
  notes?: string;
  updatedAt?: string;
}

export type DraftSection = Exclude<Section, 'reports'>;

export const DRAFT_FILES: Record<DraftSection, string> = {
  research: 'active-research.md',
  publications: 'active-publication.md',
  products: 'active-product.html',
};
export const PRODUCT_NOTES_FILE = 'active-product-notes.md';

export function parseDraft(section: DraftSection, source: string): Draft {
  const { title, body } = section === 'products' ? readHtmlHeading(source) : readMarkdownHeading(source);
  return { section, title: title ?? 'Adsız taslak', body };
}
