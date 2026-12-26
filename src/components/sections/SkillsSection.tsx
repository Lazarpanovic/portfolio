import { useEffect, useRef, useState } from "react";
import { skillGroups } from "../../data/skills";
import Title from "../ui/Title";

const tiles = skillGroups.flatMap((group, groupIndex) =>
  group.items.map((item, index) => ({ ...item, groupIndex, index })),
);

export default function SkillsSection() {
  const [active, setActive] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement | null>(null);

  // the back-end lights up by itself once the grid has arrived
  useEffect(() => {
    if (!grid.current) return;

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

  return (
    <section id="skills" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <Title>The stack I work with</Title>

      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-3 lg:col-span-4">
          {skillGroups.map((group, index) => (
            <button
              key={group.title}
              type="button"
              aria-pressed={active === index}
              data-on={active === index}
              data-reveal="up"
              onClick={() => setActive(index)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActive(index);
              }}
              className="card flex-1 p-5 text-left"
              style={{ "--d": `${index * 80}ms` }}
            >
              <span className="block font-semibold">{group.title}</span>
              <span className="mt-1 block max-w-[44ch] text-sm text-muted">
                {group.description}
              </span>
            </button>
          ))}
        </div>

        <ul
          ref={grid}
          className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3 lg:col-span-8"
        >
          {tiles.map(({ label, icon: Icon, groupIndex, index }, position) => (
            <li
              key={label}
              data-reveal="pop"
              style={{
                "--d": `${(position % 5) * 50 + Math.floor(position / 5) * 90}ms`,
              }}
            >
              <div
                data-on={active === groupIndex}
                className="card group flex h-full min-h-[104px] flex-col justify-between gap-4 p-4 lg:min-h-[120px]"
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
    </section>
  );
}
