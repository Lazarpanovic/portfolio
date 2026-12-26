import Head from "next/head";
import LandingPage, {
  LandingContent,
} from "../src/components/landing/LandingPage";

const content: LandingContent = {
  title: "NestJS Developer",
  lead: "I build backend applications with NestJS, TypeScript, PostgreSQL, MSSQL, Redis and queue-based workflows, with a focus on API architecture, authentication and reporting.",
  build: {
    title: "What I build with NestJS",
    items: [
      "REST APIs and backend services",
      "Authentication and authorization systems",
      "Database-driven business applications",
      "Reporting modules and platform integrations",
      "Queue-based processing and background jobs",
      "Scalable backend architecture for web products",
    ],
  },
  focus: {
    title: "Backend systems for real business use",
    text: "My work with NestJS is not just about writing endpoints. I focus on building maintainable systems that handle business logic, database interactions, reporting workflows, authentication, and integrations that support internal tools and client-facing platforms.",
    items: [
      {
        title: "API Design",
        description:
          "Clean, scalable API structures with strong validation, maintainable modules, and predictable data flow.",
      },
      {
        title: "Data & Business Logic",
        description:
          "Database-driven applications with TypeORM, reporting flows, domain logic, and performance-conscious backend design.",
      },
      {
        title: "Production Workflows",
        description:
          "Authentication, queue processing, integrations, and deployment workflows for modern full stack products.",
      },
    ],
  },
  stack: {
    title: "What I use with NestJS",
    items: [
      "NestJS",
      "Node.js",
      "TypeScript",
      "PostgreSQL",
      "MSSQL",
      "Redis",
      "Bull",
      "Azure",
      "REST APIs",
      "TypeORM",
    ],
  },
};

export default function NestjsDeveloperPage() {
  return (
    <>
      <Head>
        <title>NestJS Developer | Lazar Panović</title>
        <meta
          name="description"
          content="NestJS Developer specialized in scalable backend systems, API development, database-driven applications, and modern full stack products."
        />
        <link
          rel="canonical"
          href="https://www.lazarpanovic.dev/nestjs-developer"
        />

        <meta property="og:title" content="NestJS Developer | Lazar Panović" />
        <meta
          property="og:description"
          content="NestJS Developer specialized in scalable backend systems, API development, database-driven applications, and modern full stack products."
        />
        <meta
          property="og:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          property="og:image:alt"
          content="Lazar Panović - NestJS Developer"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content="https://www.lazarpanovic.dev/nestjs-developer"
        />
        <meta property="og:site_name" content="Lazar Panović" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="NestJS Developer | Lazar Panović" />
        <meta
          name="twitter:description"
          content="NestJS Developer specialized in scalable backend systems, API development, database-driven applications, and modern full stack products."
        />
        <meta
          name="twitter:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          name="twitter:image:alt"
          content="Lazar Panović - NestJS Developer"
        />
      </Head>

      <LandingPage content={content} />
    </>
  );
}
