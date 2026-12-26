import Head from "next/head";
import LandingPage, {
  LandingContent,
} from "../src/components/landing/LandingPage";

const content: LandingContent = {
  title: "Database Driven Applications",
  lead: "I design and build applications where data is the core of the system, from database modeling and queries to reporting flows and backend logic.",
  build: {
    title: "What I build",
    items: [
      "Database-driven business applications",
      "Complex reporting systems and data workflows",
      "Data modeling and relational schema design",
      "Optimized queries and performance tuning",
      "Integration of multiple data sources",
      "Backend logic built around real data flows",
    ],
  },
  focus: {
    title: "Data at the centre of the product",
    text: "Database-driven applications are more than forms and tables. They depend on strong schemas, consistent business logic, reporting flows, and backend architecture that respects how real data behaves inside the product.",
    items: [
      {
        title: "Data Modeling",
        description:
          "I design structured schemas and application data models that support real business rules, reporting, and long-term maintainability.",
      },
      {
        title: "Reporting Workflows",
        description:
          "I build systems where data is not just stored, but transformed into useful outputs through reports, summaries, dashboards, and business views.",
      },
      {
        title: "Performance & Logic",
        description:
          "I focus on query structure, relational integrity, and backend logic so database-driven applications stay reliable as complexity grows.",
      },
    ],
  },
  workflow: {
    title: "How I approach data-heavy work",
    text: "My process starts from the shape of the data and the business rules behind it. That usually leads into schema design, backend flows, query structure, reporting requirements, and application performance.",
    steps: [
      "Model entities and data relationships around real business needs",
      "Build backend logic that reflects how data moves through the product",
      "Create queries, reports, and summaries that support operations",
      "Optimize for maintainability, correctness, and performance",
    ],
  },
  stack: {
    title: "Technologies I use",
    items: [
      "PostgreSQL",
      "MSSQL",
      "MongoDB",
      "TypeORM",
      "SQL",
      "Database Design",
      "Query Optimization",
      "Reporting",
      "Data Modeling",
    ],
  },
};

export default function DatabasePage() {
  return (
    <>
      <Head>
        <title>Database Driven Applications | Lazar Panović</title>
        <meta
          name="description"
          content="Building database-driven applications with strong data modeling, reporting systems, and backend logic using PostgreSQL, MSSQL, and modern backend technologies."
        />
        <link
          rel="canonical"
          href="https://www.lazarpanovic.dev/database-driven-applications"
        />

        <meta
          property="og:title"
          content="Database Driven Applications | Lazar Panović"
        />
        <meta
          property="og:description"
          content="Database-driven applications, reporting systems, and backend logic built on real data workflows."
        />
        <meta
          property="og:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          property="og:image:alt"
          content="Lazar Panović - Database Driven Applications"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content="https://www.lazarpanovic.dev/database-driven-applications"
        />
        <meta property="og:site_name" content="Lazar Panović" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Database Driven Applications | Lazar Panović"
        />
        <meta
          name="twitter:description"
          content="Database-driven applications, reporting systems, and backend logic built on real data workflows."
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
