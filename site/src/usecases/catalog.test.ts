import { describe, expect, it } from 'vitest';
import { buildCatalog, type ContentFile, type ContentStore } from './catalog';

const storeOf = (files: Record<string, ContentFile[]>): ContentStore => ({ list: (folder) => files[folder] ?? [] });

describe('buildCatalog', () => {
  it('lists deliveries from every section, newest first', () => {
    const { deliveries } = buildCatalog(storeOf({
      research: [{ name: '2026-12-21-a.md', text: '# A' }],
      products: [{ name: '2026-12-23-b.html', text: '<title>B</title>' }],
      reports: [{ name: '2026-12-22.md', text: '- R' }],
    }));
    expect(deliveries.map((d) => d.title)).toEqual(['B', '22 Aralık 2026 Salı', 'A']);
  });

  it('reports misnamed files instead of failing', () => {
    const catalog = buildCatalog(storeOf({ research: [{ name: 'oops.md', text: '' }], drafts: [{ name: 'other.md', text: '' }] }));
    expect(catalog.deliveries).toEqual([]);
    expect(catalog.skipped).toEqual(['research/oops.md', 'drafts/other.md']);
  });

  it('collects active drafts and attaches the notes to the product', () => {
    const { drafts } = buildCatalog(storeOf({ drafts: [
      { name: 'active-product-notes.md', text: '# Geliştirme Günlüğü\n\nNotlar' },
      { name: 'active-product.html', text: '<title>Ganzfeld (v3)</title>', updatedAt: '2026-12-23T16:00:00Z' },
      { name: 'active-research.md', text: '# Dosya #003 — Ganzfeld Etkisi\nMetin' },
    ] }));
    expect(drafts).toMatchObject([
      { section: 'research', title: 'Ganzfeld Etkisi' },
      { section: 'products', title: 'Ganzfeld', notes: expect.not.stringContaining('#'), updatedAt: '2026-12-23T16:00:00Z' },
    ]);
  });

  it('gives an untitled draft a neutral title', () => {
    const { drafts } = buildCatalog(storeOf({ drafts: [{ name: 'active-publication.md', text: 'Metin' }] }));
    expect(drafts[0]).toMatchObject({ section: 'publications', title: 'Adsız taslak' });
  });

  it('skips the working header of a draft and shows the piece itself', () => {
    const text = '# Aktif Yayın Taslağı · Sayı #002\n\n| Alan | Değer |\n|---|---|\n| **Sürüm** | **v6** (not) |\n\n---\n\n*Mini Bülten · Sayı #002*\n\n# Asıl Başlık\n*Spot.*\n\nMetin';
    const { drafts } = buildCatalog(storeOf({ drafts: [{ name: 'active-publication.md', text }] }));
    expect(drafts[0]).toMatchObject({ title: 'Asıl Başlık', version: 'v6', summary: 'Spot.' });
    expect(drafts[0].body.trim()).toBe('Metin');
  });

  it('keeps a research draft whose working header carries the real title', () => {
    const text = '# Aktif Araştırma Taslağı · Dosya #003 — Ganzfeld Etkisi\n\n| Alan | Değer |\n|---|---|\n| **Sürüm** | **v10** |\n\nMetin';
    const { drafts } = buildCatalog(storeOf({ drafts: [{ name: 'active-research.md', text }] }));
    expect(drafts[0]).toMatchObject({ title: 'Ganzfeld Etkisi', version: 'v10' });
  });

  it('reads the version of a product draft from its title', () => {
    const { drafts } = buildCatalog(storeOf({ drafts: [{ name: 'active-product.html', text: '<title>Stüdyo (v2)</title>' }] }));
    expect(drafts[0]).toMatchObject({ title: 'Stüdyo', version: 'v2' });
  });
});
