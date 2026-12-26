import Head from "next/head";
import AboutSection from "../src/components/sections/AboutSection";
import ContactSection from "../src/components/sections/ContactSection";
import ExperienceSection from "../src/components/sections/ExperienceSection";
import HeroSection from "../src/components/sections/HeroSection";
import NumbersSection from "../src/components/sections/NumbersSection";
import ProcessSection from "../src/components/sections/ProcessSection";
import ProjectsSection from "../src/components/sections/ProjectsSection";
import SkillsSection from "../src/components/sections/SkillsSection";
import CtaSection from "../src/components/sections/CtaSection";
import BlogsSection from "../src/components/sections/BlogsSection";

export default function Home() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Lazar Panović",
    url: "https://www.lazarpanovic.dev/",
    image: "https://www.lazarpanovic.dev/og.png",
    jobTitle: "Software Engineer",
    description:
      "Full stack software engineer specialized in NestJS, Node.js, Next.js, and scalable backend systems.",
    sameAs: [
      "https://www.linkedin.com/in/lazar-panovi%C4%87-252160209/",
      "https://github.com/Lazarpanovic",
    ],
    knowsAbout: [
      "NestJS",
      "Node.js",
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Microsoft SQL Server",
      "REST API Development",
      "Backend Development",
      "Full Stack Development",
    ],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: "https://www.lazarpanovic.dev",
    name: "Lazar Panović",
  };

  return (
    <>
      <Head>
        <title>
          Lazar Panović | Software Engineer | NestJS, Node.js, Next.js
        </title>

        <meta
          name="description"
          content="Full stack software engineer specialized in NestJS, Node.js, Next.js, and scalable backend systems. Building APIs, database-driven applications, and modern web platforms."
        />

        <link rel="canonical" href="https://www.lazarpanovic.dev/" />

        <meta
          property="og:title"
          content="Lazar Panović | Software Engineer | NestJS, Node.js, Next.js"
        />
        <meta
          property="og:description"
          content="Full stack software engineer specialized in NestJS, Node.js, Next.js, and scalable backend systems. Building APIs, database-driven applications, and modern web platforms."
        />
        <meta
          property="og:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          property="og:image:alt"
          content="Lazar Panović - Software Engineer portfolio"
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.lazarpanovic.dev/" />
        <meta property="og:site_name" content="Lazar Panović" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Lazar Panović | Software Engineer | NestJS, Node.js, Next.js"
        />
        <meta
          name="twitter:description"
          content="Full stack software engineer specialized in NestJS, Node.js, Next.js, and scalable backend systems. Building APIs, database-driven applications, and modern web platforms."
        />
        <meta
          name="twitter:image"
          content="https://www.lazarpanovic.dev/og.png"
        />
        <meta
          name="twitter:image:alt"
          content="Lazar Panović - Software Engineer portfolio"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </Head>

      <HeroSection />
      <AboutSection />
      <NumbersSection />
      <ProcessSection />
      <ExperienceSection />
      <SkillsSection />
      <ProjectsSection />
      <BlogsSection />
      <CtaSection />
      <ContactSection />
    </>
  );
}
