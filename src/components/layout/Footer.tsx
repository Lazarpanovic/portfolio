import Link from "next/link";
import { personalInfo } from "../../data/personal";

const columns = [
  {
    title: "Pages",
    links: [
      { label: "About", href: "/#about" },
      { label: "Skills", href: "/#skills" },
      { label: "Projects", href: "/#projects" },
      { label: "Blogs", href: "/blogs" },
    ],
  },
  {
    title: "What I do",
    links: [
      { label: "NestJS development", href: "/nestjs-developer" },
      { label: "Backend development", href: "/backend-developer" },
      { label: "Full stack development", href: "/full-stack-developer" },
      {
        label: "Database-driven apps",
        href: "/database-driven-applications",
      },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "LinkedIn", href: personalInfo.linkedin },
      { label: "GitHub", href: personalInfo.github },
      { label: "Resume", href: personalInfo.resume },
    ],
  },
  {
    title: "Say hello",
    links: [
      { label: "Write to me", href: `mailto:${personalInfo.email}` },
      { label: personalInfo.location, href: personalInfo.locationHref },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap pb-8 pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {columns.map((column, index) => (
            <div
              key={column.title}
              data-reveal="up"
              style={{ "--d": `${index * 70}ms` }}
            >
              <h2 className="text-sm font-medium tracking-normal">
                {column.title}
              </h2>
              <ul className="mt-3 space-y-1">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block py-1 text-sm text-muted"
                      {...(link.href.startsWith("http") ||
                      link.href.endsWith(".pdf")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      <span className="roll">
                        <span data-text={link.label}>{link.label}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-1 text-[13px] text-muted sm:flex-row sm:justify-between">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {personalInfo.name}. All rights
            reserved.
          </p>
          <p>Designed and developed with Next.js and Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
