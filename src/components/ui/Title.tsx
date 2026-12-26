import { Fragment } from "react";

type TitleProps = {
  children: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
};

/** Heading whose words rise out of a mask, one after another. */
export default function Title({
  children,
  as: Tag = "h2",
  className = "text-head",
}: TitleProps) {
  return (
    <Tag data-reveal="words" className={className}>
      {children.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 ? " " : null}
          <span className="word">
            <span style={{ "--i": index }}>{word}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
