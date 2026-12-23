export interface Fact {
  label: string;
  value: string;
}

/** The "Alan / Değer" table an agent puts before the text, with the rule that may follow it. */
const OPENING_TABLE = /^\s*\|\s*Alan\s*\|\s*Değer\s*\|[ \t]*\n\|[-:| \t]+\|[ \t]*\n((?:\|[^\n]*\|[ \t]*(?:\n|$))*)(?:\s*---[ \t]*(?=\n|$))?/;

export function splitFacts(source: string): { facts: Fact[]; body: string } {
  const table = OPENING_TABLE.exec(source);
  if (!table) return { facts: [], body: source };
  const facts = table[1].trim().split('\n').flatMap((row) => {
    const cells = /^\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(row);
    return cells ? [{ label: cells[1].replace(/\*/g, ''), value: cells[2] }] : [];
  });
  return { facts, body: source.slice(table[0].length) };
}
