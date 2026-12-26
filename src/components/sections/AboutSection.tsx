import { useRef } from "react";
import Link from "next/link";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";
import ApiConsole from "../ui/ApiConsole";
import Title from "../ui/Title";

const statement =
  "I build backend systems with Node.js, NestJS and TypeORM: APIs, business logic and data in PostgreSQL, MSSQL and MongoDB. Then I carry the work through to polished interfaces in React and Next.js.";

const facts = [
  {
    title: "Backend",
    text: "APIs, data modeling, reporting flows, authentication and scalable application logic.",
    href: "/backend-developer",
    link: "Backend work",
  },
  {
    title: "Frontend",
    text: "Responsive, component-driven interfaces with React, Next.js, Tailwind and Chakra UI.",
    href: "/full-stack-developer",
    link: "Full stack work",
  },
  {
    title: "Databases",
    text: "Schemas, queries and reports in PostgreSQL and MSSQL, built around real business rules.",
    href: "/database-driven-applications",
    link: "Database work",
  },
  {
    title: "Workflow",
    text: "Azure, Git, Jira and Scrum. Comfortable with deployment and day-to-day product work.",
    href: "/nestjs-developer",
    link: "NestJS work",
  },
];

// words take ink one by one as the paragraph crosses the screen
const inkWords = (paragraph: HTMLElement) => {
  const box = paragraph.getBoundingClientRect();
  const progress = clamp01(
    (window.innerHeight * 0.88 - box.top) / (window.innerHeight * 0.5),
  );
  const words = paragraph.children;
  const lit = Math.round(progress * words.length);

  for (let index = 0; index < words.length; index++) {
    words[index].classList.toggle("text-muted", index >= lit);
    words[index].classList.toggle("opacity-60", index >= lit);
  }
};

export default function AboutSection() {
  const ref = useRef<HTMLParagraphElement | null>(null);
  useScrollFrame(ref, inkWords);

  return (
    <section id="about" className="wrap section">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <Title className="text-head lg:col-span-5">
          I start with the backend
        </Title>
        <p
          ref={ref}
          className="text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] leading-[1.5] lg:col-span-7"
        >
          {statement.split(" ").map((word, index) => (
            <span
              key={index}
              className="transition-[color,opacity] duration-500"
            >
              {word}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-7">
          <ApiConsole />
        </div>

        <div className="grid content-between gap-8 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-6">
          {facts.map((fact, index) => (
            <div
              key={fact.title}
              data-reveal="up"
              style={{ "--d": `${index * 80}ms` }}
            >
              <h3 className="font-semibold">{fact.title}</h3>
              <p className="mt-1 max-w-[52ch] text-sm text-muted">
                {fact.text}{" "}
                <Link href={fact.href} className="link">
                  {fact.link}
                </Link>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
