import { expect, it } from 'vitest';
import { splitFacts } from './facts';

it('separates the opening facts table from the text', () => {
  const { facts, body } = splitFacts('\n\n| Alan | Değer |\n|---|---|\n| **Odak** | Ses |\n| **Deney Süresi** | 5 dk |\n\n---\n\nMetin');
  expect(facts).toEqual([{ label: 'Odak', value: 'Ses' }, { label: 'Deney Süresi', value: '5 dk' }]);
  expect(body.trim()).toBe('Metin');
});
it('leaves other tables in the text', () => {
  const source = 'Giriş\n\n| Alan | Değer |\n|---|---|\n| a | b |';
  expect(splitFacts(source)).toEqual({ facts: [], body: source });
});
