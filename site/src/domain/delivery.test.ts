import { describe, expect, it } from 'vitest';
import { parseDelivery } from './delivery';

describe('parseDelivery', () => {
  it('reads date, file number, title and focus from a research file', () => {
    const source = '# Araştırma Masası · Dosya #002 — Kelime Dönüşümü (VTE)\n\n| Alan | Değer |\n|---|---|\n| **Odak** | Tekrarlanan kelime |\n\nMetin';
    expect(parseDelivery('research', '2026-12-21-kelime.md', source)).toMatchObject({
      section: 'research', slug: '2026-12-21-kelime', date: '2026-12-21',
      number: 2, title: 'Kelime Dönüşümü (VTE)', summary: 'Tekrarlanan kelime',
    });
  });

  it('reads the issue number above the title and the tagline below it', () => {
    const source = '*Mini Bülten · Sayı #001 · 22 Aralık 2026*\n\n# Kim Çıkar?\n*Belki de sen değilsin.*\n\nMetin';
    const delivery = parseDelivery('publications', '2026-12-22-sayi.md', source);
    expect(delivery).toMatchObject({ number: 1, title: 'Kim Çıkar?', summary: 'Belki de sen değilsin.' });
    expect(delivery?.body.trim()).toBe('Metin');
  });

  it('reads a product title from HTML, without entities or version suffix', () => {
    const source = '<html><head><title>Yabancı — Algı &amp; Yüz (v15)</title><meta name="description" content="Bir deney"></head></html>';
    expect(parseDelivery('products', '2026-12-23-yabanci.html', source)).toMatchObject({
      title: 'Yabancı — Algı & Yüz', summary: 'Bir deney', body: source,
    });
  });

  it('titles a report with its day and summarises it with its first point', () => {
    const source = '# Üretim Çatısı Günlük Raporu — 2026-12-22 (Salı)\n\n- **Beyin fırtınası:** Bugün 9 tur işlendi.\n  - Alt madde\n';
    expect(parseDelivery('reports', '2026-12-22.md', source)).toMatchObject({
      slug: '2026-12-22', title: '22 Aralık 2026 Salı', summary: '**Beyin fırtınası:** Bugün 9 tur işlendi.',
    });
  });

  it('falls back to the file name when a final has no title', () => {
    expect(parseDelivery('research', '2026-12-21-ses-ve-renk.md', 'Metin')?.title).toBe('Ses ve renk');
  });

  it.each([
    ['research', 'notes.md'],
    ['research', '2026-13-40-x.md'],
    ['research', '2026-12-21-x.html'],
    ['products', '2026-12-21-x.md'],
    ['reports', '2026-12-21-extra.md'],
  ] as const)('rejects %s/%s because it breaks the naming rule', (section, name) => {
    expect(parseDelivery(section, name, '# X')).toBeNull();
  });
  it('reads an AI guide with its masthead number and tagline', () => {
    const source = '# AI Kalıpları · Rehber #001 — KV Cache\n\n*Önceki tokenları neden yeniden hesaplamayız?*\n\nMetin';
    expect(parseDelivery('ai', '2026-12-28-kv-cache.md', source)).toMatchObject({
      section: 'ai', slug: '2026-12-28-kv-cache', title: 'KV Cache', number: 1, summary: 'Önceki tokenları neden yeniden hesaplamayız?',
    });
    expect(parseDelivery('ai', '2026-12-28-rag.md', '# RAG\n\n| **Odak** | Arama ile üretimi birleştirmek. |')).toMatchObject({ title: 'RAG', summary: 'Arama ile üretimi birleştirmek.' });
  });
});
