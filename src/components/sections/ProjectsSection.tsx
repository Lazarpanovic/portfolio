import { FocusEvent, PointerEvent, useEffect, useRef, useState } from "react";
import { BsArrowLeft, BsArrowRight, BsArrowUpRight } from "react-icons/bs";
import { personalInfo } from "../../data/personal";
import { projects } from "../../data/projects";
import ProjectMockup from "../ui/ProjectMockup";
import Title from "../ui/Title";

// keep in sync with .slider in globals.css
const PINNED =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference), (max-width: 1023px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)";
/** How far a finger has to move to change the project. */
const SWIPE = 40;

// measured on the stage: a phone window changes height with its address bar
const scrollLength = (slider: HTMLElement) =>
  slider.offsetHeight - (slider.firstElementChild as HTMLElement).offsetHeight;

/**
 * One slider, two ways to drive it. The stage is pinned and the page scroll
 * (or a drag or swipe) moves it sideways; without room it is a native swipe row.
 */
export default function ProjectsSection() {
  const section = useRef<HTMLDivElement | null>(null);
  const track = useRef<HTMLUListElement | null>(null);
  const drag = useRef<{
    x: number;
    moved: boolean;
    from: { x: number; index: number };
  } | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const stage = section.current;
    const row = track.current;
    if (!stage || !row) return;

    const pinned = window.matchMedia(PINNED);
    const panels = Array.from(row.children) as HTMLElement[];
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = stage.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;

      if (pinned.matches) {
        const travel = row.scrollWidth - row.clientWidth;
        const progress = -box.top / scrollLength(stage);
        const x = Math.min(1, Math.max(0, progress)) * travel;
        row.style.transform = `translate3d(${-x}px, 0, 0)`;
      } else {
        row.style.transform = "";
      }

      const middle = window.innerWidth / 2;
      let nearest = 0;
      let nearestDistance = Infinity;

      // distance from the middle, in screens: drives the parallax in CSS
      panels.forEach((panel, index) => {
        const rect = panel.getBoundingClientRect();
        const offset = (rect.left + rect.width / 2 - middle) / middle;
        panel.style.setProperty("--c", offset.toFixed(3));
        if (Math.abs(offset) < nearestDistance) {
          nearestDistance = Math.abs(offset);
          nearest = index;
        }
      });

      setActive(nearest);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    row.addEventListener("scroll", schedule, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      row.removeEventListener("scroll", schedule);
    };
  }, []);

  const goTo = (index: number) => {
    const stage = section.current;
    const row = track.current;
    const panel = row?.children[index] as HTMLElement | undefined;
    if (!stage || !row || !panel) return;

    const travel = row.scrollWidth - row.clientWidth;
    const centred =
      panel.offsetLeft - (row.clientWidth - panel.offsetWidth) / 2;
    const x = Math.min(travel, Math.max(0, centred));

    if (window.matchMedia(PINNED).matches) {
      const { top } = stage.getBoundingClientRect();
      window.scrollTo({
        top: window.scrollY + top + (x / travel) * scrollLength(stage),
      });
    } else {
      row.scrollTo({ left: x, behavior: "smooth" });
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    if (!window.matchMedia(PINNED).matches) return;
    drag.current = {
      x: event.clientX,
      moved: false,
      from: { x: event.clientX, index: active },
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;

    if (event.buttons === 0) {
      drag.current = null;
      return;
    }

    const dx = event.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(dx) < 6) return;

    if (!drag.current.moved) {
      drag.current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    drag.current.x = event.clientX;
    const speed = event.pointerType === "mouse" ? 1.4 : 1;
    window.scrollBy({ top: -dx * speed, behavior: "instant" });
  };

  const onPointerUp = (event: PointerEvent) => {
    const ended = drag.current;
    drag.current = null;
    if (!ended?.moved || event.pointerType === "mouse") return;

    // a swipe ends on a project, never between two
    const distance = event.clientX - ended.from.x;
    const step = Math.abs(distance) < SWIPE ? 0 : distance < 0 ? 1 : -1;
    const last = projects.length - 1;
    goTo(Math.min(last, Math.max(0, ended.from.index + step)));
  };

  // a tabbed-to link may sit in a panel that is still off screen
  const onFocus = (event: FocusEvent, index: number) => {
    if (event.target.matches(":focus-visible")) goTo(index);
  };

  return (
    <section id="projects">
      <div ref={section} className="slider" style={{ "--n": projects.length }}>
        <div className="slider-stage">
          <div className="wrap grid gap-3 pb-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <Title className="text-head lg:col-span-7">
              Projects you can open
            </Title>
            <p
              data-reveal="up"
              className="slider-intro max-w-[56ch] text-sm text-muted lg:col-span-5"
            >
              Four live builds, from a full stack finance tracker with a NestJS
              backend to a drag-and-drop Kanban board.{" "}
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                More on GitHub
              </a>
            </p>
          </div>

          <ul
            ref={track}
            className="slider-track"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onDragStart={(event) => event.preventDefault()}
          >
            {projects.map((project, index) => (
              <li
                key={project.title}
                onFocus={(event) => onFocus(event, index)}
                className="slider-panel card"
              >
                <div className="slider-picture">
                  <ProjectMockup project={project} />
                </div>
                <div className="slider-text">
                  <h3 className="text-xl">{project.title}</h3>
                  <p className="slider-description mt-3 text-sm text-muted">
                    {project.description}
                  </p>
                  <p className="mb-6 mt-4 text-sm font-medium">
                    {project.tags.join(", ")}
                  </p>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    aria-label={`Open ${project.title}`}
                    className="btn btn-primary fill mt-auto"
                  >
                    Open live <BsArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ul>

          <div className="slider-controls wrap flex items-center justify-between gap-4 pt-6">
            <div className="hidden gap-7 lg:flex">
              {projects.map((project, index) => (
                <button
                  key={project.title}
                  type="button"
                  aria-current={active === index}
                  onClick={() => goTo(index)}
                  className={`min-h-[44px] text-sm transition-colors duration-300 hover:text-ink ${
                    active === index ? "font-medium text-ink" : "text-muted"
                  }`}
                >
                  {project.title}
                </button>
              ))}
            </div>
            <p className="text-sm font-medium lg:hidden">
              {projects[active].title}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous project"
                disabled={active === 0}
                onClick={() => goTo(active - 1)}
                className="slider-arrow fill"
              >
                <BsArrowLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next project"
                disabled={active === projects.length - 1}
                onClick={() => goTo(active + 1)}
                className="slider-arrow fill"
              >
                <BsArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
