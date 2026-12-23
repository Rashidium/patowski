import { parseDelivery, SECTIONS, type Delivery } from '../domain/delivery';
import { DRAFT_FILES, parseDraft, PRODUCT_NOTES_FILE, type Draft, type DraftSection } from '../domain/draft';
import { readMarkdownHeading } from '../domain/title';

export interface ContentFile {
  name: string;
  text: string;
  updatedAt?: string;
}

/** Port: where the agents' files come from. */
export interface ContentStore {
  list(folder: string): ContentFile[];
}

export interface Catalog {
  /** Newest first. */
  deliveries: Delivery[];
  drafts: Draft[];
  /** Files left out because their names break the rules. */
  skipped: string[];
}

export function buildCatalog(store: ContentStore): Catalog {
  const deliveries: Delivery[] = [];
  const skipped: string[] = [];

  for (const section of SECTIONS) {
    for (const file of store.list(section)) {
      const delivery = parseDelivery(section, file.name, file.text);
      if (delivery) deliveries.push(delivery);
      else skipped.push(`${section}/${file.name}`);
    }
  }
  deliveries.sort((a, b) => b.date.localeCompare(a.date));

  const { drafts, unknown } = collectDrafts(store.list('drafts'));
  return { deliveries, drafts, skipped: [...skipped, ...unknown] };
}

function collectDrafts(files: ContentFile[]): { drafts: Draft[]; unknown: string[] } {
  const notes = files.find((file) => file.name === PRODUCT_NOTES_FILE);
  const drafts = (Object.keys(DRAFT_FILES) as DraftSection[]).flatMap((section) => {
    const file = files.find(({ name }) => name === DRAFT_FILES[section]);
    if (!file) return [];
    const draft: Draft = { ...parseDraft(section, file.text), updatedAt: file.updatedAt };
    return [section === 'products' ? { ...draft, notes: notes && readMarkdownHeading(notes.text).body } : draft];
  });
  const known = [...Object.values(DRAFT_FILES), PRODUCT_NOTES_FILE];
  const unknown = files.filter(({ name }) => !known.includes(name)).map(({ name }) => `drafts/${name}`);
  return { drafts, unknown };
}
