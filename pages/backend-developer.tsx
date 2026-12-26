import Head from "next/head";
import LandingPage, {
  LandingContent,
} from "../src/components/landing/LandingPage";

const content: LandingContent = {
  title: "Backend Developer",
  lead: "I build backend systems that support real products, from API architecture and business logic to reporting flows, database modeling, integrations and deployment-ready workflows.",
  build: {
    title: "What I build as a backend developer",
    items: [
      "Scalable backend systems and REST APIs",
      "Authentication and authorization flows",
      "Database-driven business applications",
      "Reporting modules and data workflows",
      "Third-party integrations and internal tooling",
      "Queue-based processing and background jobs",
    ],
  },
  focus: {
    title: "Built for maintenance and real business needs",
    text: "My backend work focuses on building reliable systems that support product growth. That includes API design, domain logic, database interactions, reporting workflows, integrations, and production-conscious architecture for internal tools and client-facing platforms.",
    items: [
      {
        title: "API Architecture",
        description:
          "Well-structured backend services, modular APIs, validation flows, and maintainable application design.",
      },
      {
        title: "Data & Reporting",
        description:
          "Database-driven applications, reporting modules, business rules, and performance-minded data workflows.",
      },
      {
        title: "Integrations & Workflows",
        description:
          "Third-party integrations, queue processing, background jobs, deployment workflows, and production-ready systems.",
      },
    ],
  },
  stack: {
    title: "My backend toolbox",
    items: [
      "Node.js",
      "NestJS",
      "TypeScript",
      "PostgreSQL",
      "MSSQL",
      "MongoDB",
      "Redis",
      "Bull",
      "Azure",
      "TypeORM",
    ],
  },
};

export default function BackendDeveloperPage() {
  return (
    <>
      <Head>
        <title>Backend Developer | Lazar Panović</title>
        <meta
          name="description"
          content="Backend Developer specialized in scalable backend systems, API development, database-driven applications, reporting workflows, and modern full stack products."
        />
        <link
          rel="canonical"
          href="https://www.lazarpanovic.dev/backend-developer"
        />

        <meta property="og:title" content="Backend Developer | Lazar Panović" />
        <meta
          property="og:description"
          content="Backend Developer specialized in scalable backend systems, API development, database-driven applications, reporting workflows, and modern full stack products."
        />
        <meta
          property="og:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          property="og:image:alt"
          content="Lazar Panović - Backend Developer"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content="https://www.lazarpanovic.dev/backend-developer"
        />
        <meta property="og:site_name" content="Lazar Panović" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Backend Developer | Lazar Panović"
        />
        <meta
          name="twitter:description"
          content="Backend Developer specialized in scalable backend systems, API development, database-driven applications, reporting workflows, and modern full stack products."
        />
        <meta
          name="twitter:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          name="twitter:image:alt"
          content="Lazar Panović - Backend Developer"
        />
      </Head>

      <LandingPage content={content} />
    </>
  );
}
