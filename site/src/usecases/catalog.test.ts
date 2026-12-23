import { describe, expect, it } from 'vitest';
import { buildCatalog, type ContentFile, type ContentStore } from './catalog';

const storeOf = (files: Record<string, ContentFile[]>): ContentStore => ({ list: (folder) => files[folder] ?? [] });

describe('buildCatalog', () => {
  it('lists deliveries from every section, newest first', () => {
    const { deliveries } = buildCatalog(storeOf({
      research: [{ name: '2026-12-21-a.md', text: '# A' }],
      products: [{ name: '2026-12-23-b.html', text: '<title>B</title>' }],
      reports: [{ name: '2026-12-22.md', text: '# R' }],
    }));
    expect(deliveries.map((d) => d.title)).toEqual(['B', 'R', 'A']);
  });

  it('reports misnamed files instead of failing', () => {
    const catalog = buildCatalog(storeOf({ research: [{ name: 'oops.md', text: '' }], drafts: [{ name: 'other.md', text: '' }] }));
    expect(catalog.deliveries).toEqual([]);
    expect(catalog.skipped).toEqual(['research/oops.md', 'drafts/other.md']);
  });

  it('collects active drafts and attaches the notes to the product', () => {
    const { drafts } = buildCatalog(storeOf({ drafts: [
      { name: 'active-product-notes.md', text: 'Notlar' },
      { name: 'active-product.html', text: '<title>Ganzfeld (v3)</title>', updatedAt: '2026-12-23T16:00:00Z' },
      { name: 'active-research.md', text: '# Dosya #003 — Ganzfeld Etkisi\nMetin' },
    ] }));
    expect(drafts).toMatchObject([
      { section: 'research', title: 'Ganzfeld Etkisi' },
      { section: 'products', title: 'Ganzfeld', notes: 'Notlar', updatedAt: '2026-12-23T16:00:00Z' },
    ]);
  });

  it('gives an untitled draft a neutral title', () => {
    const { drafts } = buildCatalog(storeOf({ drafts: [{ name: 'active-publication.md', text: 'Metin' }] }));
    expect(drafts[0]).toMatchObject({ section: 'publications', title: 'Adsız taslak' });
  });
});
