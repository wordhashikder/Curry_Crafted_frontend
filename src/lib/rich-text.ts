/*
 * A small, safe reader for the formatted text written in the admin dashboard's rich text editor.
 *
 * The editor stores plain Markdown (bold, italic, two heading sizes, bullet and numbered lists, links). This file turns that text
 * into a typed tree that the RichText component draws as ordinary React elements. Nothing is ever turned into raw HTML, so
 * whatever is typed in the dashboard cannot inject markup or scripts, and links are limited to https, mailto, tel and this
 * site's own pages. Text saved before the editor existed (plain sentences, with or without line breaks) reads the same as before.
 */

export type Inline = { type: "text"; text: string } | { type: "strong"; children: Inline[] } | { type: "em"; children: Inline[] } | { type: "link"; href: string; children: Inline[] } | { type: "br" };

export type Block =
  | { type: "p"; children: Inline[] }
  | { type: "h2" | "h3"; children: Inline[] }
  | { type: "ul" | "ol"; items: Inline[][] };

/** Only web, mail, phone and same-site links are allowed. Anything else (javascript:, data:, ...) is dropped. */
export function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (/^https:\/\/[^\s]+$/i.test(href) || /^mailto:[^\s]+$/i.test(href) || /^tel:[+\d\s()-]+$/i.test(href)) return href;
  if (/^\/(?!\/)[^\s]*$/.test(href)) return href;
  return null;
}

// Link, bold, then italic. Italic must hug its text ("*a*", not "5 * 2 * 3"), so stray asterisks stay as written.
const INLINE = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*|__(?=\S)([\s\S]+?)(?<=\S)__|(?<![*\w])\*(?=[^\s*])([^*\n]+?)(?<=[^\s*])\*(?![*\w])|(?<![_\w])_(?=[^\s_])([^_\n]+?)(?<=[^\s_])_(?![_\w])/g;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const push = (text: string) => {
    if (!text) return;
    text.split("\n").forEach((line, i) => {
      if (i > 0) out.push({ type: "br" });
      if (line) out.push({ type: "text", text: line });
    });
  };
  let last = 0;
  for (const m of src.matchAll(INLINE)) {
    const at = m.index ?? 0;
    push(src.slice(last, at));
    last = at + m[0].length;
    if (m[1] !== undefined) {
      const href = safeHref(m[2]);
      if (href) out.push({ type: "link", href, children: parseInline(m[1]) });
      else push(m[1]); // an unsafe link keeps its words, loses its address
    } else if (m[3] !== undefined || m[4] !== undefined) {
      out.push({ type: "strong", children: parseInline(m[3] ?? m[4]) });
    } else {
      out.push({ type: "em", children: parseInline(m[5] ?? m[6]) });
    }
  }
  push(src.slice(last));
  return out;
}

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;

export function parseRichText(src: string | null | undefined): Block[] {
  const lines = (src ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", children: parseInline(para.join("\n")) });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      flush();
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      flush();
      blocks.push({ type: h[1].length <= 2 ? "h2" : "h3", children: parseInline(h[2]) });
      continue;
    }
    const kind = BULLET.test(line) ? "ul" : NUMBERED.test(line) ? "ol" : null;
    if (kind) {
      flush();
      const rx = kind === "ul" ? BULLET : NUMBERED;
      const items: Inline[][] = [];
      while (i < lines.length && rx.test(lines[i])) {
        items.push(parseInline((rx.exec(lines[i]) as RegExpExecArray)[1]));
        i++;
      }
      i--;
      blocks.push({ type: kind, items });
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return blocks;
}

/** The same text with the formatting marks removed: for meta descriptions, search and structured data. */
export function richTextToPlain(src: string | null | undefined): string {
  const inline = (nodes: Inline[]): string => nodes.map((n) => (n.type === "text" ? n.text : n.type === "br" ? " " : inline(n.children))).join("");
  return parseRichText(src)
    .map((b) => ("items" in b ? b.items.map(inline).join(". ") : inline(b.children)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
