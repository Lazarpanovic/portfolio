import Head from "next/head";
import CtaSection from "../src/components/sections/CtaSection";
import PostGallery from "../src/components/sections/PostGallery";
import Title from "../src/components/ui/Title";

export default function BlogsPage() {
  return (
    <>
      <Head>
        <title>NestJS and Backend Guides | Lazar Panović</title>
        <meta
          name="description"
          content="Step-by-step NestJS guides with full, tested code: authentication, refresh token rotation, Microsoft Entra ID, BullMQ, PostgreSQL, SQL Server and deployment to a VPS."
        />
        <link rel="canonical" href="https://www.lazarpanovic.dev/blogs" />
      </Head>

      <section className="wrap overflow-x-clip pb-[clamp(4rem,7vw,7rem)] pt-[calc(var(--nav)+3.5rem)]">
        <Title
          as="h1"
          className="text-[clamp(2.25rem,1.8rem+2vw,3.5rem)] leading-[1.1]"
        >
          Notes on backend work
        </Title>
        <p data-reveal="up" className="mt-4 max-w-[56ch] text-lead text-muted">
          Step-by-step guides with full code that I ran before publishing. For
          now they cover login, queues, databases and deployment with NestJS.
        </p>

        <PostGallery />
      </section>

      <CtaSection />
    </>
  );
}
