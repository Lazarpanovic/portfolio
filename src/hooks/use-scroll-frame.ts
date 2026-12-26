import { RefObject, useEffect } from "react";

/**
 * Calls `update` at most once per frame while the page scrolls or resizes.
 * `update` must be stable (declared outside the component or memoised).
 * Does nothing when the visitor asked for reduced motion.
 */
export function useScrollFrame<T extends HTMLElement>(
  ref: RefObject<T | null>,
  update: (element: T) => void,
) {
  useEffect(() => {
    const element = ref.current;

    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frame = 0;

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update(element);
      });
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, update]);
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
