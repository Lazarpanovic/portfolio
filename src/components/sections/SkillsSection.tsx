import { useCallback, useEffect, useRef, useState } from "react";
import { skillGroups } from "../../data/skills";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";
import Title from "../ui/Title";

const DESKTOP = "(min-width: 1024px)";
// keep in sync with .stack-scroll in globals.css
const PINNED =
  "(max-width: 1023px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)";

const tiles = skillGroups.flatMap((group, groupIndex) =>
  group.items.map((item, index) => ({ ...item, groupIndex, index })),
);

const scrollLength = (section: HTMLElement) =>
  section.offsetHeight -
  (section.firstElementChild as HTMLElement).offsetHeight;

/**
 * Wide screens show everything and light up one group. On phones the section
 * stays in place and the scroll goes through the groups, one at a time.
 */
export default function SkillsSection() {
  const [active, setActive] = useState<number | null>(null);
  const section = useRef<HTMLElement | null>(null);
  const grid = useRef<HTMLUListElement | null>(null);
  const shown = active ?? 0;

  // the back-end lights up by itself once the grid has arrived
  useEffect(() => {
    if (!grid.current || !window.matchMedia(DESKTOP).matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActive((current) => current ?? 1);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );

    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);

  const followScroll = useCallback((element: HTMLElement) => {
    if (!window.matchMedia(PINNED).matches) {
      element.style.removeProperty("--p");
      return;
    }

    const { top } = element.getBoundingClientRect();
    const progress = clamp01(-top / scrollLength(element)) * skillGroups.length;
    element.style.setProperty("--p", progress.toFixed(3));
    setActive(Math.min(skillGroups.length - 1, Math.floor(progress)));
  }, []);
  useScrollFrame(section, followScroll);

  const choose = (index: number) => {
    const element = section.current;

    if (element && window.matchMedia(PINNED).matches) {
      const step = (index + 0.5) / skillGroups.length;
      window.scrollTo({
        top:
          window.scrollY +
          element.getBoundingClientRect().top +
          step * scrollLength(element),
      });
    } else {
      setActive(index);
    }
  };

  return (
    <section
      ref={section}
      id="skills"
      className="stack-scroll pb-[clamp(4rem,7vw,7rem)]"
    >
      <div className="stack-stage wrap">
        <Title>The stack I work with</Title>

        <div className="mt-6 grid gap-4 lg:mt-12 lg:grid-cols-12 lg:gap-10">
          <div className="flex gap-3 lg:col-span-4 lg:flex-col">
            {skillGroups.map((group, index) => (
              <button
                key={group.title}
                type="button"
                aria-pressed={shown === index}
                data-on={active === index}
                data-reveal="up"
                onClick={() => choose(index)}
                onPointerEnter={(event) => {
                  if (
                    event.pointerType === "mouse" &&
                    window.matchMedia(DESKTOP).matches
                  ) {
                    setActive(index);
                  }
                }}
                className="stack-tab card flex-1 p-5 text-left"
                style={{ "--d": `${index * 80}ms`, "--i": index }}
              >
                <span className="block font-semibold">{group.title}</span>
                <span className="mt-1 hidden max-w-[44ch] text-sm text-muted lg:block">
                  {group.description}
                </span>
              </button>
            ))}
          </div>

          <p className="min-h-[2lh] text-sm text-muted lg:hidden">
            {skillGroups[shown].description}
          </p>

          <ul
            ref={grid}
            className="stack-tiles grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3 lg:col-span-8"
          >
            {tiles.map(({ label, icon: Icon, groupIndex, index }, position) => (
              <li
                key={label}
                data-reveal="pop"
                data-shown={shown === groupIndex}
                className="stack-tile"
                style={{
                  "--d": `${(position % 5) * 50 + Math.floor(position / 5) * 90}ms`,
                  "--k": index,
                }}
              >
                <div
                  data-on={active === groupIndex}
                  className="card group flex h-full min-h-[clamp(84px,13svh,120px)] flex-col justify-between gap-2 p-3 lg:min-h-[120px] lg:gap-4 lg:p-4"
                >
                  <Icon
                    aria-hidden="true"
                    className="text-[26px] text-muted transition duration-500 ease-out group-hover:-translate-y-0.5 group-hover:text-accent group-data-[on=true]:text-accent"
                    style={{ transitionDelay: `${index * 30}ms` }}
                  />
                  <span className="text-sm leading-tight">{label}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
