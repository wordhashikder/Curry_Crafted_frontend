import Link from "next/link";
import type { ReactNode } from "react";
import { type Inline, parseRichText } from "@/lib/rich-text";

function renderInline(nodes: Inline[], keyPrefix = ""): ReactNode[] {
  return nodes.map((n, i) => {
    const key = `${keyPrefix}${i}`;
    switch (n.type) {
      case "text":
        return n.text;
      case "br":
        return <br key={key} />;
      case "strong":
        return <strong key={key} className="font-semibold text-charcoal">{renderInline(n.children, `${key}.`)}</strong>;
      case "em":
        return <em key={key}>{renderInline(n.children, `${key}.`)}</em>;
      case "link": {
        const cls = "font-semibold text-forest underline underline-offset-4 hover:text-gold-deep";
        return n.href.startsWith("/") ? (
          <Link key={key} href={n.href} className={cls}>{renderInline(n.children, `${key}.`)}</Link>
        ) : (
          <a key={key} href={n.href} className={cls} {...(n.href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {renderInline(n.children, `${key}.`)}
          </a>
        );
      }
    }
  });
}

/** Text formatted in the admin's rich text editor (stored as Markdown), drawn as plain React elements. */
export function RichText({ text, className = "text-sm leading-relaxed text-charcoal/85" }: { text: string | null | undefined; className?: string }) {
  const blocks = parseRichText(text);
  if (!blocks.length) return null;
  return (
    <div className={`space-y-3 ${className}`}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h3 key={i} className="pt-1 text-base font-semibold text-forest">{renderInline(b.children)}</h3>;
          case "h3":
            return <h4 key={i} className="pt-1 text-sm font-semibold text-forest">{renderInline(b.children)}</h4>;
          case "ul":
            return <ul key={i} className="list-disc space-y-1 pl-5 marker:text-gold-deep">{b.items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}</ul>;
          case "ol":
            return <ol key={i} className="list-decimal space-y-1 pl-5 marker:font-semibold marker:text-forest">{b.items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}</ol>;
          default:
            return <p key={i}>{renderInline(b.children)}</p>;
        }
      })}
    </div>
  );
}
