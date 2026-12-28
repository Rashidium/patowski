import type { Delivery } from '../domain/delivery';
import { ILLUSIONS, type Illusion } from './illusions';

export interface Palette {
  ground: string;
  dark: string;
  light: string;
  accent: string;
}

export interface Cover {
  illusion: Illusion;
  palette: Palette;
}

const PALETTES: Palette[] = [
  { ground: '#ffb61e', dark: '#000000', light: '#ffffff', accent: '#e8351e' },
  { ground: '#2b2bd6', dark: '#0b0b4a', light: '#ffffff', accent: '#ff9ac2' },
  { ground: '#f4502f', dark: '#3a0606', light: '#ffe9dc', accent: '#ffc929' },
  { ground: '#8fd9bd', dark: '#12205e', light: '#ffffff', accent: '#f4502f' },
  { ground: '#c5b1f4', dark: '#2a0c4a', light: '#ffffff', accent: '#2b2bd6' },
];

/** For each topic: the research file's cover, then the newsletter's, then the experiment's. */
const TOPICS: { words: RegExp; illusions: [Illusion, Illusion, Illusion] }[] = [
  { words: /ayna|y[uü]z|benlik/i, illusions: ['two-faces', 'kanizsa', 'ebbinghaus'] },
  { words: /kelime|ses|konu[sş]ma|phantom/i, illusions: ['word-loop', 'arrows', 'cafe-wall'] },
  { words: /ganzfeld|solma|troxler/i, illusions: ['fading', 'contrast', 'fading'] },
  { words: /zaman|ritim/i, illusions: ['rings', 'cafe-wall', 'rings'] },
];

type Piece = Pick<Delivery, 'section' | 'date' | 'slug' | 'title'>;

/** Depends only on the piece itself, so a cover never changes when others are published. */
export function chooseCover({ section, date, slug, title }: Piece): Cover {
  const place = Math.max(0, ['research', 'publications', 'products', 'ai'].indexOf(section) % 3);
  const topic = TOPICS.find(({ words }) => words.test(`${slug} ${title}`));
  const all = Object.keys(ILLUSIONS) as Illusion[];
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return {
    illusion: topic?.illusions[place] ?? all[hash(slug) % all.length],
    palette: PALETTES[(day + place * 2) % PALETTES.length],
  };
}

function hash(text: string): number {
  let value = 0;
  for (const character of text) value = (value * 31 + character.codePointAt(0)!) >>> 0;
  return value;
}
