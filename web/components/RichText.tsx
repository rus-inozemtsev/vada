import type { ReactNode } from "react";

/** Link in the form `[text](address)`. */
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/** Renders a text and turns the links in it into elements. */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(LINK)) {
    parts.push(
      text.slice(end, match.index),
      <a
        key={match.index}
        href={match[2]}
        className="border-b border-foreground/25 hover:border-foreground"
      >
        {match[1]}
      </a>,
    );
    end = match.index + match[0].length;
  }
  return [...parts, text.slice(end)];
}
