import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { blogPosts } from "../../data/blogs";
import PostCard from "../ui/PostCard";

const ALL = "All";
// one wide card and full pairs under it, so no row is left half empty
const FIRST = 5;
const MORE = 6;
const topics = [ALL, ...new Set(blogPosts.map((post) => post.category))];

const postsAbout = (topic: string) =>
  blogPosts.filter((post) => topic === ALL || post.category === topic);

/** The first card fills the row, then wide and narrow ones take turns. */
function columns(index: number, total: number) {
  const isAlone = index === total - 1 && index % 2 === 1;
  if (index === 0 || isAlone) return 12;
  return index % 4 === 1 || index % 4 === 0 ? 7 : 5;
}

/** All guides as cards. Choosing a topic makes them glide to new places. */
export default function PostGallery() {
  const list = useRef<HTMLUListElement | null>(null);
  const [topic, setTopic] = useState(ALL);
  const [limit, setLimit] = useState(FIRST);
  const matching = postsAbout(topic);
  const visible = matching.slice(0, limit);
  const left = matching.length - visible.length;

  const choose = (next: string) => {
    const cards = Array.from(list.current?.children ?? []) as HTMLElement[];
    const before = cards.map((card) => card.getBoundingClientRect());

    flushSync(() => {
      setTopic(next);
      setLimit(FIRST);
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    cards.forEach((card, index) => {
      if (card.hidden) return;

      const { left, top, width } = before[index];
      const now = card.getBoundingClientRect();
      const from = width
        ? { transform: `translate(${left - now.left}px, ${top - now.top}px)` }
        : { transform: "translateY(24px)", opacity: 0 };

      card.animate([from, { transform: "none" }], {
        duration: 600,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    });
  };

  const showMore = () => {
    const firstNew = matching[limit].slug;
    flushSync(() => setLimit(limit + MORE));
    // keyboard users continue from the first new guide
    list.current
      ?.querySelector<HTMLElement>(`[href="/blog/${firstNew}"]`)
      ?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        role="group"
        aria-label="Filter guides by topic"
        data-reveal="up"
        className="mt-8 flex flex-wrap gap-2"
      >
        {topics.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === topic}
            data-on={name === topic}
            onClick={() => choose(name)}
            className="btn btn-quiet fill"
          >
            {name}
            <span className="tabular-nums opacity-60">
              {postsAbout(name).length}
            </span>
          </button>
        ))}
      </div>

      <ul
        ref={list}
        className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6"
      >
        {blogPosts.map((post) => {
          const index = visible.indexOf(post);
          const span = columns(index, visible.length);

          return (
            <li
              key={post.slug}
              hidden={index < 0}
              data-reveal="up"
              data-lead={index === 0}
              className="post-cell"
              style={{ "--span": span }}
            >
              <PostCard post={post} wide={span === 12} />
            </li>
          );
        })}
      </ul>

      {left > 0 && (
        <button
          type="button"
          onClick={showMore}
          className="btn btn-quiet fill mx-auto mt-8 flex w-full sm:w-auto"
        >
          Show {Math.min(left, MORE)} more
        </button>
      )}
    </>
  );
}
