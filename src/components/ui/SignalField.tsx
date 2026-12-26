import { useEffect, useRef } from "react";

const STEP = 28;
const TRAIL = 16;
const REACH = 150;

type Pulse = { path: number[]; head: number };

/**
 * A quiet field of dots behind a section. Every now and then a request enters
 * at the edge and travels to `target`, which gets data-hit when it arrives.
 * Dots near the pointer light up. Put it in a positioned, isolated section.
 */
export default function SignalField({ target }: { target: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !context) return;

    const isCalm = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let columns = 0;
    let rows = 0;
    let ink = "";
    let accent = "";
    let pulses: Pulse[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previous = 0;
    let nextPulse = 0;
    let hitTimer = 0;

    const readColours = () => {
      const style = getComputedStyle(document.documentElement);
      ink = style.getPropertyValue("--ink").trim();
      accent = style.getPropertyValue("--accent").trim();
    };

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Math.ceil(canvas.clientWidth / STEP);
      rows = Math.ceil(canvas.clientHeight / STEP);
      pulses = [];
      if (isCalm) draw();
    };

    // edge -> across -> up or down -> across, always along the grid and clear of the text
    const createPulse = () => {
      const goal = section.querySelector(target)?.getBoundingClientRect();
      if (!goal) return;

      const box = canvas.getBoundingClientRect();
      const endX = Math.round((goal.left + goal.width / 2 - box.left) / STEP);
      const endY = Math.round((goal.top + goal.height * 0.75 - box.top) / STEP);
      const fromLeft = Math.random() < 0.6;
      let x = fromLeft ? 0 : columns;
      let y = Math.floor(rows * (Math.random() < 0.5 ? 0.2 : 0.8));
      const turn = Math.round(x + (endX - x) * (0.75 + Math.random() * 0.2));
      const path = [y * (columns + 1) + x];

      const go = (toX: number, toY: number) => {
        while (x !== toX || y !== toY) {
          x += Math.sign(toX - x);
          y += Math.sign(toY - y);
          path.push(y * (columns + 1) + x);
        }
      };

      go(turn, y);
      go(turn, endY);
      go(endX, endY);
      pulses.push({ path, head: 0 });
    };

    const arrive = () => {
      const element = section.querySelector<HTMLElement>(target);
      element?.setAttribute("data-hit", "");
      window.clearTimeout(hitTimer);
      hitTimer = window.setTimeout(
        () => element?.removeAttribute("data-hit"),
        260,
      );
    };

    const draw = () => {
      const lit = new Map<number, number>();

      for (const { path, head } of pulses) {
        const first = Math.max(0, Math.ceil(head - TRAIL));
        for (let i = first; i <= head && i < path.length; i++) {
          const light = 1 - (head - i) / TRAIL;
          lit.set(path[i], Math.max(lit.get(path[i]) ?? 0, light));
        }
      }

      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
          const x = column * STEP;
          const y = row * STEP;
          let light = lit.get(row * (columns + 1) + column) ?? 0;

          if (pointer) {
            const near = 1 - Math.hypot(pointer.x - x, pointer.y - y) / REACH;
            light = Math.max(light, near * 0.7);
          }

          const size = 1.5 + light * 1.5;
          context.globalAlpha = light > 0 ? 0.14 + light * 0.76 : 0.14;
          context.fillStyle = light > 0 ? accent : ink;
          context.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    };

    const tick = (now: number) => {
      const elapsed = Math.min(50, now - previous);
      previous = now;

      if (now > nextPulse && pulses.length < 4) {
        createPulse();
        nextPulse = now + 900 + Math.random() * 1400;
      }

      pulses = pulses.filter((pulse) => {
        const end = pulse.path.length;
        const wasOnTheWay = pulse.head < end;
        pulse.head += elapsed * 0.022;
        if (wasOnTheWay && pulse.head >= end) arrive();
        return pulse.head < end + TRAIL;
      });

      draw();
      frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    // only runs while it can be seen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !isCalm) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });

    const theme = new MutationObserver(() => {
      readColours();
      if (isCalm) draw();
    });

    const size = new ResizeObserver(resize);

    readColours();
    resize();
    visibility.observe(canvas);
    size.observe(canvas);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    if (!isCalm) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hitTimer);
      visibility.disconnect();
      size.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [target]);

  return <canvas ref={ref} aria-hidden="true" className="signal" />;
}
