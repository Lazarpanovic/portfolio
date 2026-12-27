import { ReactNode, useRef } from "react";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";

// each panel shrinks a little while the next one slides over it
export const pileUp = (list: HTMLElement) => {
  const panels = (Array.from(list.children) as HTMLElement[]).filter(
    (panel) => panel.offsetHeight > 0,
  );
  const tops = panels.map((panel) => panel.getBoundingClientRect().top);

  panels.forEach((panel, index) => {
    const next = tops[index + 1];
    const covered =
      next === undefined
        ? 0
        : clamp01(1 - (next - tops[index]) / panel.offsetHeight);
    const inner = panel.firstElementChild as HTMLElement | null;
    if (inner) inner.style.transform = `scale(${1 - covered * 0.05})`;
  });
};

/** Cards that stick under the navigation and pile up while scrolling. */
export default function StackPanels({ children }: { children: ReactNode[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useScrollFrame(ref, pileUp);

  return (
    <div ref={ref} className="space-y-4">
      {children.map((child, index) => (
        <div
          key={index}
          className="pin:sticky"
          style={{ top: `calc(var(--nav) + ${index * 14}px)` }}
        >
          <div className="card origin-top p-6 sm:p-8 lg:p-10">{child}</div>
        </div>
      ))}
    </div>
  );
}
