import { AiOutlineArrowRight } from "react-icons/ai";
import Link from "next/link";
import CtaSection from "../sections/CtaSection";
import Avatar from "../ui/Avatar";
import StackPanels from "../ui/StackPanels";
import SignalField from "../ui/SignalField";
import Title from "../ui/Title";

export type LandingContent = {
  title: string;
  lead: string;
  build: { title: string; items: string[] };
  focus: {
    title: string;
    text: string;
    items: { title: string; description: string }[];
  };
  workflow?: { title: string; text: string; steps: string[] };
  stack: { title: string; items: string[] };
};

// six tiles, two rows of four columns: wide, one, one / one, one, wide
const tileSpans = ["lg:col-span-2", "", "", "", "", "lg:col-span-2"];

function StackRow({ items, reverse }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="marquee-row overflow-hidden">
      <div className="marquee" data-reverse={reverse}>
        {[0, 1, 2, 3].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0}
            className="flex flex-none flex-wrap sm:flex-nowrap"
          >
            {items.map((item) => (
              <li
                key={item}
                className="whitespace-nowrap px-5 py-1 text-[clamp(1.25rem,2.2vw,2rem)] font-medium tracking-[-0.02em] text-muted transition-colors duration-300 hover:text-accent"
              >
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage({ content }: { content: LandingContent }) {
  const { title, lead, build, focus, workflow, stack } = content;
  const half = Math.ceil(stack.items.length / 2);

  return (
    <>
      <section className="wrap relative isolate flex min-h-[86svh] items-center overflow-hidden pb-16 pt-[var(--nav)]">
        <SignalField target=".landing-avatar" />
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-20 lg:pr-[6vw]">
          <div className="order-2 lg:order-1">
            <Title
              as="h1"
              className="text-[clamp(2.25rem,1.8rem+2.2vw,3.75rem)] leading-[1.08] tracking-[-0.035em]"
            >
              {title}
            </Title>
            <p
              data-reveal="up"
              className="mt-5 max-w-[56ch] text-lead text-muted"
            >
              {lead}
            </p>
            <div data-reveal="up" className="mt-8 flex flex-wrap gap-3">
              <Link href="/#projects" className="btn btn-primary fill">
                View projects <AiOutlineArrowRight aria-hidden="true" />
              </Link>
              <Link href="/#contact" className="btn btn-quiet fill">
                Get in touch
              </Link>
            </div>
          </div>
          <div className="landing-avatar order-1 w-fit lg:order-2">
            <Avatar className="h-[160px] lg:h-[clamp(240px,36svh,320px)]" />
          </div>
        </div>
      </section>

      <section className="wrap section">
        <Title>{build.title}</Title>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {build.items.map((item, index) => (
            <li
              key={item}
              data-reveal="pop"
              className={tileSpans[index]}
              style={{ "--d": `${index * 60}ms` }}
            >
              <div className="card flex h-full min-h-[120px] items-end p-5 font-medium lg:min-h-[150px]">
                <p className="max-w-[24ch]">{item}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-[clamp(4rem,7vw,7rem)]">
        <div className="mb-8 grid gap-4 lg:mb-12 lg:grid-cols-12 lg:items-end lg:gap-10">
          <Title className="text-head lg:col-span-7">{focus.title}</Title>
          <p data-reveal="up" className="max-w-[60ch] text-muted lg:col-span-5">
            {focus.text}
          </p>
        </div>
        <StackPanels>
          {focus.items.map((item) => (
            <div
              key={item.title}
              className="grid gap-6 lg:grid-cols-2 lg:gap-16"
            >
              <h3 className="text-xl">{item.title}</h3>
              <p className="max-w-[56ch] text-muted">{item.description}</p>
            </div>
          ))}
        </StackPanels>
      </section>

      {workflow ? (
        <section className="wrap pb-[clamp(4rem,7vw,7rem)]">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <Title>{workflow.title}</Title>
                <p data-reveal="up" className="mt-6 max-w-[46ch] text-muted">
                  {workflow.text}
                </p>
              </div>
            </div>
            <ol className="space-y-3 lg:col-span-7">
              {workflow.steps.map((step, index) => (
                <li
                  key={step}
                  data-reveal="up"
                  style={{ "--d": `${index * 70}ms` }}
                >
                  <p className="card px-6 py-5">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="pb-[clamp(4rem,7vw,7rem)]">
        <div className="wrap">
          <Title>{stack.title}</Title>
        </div>
        <div className="mt-8 lg:mt-12">
          <StackRow items={stack.items.slice(0, half)} />
          <StackRow items={stack.items.slice(half)} reverse />
        </div>
      </section>

      <CtaSection />
    </>
  );
}
