import { useEffect, useRef } from "react";

type AvatarProps = { className?: string };

/** The portrait from laki.png redrawn as SVG, so it can look at the pointer. */
export default function Avatar({ className = "" }: AvatarProps) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = ref.current;

    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const head = svg.querySelector<SVGGElement>(".avatar-head");
    const pupils = svg.querySelector<SVGGElement>(".avatar-pupils");
    let frame = 0;

    const look = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = svg.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;

        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height * 0.27);
        const x = Math.max(-1, Math.min(1, dx / 420));
        const y = Math.max(-1, Math.min(1, dy / 320));

        if (pupils) {
          pupils.style.transform = `translate(${x * 12}px, ${y * 4}px)`;
        }
        if (head) {
          head.style.transform = `translate(${x * 7}px, ${y * 5}px) rotate(${x * 3}deg)`;
        }
      });
    };

    // on a touch screen it looks at the tap
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
    };
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="92 6 372 562"
      className={className}
      role="img"
      aria-label="Illustration of Lazar with glasses, behind a laptop"
    >
      <g className="avatar-body">
        <path fill="#fcc3b0" d="M235 225h86v45l-43 45-43-45Z" />
        <path
          fill="#c7ebea"
          d="M105 425v-55c3-70 45-82 95-95l35-10 43 44 43-44 35 10c55 14 95 40 95 100v50Z"
        />
        <path
          fill="#dff5f5"
          d="M105 425v-55c3-66 45-82 107-96-55 24-81 46-81 96v55Z"
        />
        <path fill="#ffd3c5" d="M105 421h56v132h-11c-30-3-45-20-45-48Z" />
        <path fill="#fcc7b6" d="M451 421h-56v132h11c30-3 45-20 45-48Z" />
        <path
          fill="#f2fefe"
          d="m235 264 43 45-35 34-43-43ZM321 264l-43 45 35 34 42-43Z"
        />
        <g className="avatar-head" style={{ transformOrigin: "278px 250px" }}>
          <circle cx="196" cy="167" r="28" fill="#fcc3b0" />
          <circle cx="360" cy="167" r="28" fill="#fcc3b0" />
          <path fill="#ffd3c5" d="M205 90h146v93a73 73 0 0 1-146 0Z" />
          <path
            fill="#1b2c66"
            d="M300 49c44-3 64 20 64 50 0 16-4 28-10 37-6-24-18-40-37-46Z"
          />
          <path
            fill="#2c4192"
            d="M186 31h97c23 1 34 18 34 40v21h-74l-37 41C187 100 180 66 186 31Z"
          />
          <g fill="#2c4192">
            <rect x="197" y="128" width="70" height="49" rx="15" />
            <rect x="288" y="128" width="70" height="49" rx="15" />
            <path d="M262 147h30v9h-30z" />
          </g>
          <g fill="#dff5f5">
            <rect x="210" y="140" width="45" height="25" rx="4" />
            <rect x="301" y="140" width="45" height="25" rx="4" />
          </g>
          <g className="avatar-pupils">
            <g className="avatar-eyes" fill="#14204f">
              <circle cx="232" cy="152" r="7.5" />
              <circle cx="323" cy="152" r="7.5" />
            </g>
          </g>
        </g>
      </g>
      <path
        fill="#3070e2"
        d="M150 369h256c7 0 11 5 10 12l-17 153v26c0 5-3 8-8 8H164c-5 0-8-3-8-8v-26l-17-153c-1-7 4-12 11-12Z"
      />
      <path
        fill="#2b59c5"
        d="M398 369h8c7 0 11 5 10 12l-17 153H157l-4-35h170c42 0 65-25 68-62Z"
      />
      <g
        fill="none"
        className="avatar-code"
        strokeWidth="14"
        strokeLinejoin="round"
      >
        <path d="m247 411-31 41 31 41" />
        <path d="m308 411 31 41-31 41" />
        <path d="m292 398-29 108" />
      </g>
    </svg>
  );
}
