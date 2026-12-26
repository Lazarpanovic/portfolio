import { useEffect, useRef } from "react";

const HEAVY = 600;
const LIGHT = 200;

/**
 * A word set in a variable font: letters near the pointer lose weight and
 * spring back. On touch and on load a wave passes through instead.
 * Decorative; put the readable text next to it.
 */
export default function LiveWord({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const word = ref.current;

    if (
      !word ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const letters = Array.from(word.children) as HTMLElement[];
    const weights = letters.map(() => HEAVY);
    let centres: number[] = [];
    let pointer: { x: number; y: number } | null = null;
    let waveStart = 0;
    let frame = 0;
    let isInView = false;

    // measured with every letter at rest, so the letters cannot chase themselves
    const measure = () => {
      letters.forEach((letter) => letter.style.removeProperty("--w"));
      weights.fill(HEAVY);
      const left = word.getBoundingClientRect().left;
      centres = letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        return box.left - left + box.width / 2;
      });
    };

    const tick = (now: number) => {
      frame = 0;
      const box = word.getBoundingClientRect();
      const reach = Math.max(120, box.height * 0.95);
      const wave = waveStart
        ? ((now - waveStart) / 1100) * (letters.length + 4) - 2
        : Infinity;
      let isMoving = wave < letters.length + 2;

      letters.forEach((letter, index) => {
        let pull = 0;

        if (pointer) {
          const dx = pointer.x - (box.left + centres[index]);
          const dy = pointer.y - (box.top + box.height / 2);
          pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        }

        if (isMoving) {
          pull = Math.max(pull, 1 - Math.abs(wave - index) / 2);
        }

        const goal = HEAVY - (HEAVY - LIGHT) * Math.min(1, pull * 1.25);
        weights[index] += (goal - weights[index]) * 0.16;

        if (Math.abs(goal - weights[index]) > 1) isMoving = true;
        letter.style.setProperty("--w", weights[index].toFixed(0));
      });

      if (isMoving && isInView) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame && isInView) frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    };

    const onPointerLeave = () => {
      pointer = null;
      wake();
    };

    const startWave = () => {
      waveStart = performance.now();
      wake();
    };

    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      if (isInView) startWave();
    });

    measure();
    document.fonts?.ready.then(measure);
    observer.observe(word);
    word.addEventListener("pointerdown", startWave);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      word.removeEventListener("pointerdown", startWave);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      window.removeEventListener("resize", measure);
    };
  }, [text]);

  return (
    <span ref={ref} aria-hidden="true" className={`live-word ${className}`}>
      {Array.from(text).map((letter, index) => (
        <span key={index}>{letter}</span>
      ))}
    </span>
  );
}
