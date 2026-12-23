import { Marked } from 'marked';

const SAFE_ADDRESS = /^(https?:|mailto:|#|\/(?!\/)|\.)/i;

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const markdown = new Marked({
  gfm: true,
  renderer: { html: ({ text }) => escapeHtml(text) },
  walkTokens(token) {
    if ((token.type === 'link' || token.type === 'image') && !SAFE_ADDRESS.test(token.href)) token.href = '#';
  },
  hooks: {
    postprocess: (html) =>
      html
        .replaceAll('<table>', '<div class="table-scroll" tabindex="0" role="region" aria-label="Tablo"><table>')
        .replaceAll('</table>', '</table></div>'),
  },
});

/** Turns agent-written Markdown into HTML. Raw HTML in the source is shown as text, never executed. */
export const renderMarkdown = (source: string): string => markdown.parse(source, { async: false });

export interface Article {
  html: string;
  contents: { id: string; text: string }[];
}

/** Renders Markdown with an anchor on every main heading, for a table of contents. */
export function renderArticle(source: string): Article {
  const contents: Article['contents'] = [];
  const html = renderMarkdown(source).replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const id = `bolum-${contents.length + 1}`;
    contents.push({ id, text: inner.replace(/<[^>]+>/g, '') });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html, contents };
}

/** Markdown reduced to its words, for summaries and page descriptions. */
export const plainText = (source: string): string => source.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`_]/g, '');

const WORDS_PER_MINUTE = 200;
export const readingMinutes = (source: string): number => Math.max(1, Math.round(source.split(/\s+/).length / WORDS_PER_MINUTE));
