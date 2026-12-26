import type { BlogBlock } from "../../data/blogs";
import CodeBlock from "./CodeBlock";
import RichText from "./RichText";

/** One piece of an article: a paragraph, code, list, note, table or FAQ. */
export default function PostBlock({ block }: { block: BlogBlock }) {
  if (typeof block === "string") {
    return (
      <p className="max-w-[68ch] text-muted">
        <RichText>{block}</RichText>
      </p>
    );
  }

  switch (block.type) {
    case "code":
      return <CodeBlock {...block} />;

    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={`max-w-[68ch] space-y-2 pl-5 text-muted marker:text-accent ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <RichText>{item}</RichText>
            </li>
          ))}
        </List>
      );
    }

    case "note":
      return (
        <aside className="max-w-[72ch] rounded-panel bg-well px-5 py-4 text-[15px]">
          <RichText>{block.text}</RichText>
        </aside>
      );

    case "table":
      return (
        <div
          tabIndex={0}
          role="region"
          aria-label={block.head.filter(Boolean).join(", ")}
          className="overflow-x-auto rounded-panel border border-line bg-surface"
        >
          <table className="w-full text-left text-sm">
            <thead className="bg-well">
              <tr>
                {block.head.map((cell, index) => (
                  <th
                    key={index}
                    scope="col"
                    className="px-3 py-3 font-medium sm:px-5"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-t border-line align-top">
                  {row.map((cell, index) => (
                    <td
                      key={index}
                      className={`px-3 py-3 sm:px-5 ${index ? "text-muted" : ""}`}
                    >
                      <RichText>{cell}</RichText>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "faq":
      return (
        <div className="max-w-[68ch] space-y-7">
          {block.items.map(([question, answer]) => (
            <div key={question}>
              <h3 className="text-lg leading-snug">{question}</h3>
              <p className="mt-1.5 text-muted">
                <RichText>{answer}</RichText>
              </p>
            </div>
          ))}
        </div>
      );
  }
}
