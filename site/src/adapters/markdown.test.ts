import { expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

it('renders tables inside a scrollable wrapper', () => {
  expect(renderMarkdown('| A |\n|---|\n| 1 |')).toMatch(/<div class="table-scroll"[^>]*><table>/);
});
it('shows raw HTML as text so content cannot run scripts', () => {
  expect(renderMarkdown('<script>alert(1)</script>')).not.toContain('<script>');
  expect(renderMarkdown('a <img src=x onerror=alert(1)>')).not.toContain('<img');
});
it('drops unsafe link addresses but keeps web links', () => {
  expect(renderMarkdown('[x](javascript:alert(1))')).not.toContain('javascript:');
  expect(renderMarkdown('[x](https://doi.org/1)')).toContain('href="https://doi.org/1"');
});
