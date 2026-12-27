import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";
import { BlogPost } from "../../data/blogs";
import { HighlightedCode } from "./CodeBlock";

type PostCardProps = {
  post: BlogPost;
  /** Text and code side by side, for a card that takes the whole row. */
  wide: boolean;
};

export default function PostCard({ post, wide }: PostCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-wide={wide}
      className="post-card card group"
    >
      <div aria-hidden="true" className="post-card-stage">
        <div className="post-card-window">
          <p className="border-b border-line px-5 py-2.5 text-[13px] text-muted">
            {post.preview.label}
          </p>
          <HighlightedCode {...post.preview} />
        </div>
      </div>

      <div className="post-card-text">
        <h2 className="text-xl leading-snug transition-colors duration-300 group-hover:text-accent">
          {post.title}
        </h2>
        <p className="post-card-excerpt mt-2 text-[15px] text-muted">
          {post.excerpt}
        </p>
        <p className="mt-auto flex items-center justify-between gap-4 pt-4 text-[13px] text-muted">
          {post.category}, {post.readingTime}
          <BsArrowUpRight
            aria-hidden="true"
            className="flex-none text-lg transition duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
          />
        </p>
      </div>
    </Link>
  );
}
