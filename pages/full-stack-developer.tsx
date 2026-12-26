import Head from "next/head";
import LandingPage, {
  LandingContent,
} from "../src/components/landing/LandingPage";

const content: LandingContent = {
  title: "Full Stack Developer",
  lead: "I design and build full stack applications end-to-end, from API architecture and database logic to clean, responsive interfaces and production-ready delivery.",
  build: {
    title: "What I build",
    items: [
      "Full stack web applications from idea to production",
      "Backend systems with APIs and business logic",
      "Frontend interfaces with React and Next.js",
      "Database-driven applications and reporting flows",
      "Authentication, integrations, and real product features",
      "Scalable architecture for modern web platforms",
    ],
  },
  focus: {
    title: "Complete products, not just features",
    text: "Full stack development is about connecting everything: backend, frontend, data, and user experience. I focus on building systems that are maintainable, scalable, and actually usable in real-world scenarios.",
    items: [
      {
        title: "Product Development",
        description:
          "From concept to production, I build web applications that combine clean UI, structured backend logic, and reliable data flows.",
      },
      {
        title: "Frontend & Backend Ownership",
        description:
          "I work across the full stack, connecting API architecture, database logic, and responsive interfaces into one coherent product.",
      },
      {
        title: "Production-Ready Systems",
        description:
          "My focus is not just on shipping features, but on building maintainable, scalable systems that work in real business environments.",
      },
    ],
  },
  workflow: {
    title: "How I approach product work",
    text: "My approach is product-oriented. I look at the full path from user interface and product requirements to backend logic, architecture, and maintainable implementation.",
    steps: [
      "Translate product needs into technical structure",
      "Design backend modules and API flows",
      "Build responsive UI with reusable components",
      "Connect data, auth, and business logic",
      "Polish for maintainability, UX, and deployment",
    ],
  },
  stack: {
    title: "Technologies I use",
    items: [
      "Next.js",
      "React",
      "NestJS",
      "Node.js",
      "TypeScript",
      "PostgreSQL",
      "MSSQL",
      "MongoDB",
      "Redis",
      "Azure",
    ],
  },
};

export default function FullStackDeveloperPage() {
  return (
    <>
      <Head>
        <title>Full Stack Developer | Lazar Panović</title>
        <meta
          name="description"
          content="Full Stack Developer specialized in building modern web applications with strong backend systems, APIs, and polished frontend interfaces using React, Next.js, and NestJS."
        />
        <link
          rel="canonical"
          href="https://www.lazarpanovic.dev/full-stack-developer"
        />

        <meta
          property="og:title"
          content="Full Stack Developer | Lazar Panović"
        />
        <meta
          property="og:description"
          content="Full Stack Developer building modern web applications with scalable backend systems, APIs, and polished frontend experiences."
        />
        <meta
          property="og:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          property="og:image:alt"
          content="Lazar Panović - Full Stack Developer"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content="https://www.lazarpanovic.dev/full-stack-developer"
        />
        <meta property="og:site_name" content="Lazar Panović" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Full Stack Developer | Lazar Panović"
        />
        <meta
          name="twitter:description"
          content="Full Stack Developer building modern web applications with scalable backend systems, APIs, and polished frontend experiences."
        />
        <meta
          name="twitter:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
      </Head>

      <LandingPage content={content} />
    </>
  );
}
