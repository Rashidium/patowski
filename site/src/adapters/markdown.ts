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
