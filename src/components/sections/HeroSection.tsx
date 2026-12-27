import { useRef } from "react";
import {
  AiFillGithub,
  AiFillLinkedin,
  AiOutlineArrowRight,
  AiOutlineCloudDownload,
  AiOutlineMail,
} from "react-icons/ai";
import { personalInfo } from "../../data/personal";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";
import Avatar from "../ui/Avatar";
import LiveWord from "../ui/LiveWord";
import SignalField from "../ui/SignalField";

const [firstName, lastName] = personalInfo.name.split(" ");

const socials = [
  { label: "LinkedIn", href: personalInfo.linkedin, icon: AiFillLinkedin },
  { label: "GitHub", href: personalInfo.github, icon: AiFillGithub },
  { label: "Email", href: `mailto:${personalInfo.email}`, icon: AiOutlineMail },
];

// the content drifts apart and fades while the screen leaves
const update = (section: HTMLElement) => {
  const { top, height } = section.getBoundingClientRect();
  const progress = clamp01((-top / height - 0.1) / 0.7);
  section.style.setProperty("--p", progress.toFixed(3));
};

export default function HeroSection() {
  const ref = useRef<HTMLElement | null>(null);
  useScrollFrame(ref, update);

  return (
    <section
      ref={ref}
      id="hero"
      className="wrap relative isolate flex min-h-[100svh] overflow-hidden pt-[var(--nav)] lg:items-center lg:pb-16"
    >
      <SignalField target=".hero-avatar" />

      <div className="flex w-full flex-col items-center gap-8 lg:grid lg:grid-cols-[1fr_auto] lg:gap-20 lg:pr-[6vw]">
        <div className="hero-content my-auto w-full text-center lg:my-0 lg:text-left">
          <h1 className="text-[clamp(2.5rem,1.9rem+2.6vw,4.25rem)] leading-[1.05] tracking-[-0.035em]">
            <span className="sr-only">
              {personalInfo.name}, software engineer
            </span>
            <LiveWord text={firstName} />
            <span aria-hidden="true"> </span>
            <LiveWord text={lastName} />
          </h1>

          <p
            data-reveal="up"
            className="mx-auto mt-4 max-w-[46ch] text-lead text-muted lg:mx-0 lg:mt-5"
            style={{ "--d": "120ms" }}
          >
            Full stack software engineer from Serbia. I build scalable APIs,
            database-driven applications and the interfaces on top of them.
          </p>

          <div
            data-reveal="up"
            className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:mt-8 lg:justify-start"
            style={{ "--d": "220ms" }}
          >
            <a href="#projects" className="btn btn-primary fill">
              View projects <AiOutlineArrowRight aria-hidden="true" />
            </a>
            <a
              href={personalInfo.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-quiet fill"
            >
              Resume <AiOutlineCloudDownload aria-hidden="true" />
            </a>
            <span className="flex basis-full justify-center gap-1 sm:ml-2 sm:basis-auto">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="grid h-11 w-11 place-items-center rounded-full text-xl text-muted transition duration-300 hover:-translate-y-0.5 hover:text-accent"
                >
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </span>
          </div>
        </div>

        <div className="hero-avatar w-fit">
          <Avatar className="h-[clamp(190px,100svh-460px,380px)] lg:h-[clamp(280px,42svh,380px)]" />
        </div>
      </div>
    </section>
  );
}
