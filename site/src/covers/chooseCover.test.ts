import { expect, it } from 'vitest';
import { chooseCover } from './chooseCover';
import { drawCover, ILLUSIONS } from './illusions';

const mirror = { date: '2026-12-19', slug: '2026-12-19-aynada-yabanci-yuz', title: 'Aynada Yabancı Yüz' };

it('matches the illusion to the topic', () => {
  expect(chooseCover({ ...mirror, section: 'research' }).illusion).toBe('two-faces');
  expect(chooseCover({ section: 'research', date: '2026-12-21', slug: '2026-12-21-kelime-donusum', title: '' }).illusion).toBe('word-loop');
});
it('varies the illusion when several agents cover one topic', () => {
  const covers = (['research', 'publications', 'products'] as const).map((section) => chooseCover({ ...mirror, section }).illusion);
  expect(new Set(covers).size).toBe(3);
});
it('gives an unknown topic the same cover on every build', () => {
  const piece = { section: 'research', date: '2027-01-04', slug: '2027-01-04-koku', title: 'Koku' } as const;
  expect(chooseCover(piece)).toEqual(chooseCover(piece));
});
it.each(Object.keys(ILLUSIONS))('draws %s without repeating ids between two covers', (illusion) => {
  const cover = { ...chooseCover({ ...mirror, section: 'research' }), illusion: illusion as keyof typeof ILLUSIONS };
  const ids = (id: string) => [...drawCover(cover, id).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  expect(drawCover(cover, 'a')).toMatch(/^<svg[\s\S]*<\/svg>$/);
  expect(ids('a').filter((id) => ids('b').includes(id))).toEqual([]);
});

it('gives an AI guide a cover', () => {
  const cover = chooseCover({ section: 'ai', date: '2026-12-28', slug: '2026-12-28-kv-cache', title: 'KV Cache' });
  expect(Object.keys(ILLUSIONS)).toContain(cover.illusion);
});
