import { entraIdLogin } from "./posts/entra-id-login";
import { nestjsAuthentication } from "./posts/nestjs-authentication";
import { nestjsManagedPostgres } from "./posts/nestjs-managed-postgres";
import { nestjsQueueOrder } from "./posts/nestjs-queue-order";
import { nestjsSessions } from "./posts/nestjs-sessions";
import { nestjsVpsDeploy } from "./posts/nestjs-vps-deploy";
import { typeormMssqlParameters } from "./posts/typeorm-mssql-parameters";

/** Text may contain `code`, **bold** and [links](/path). See RichText. */
export type BlogBlock =
  | string
  | { type: "code"; label: string; language: string; code: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "note"; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "faq"; items: string[][] };

export type PostSource = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  featured?: boolean;
  /** ISO dates. Change `updated` only when the content really changed. */
  published: string;
  updated: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  related: string[];
  /** A few lines of code, shown on the home page. */
  preview: { label: string; code: string; language?: string };
  intro: string;
  versions: string;
  needs: string[];
  sections: { heading: string; blocks: BlogBlock[] }[];
};

export type BlogPost = PostSource & { date: string; readingTime: string };

const formatMonth = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

// prose at 220 words a minute, code at 40 lines a minute
function estimateReadingTime({ intro, needs, sections }: PostSource) {
  let words = countWords([intro, ...needs].join(" "));
  let lines = 0;

  for (const block of sections.flatMap((section) => section.blocks)) {
    if (typeof block === "string") words += countWords(block);
    else if (block.type === "code") lines += block.code.split("\n").length;
    else if (block.type === "note") words += countWords(block.text);
    else if (block.type === "list") words += countWords(block.items.join(" "));
    else if (block.type === "faq")
      words += countWords(block.items.flat().join(" "));
    else words += countWords(block.rows.flat().join(" "));
  }

  return `${Math.round(words / 220 + lines / 40)} min read`;
}

export const blogPosts: BlogPost[] = [
  nestjsManagedPostgres,
  nestjsVpsDeploy,
  typeormMssqlParameters,
  nestjsQueueOrder,
  entraIdLogin,
  nestjsAuthentication,
  nestjsSessions,
].map((post) => ({
  ...post,
  date: formatMonth(post.updated),
  readingTime: estimateReadingTime(post),
}));
