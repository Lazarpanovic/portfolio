import Head from "next/head";
import Link from "next/link";
import { GetStaticPaths, GetStaticProps } from "next";
import { useEffect, useRef, useState } from "react";
import { blogPosts, BlogPost } from "../../src/data/blogs";
import { personalInfo } from "../../src/data/personal";
import PostBlock from "../../src/components/ui/PostBlock";
import RichText from "../../src/components/ui/RichText";
import PostRow from "../../src/components/ui/PostRow";
import Title from "../../src/components/ui/Title";
import { clamp01, useScrollFrame } from "../../src/hooks/use-scroll-frame";

const siteUrl = "https://www.lazarpanovic.dev";

type BlogPostPageProps = {
  post: BlogPost;
};

function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// how much of the article is behind the reader, shown along the top edge
const updateProgress = (element: HTMLElement) => {
  const { top, height } = element.getBoundingClientRect();
  const progress = clamp01(-top / (height - window.innerHeight));
  element.style.setProperty("--read", progress.toFixed(4));
};

export default function BlogPostPage({ post }: BlogPostPageProps) {
  const url = `${siteUrl}/blog/${post.slug}`;
  const image = `${siteUrl}/blog/${post.slug}.png`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription,
        image,
        datePublished: post.published,
        dateModified: post.updated,
        inLanguage: "en",
        keywords: post.keywords,
        mainEntityOfPage: url,
        author: {
          "@type": "Person",
          name: personalInfo.name,
          url: siteUrl,
          jobTitle: personalInfo.title,
          sameAs: [personalInfo.github, personalInfo.linkedin],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: siteUrl },
          { name: "Guides", item: `${siteUrl}/blogs` },
          { name: post.title, item: url },
        ].map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...crumb,
        })),
      },
    ],
  };

  const related = post.related.flatMap(
    (slug) => blogPosts.find((item) => item.slug === slug) ?? [],
  );

  const article = useRef<HTMLElement | null>(null);
  useScrollFrame(article, updateProgress);

  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const headingIds = post.sections.map((section) =>
      slugifyHeading(section.heading),
    );

    const headings = headingIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (!headings.length) return;

    const updateActiveSection = () => {
      const targetLine = 160;
      let currentId = headings[0].id;
      let smallestDistance = Number.POSITIVE_INFINITY;

      for (const heading of headings) {
        const rect = heading.getBoundingClientRect();
        const distance = Math.abs(rect.top - targetLine);

        if (rect.top <= targetLine && distance < smallestDistance) {
          smallestDistance = distance;
          currentId = heading.id;
        }
      }

      setActiveSection(currentId);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [post]);

  return (
    <>
      <Head>
        <title>{post.seoTitle}</title>
        <meta name="description" content={post.seoDescription} />
        <meta name="author" content={personalInfo.name} />
        <link rel="canonical" href={url} />

        <meta property="og:type" content="article" />
        <meta property="og:site_name" content={personalInfo.name} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.seoDescription} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={post.title} />
        <meta property="article:published_time" content={post.published} />
        <meta property="article:modified_time" content={post.updated} />
        <meta property="article:section" content={post.category} />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <article
        ref={article}
        className="wrap pb-[clamp(4rem,7vw,7rem)] pt-[calc(var(--nav)+2.5rem)]"
      >
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 z-[110] h-[2px] origin-left bg-accent"
          style={{ transform: "scaleX(var(--read, 0))" }}
        />

        <Link href="/blogs" className="link">
          Back to blogs
        </Link>

        <Title
          as="h1"
          className="mt-8 max-w-[26ch] text-[clamp(2rem,1.6rem+1.8vw,3.25rem)] leading-[1.1]"
        >
          {post.title}
        </Title>

        <p data-reveal="up" className="mt-4 text-sm text-muted">
          By{" "}
          <Link href="/#about" className="link">
            {personalInfo.name}
          </Link>
          , updated <time dateTime={post.updated}>{post.date}</time>,{" "}
          {post.readingTime}
        </p>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          <aside className="hidden lg:col-span-4 lg:block">
            <nav
              aria-label="On this page"
              className="sticky top-28 max-h-[calc(100svh-7rem)] max-w-[340px] overflow-y-auto"
            >
              <p className="mb-3 text-sm font-medium">On this page</p>
              {post.sections.map((section) => {
                const sectionId = slugifyHeading(section.heading);
                const isActive = activeSection === sectionId;

                return (
                  <a
                    key={section.heading}
                    href={`#${sectionId}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`block rounded-xl px-3 py-2 text-sm leading-snug transition-[color,background-color,transform] duration-300 ${
                      isActive
                        ? "bg-well font-medium text-accent"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {section.heading}
                  </a>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0 lg:col-span-8">
            <p data-reveal="up" className="max-w-[60ch] text-lead">
              {post.intro}
            </p>

            <div className="mt-8 max-w-[72ch] rounded-panel border border-line bg-surface p-6">
              <h2 className="text-base">Before you start</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted marker:text-accent">
                {post.needs.map((need) => (
                  <li key={need}>
                    <RichText>{need}</RichText>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">
                Written for {post.versions}.
              </p>
            </div>

            {post.sections.map((section) => (
              <section key={section.heading} className="mt-12 min-w-0">
                <h2
                  id={slugifyHeading(section.heading)}
                  data-reveal="up"
                  className="scroll-mt-28 text-[clamp(1.375rem,1.2rem+0.6vw,1.75rem)] leading-[1.25]"
                >
                  {section.heading}
                </h2>

                <div className="mt-5 space-y-5">
                  {section.blocks.map((block, index) => (
                    <PostBlock key={index} block={block} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </article>

      <section className="wrap pb-[clamp(4rem,7vw,7rem)]">
        <Title>Keep reading</Title>
        <ul className="mt-10 space-y-3">
          {related.map((item, index) => (
            <PostRow key={item.slug} post={item} index={index} />
          ))}
        </ul>
        <p data-reveal="up" className="mt-8">
          Or see what I do as a{" "}
          <Link href="/full-stack-developer" className="link">
            full stack software engineer
          </Link>
          .
        </p>
      </section>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: blogPosts.map((post) => ({
      params: { slug: post.slug },
    })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<BlogPostPageProps> = async (
  context,
) => {
  const slug = context.params?.slug;
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return {
      notFound: true,
    };
  }

  return {
    props: {
      post,
    },
  };
};
