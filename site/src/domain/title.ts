/** What the opening lines of an agent's file say about it, separated from the text itself. */
export interface Heading {
  title?: string;
  number?: number;
  summary?: string;
  body: string;
}

const LABELLED_NUMBER = /(?:Dosya|Sayı|Rehber)\s*(?:No\s*)?#(\d+)/i;
const FILE_LABEL_PREFIX = /^.*?(?:Dosya|Rehber)\s*#\d+\s*[—–:-]\s*/i;
const VERSION_SUFFIX = /\s*\(v\d+\)\s*$/i;

/** An optional masthead line, then the title, then an optional tagline set entirely in italics. */
const MARKDOWN_OPENING = /^\s*(?:([^#\s][^\n]*)\n\s*)?#[ \t]+([^\n]+)(?:\n+\*([^*\n]+)\*[ \t]*(?=\n|$))?/;
const FOCUS_ROW = /^\|\s*\*\*Odak\*\*\s*\|\s*(.+?)\s*\|\s*$/m;

export function readMarkdownHeading(source: string): Heading {
  const text = source.replace(/\r\n/g, '\n');
  const opening = MARKDOWN_OPENING.exec(text);
  if (!opening) return { body: text };
  const [matched, masthead = '', rawTitle, tagline] = opening;
  const number = LABELLED_NUMBER.exec(`${masthead} ${rawTitle}`)?.[1];
  return {
    title: cleanTitle(rawTitle.replace(FILE_LABEL_PREFIX, '')),
    number: number ? Number(number) : undefined,
    summary: tagline ?? FOCUS_ROW.exec(text)?.[1],
    body: text.slice(matched.length),
  };
}

export function readHtmlHeading(source: string): Heading {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(source)?.[1];
  const summary = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(source)?.[1];
  return {
    title: title ? cleanTitle(decodeEntities(title)) : undefined,
    summary: summary ? decodeEntities(summary) : undefined,
    body: source,
  };
}

function cleanTitle(title: string): string | undefined {
  return title.replace(VERSION_SUFFIX, '').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim() || undefined;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}
