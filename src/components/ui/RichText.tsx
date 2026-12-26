import Link from "next/link";
import { Fragment } from "react";

const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/;

/** Renders `code`, **bold** and [links](/path) inside a line of text. */
export default function RichText({ children }: { children: string }) {
  return children.split(pattern).map((part, index) => {
    if (part.startsWith("`")) {
      return (
        <code
          key={index}
          className="rounded-md bg-well px-1.5 py-0.5 text-[0.88em] text-ink [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-ink">
          <RichText>{part.slice(2, -2)}</RichText>
        </strong>
      );
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return <Fragment key={index}>{part}</Fragment>;

    const [, label, href] = link;
    return (
      <Link key={index} href={href} className="link">
        <RichText>{label}</RichText>
      </Link>
    );
  });
}
