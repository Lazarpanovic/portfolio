import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BsArrowRight } from "react-icons/bs";
import { blogPosts } from "../../data/blogs";
import { HighlightedCode } from "../ui/CodeBlock";
import Title from "../ui/Title";

const latest = blogPosts.slice(0, 5);

/**
 * On wide screens a code window stays in place while the posts scroll past it,
 * and the code of the post in the middle pours over the previous one.
 * On smaller screens the posts are a plain list.
 */
export default function BlogsSection() {
  const list = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const posts = Array.from(list.current?.children ?? []);

    // a thin line across the middle of the screen: the post on it is active
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(posts.indexOf(current.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    posts.forEach((post) => observer.observe(post));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="blogs" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <Title>What I write about</Title>
        <Link
          href="/blogs"
          data-reveal="up"
          className="btn btn-quiet fill self-start"
        >
          All blogs <BsArrowRight aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 lg:mt-4 lg:grid lg:grid-cols-12 lg:gap-14">
        <div aria-hidden="true" className="hidden lg:col-span-7 lg:block">
          <div className="post-window">
            {latest.map(({ slug, preview }, index) => (
              <div
                key={slug}
                data-on={index <= active}
                className="post-code bg-surface"
              >
                <p className="border-b border-line bg-well px-5 py-3 text-[13px] font-medium">
                  {preview.label}
                </p>
                <div className="post-code-lines">
                  <HighlightedCode {...preview} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <ul ref={list} className="space-y-3 lg:col-span-5 lg:space-y-0">
          {latest.map((post, index) => (
            <li
              key={post.slug}
              data-on={index === active}
              data-reveal="up"
              className="post-stop"
            >
              <Link href={`/blog/${post.slug}`} className="group block">
                <h3 className="text-lg leading-snug transition-colors duration-300 group-hover:text-accent lg:text-2xl">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-muted lg:text-base">
                  {post.excerpt}
                </p>
                <p className="mt-3 text-[13px] text-muted">
                  {post.category}, {post.readingTime}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
