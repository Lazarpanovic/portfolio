import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

type ThemeContextValue = {
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  toggleTheme: () => {},
});

const POUR_MS = 1100;
const FRAMES = 32;
const POINTS = 220;

/**
 * Outlines of a puddle growing from (x, y) until it covers the window. A few
 * slow waves run around the edge, so it is never a circle and never the same.
 */
function puddle(x: number, y: number) {
  const reach = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const waves = [
    { count: 2, size: 0.1, drift: 1.1 },
    { count: 3, size: 0.09, drift: -1.6 },
    { count: 5, size: 0.055, drift: 2.2 },
    { count: 9, size: 0.02, drift: -3 },
  ].map((wave) => ({ ...wave, phase: Math.random() * Math.PI * 2 }));
  // the deepest dent still has to clear the farthest corner
  const full = reach / (1 - waves.reduce((sum, { size }) => sum + size, 0));

  return Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const time = frame / FRAMES;
    const eased = time < 0.5 ? 2 * time ** 2 : 1 - (2 - 2 * time) ** 2 / 2;

    const points = Array.from({ length: POINTS }, (_, index) => {
      const angle = (index / POINTS) * Math.PI * 2;
      const wobble = waves.reduce(
        (sum, { count, size, drift, phase }) =>
          sum + size * Math.sin(count * angle + phase + drift * time * 2),
        1,
      );
      const radius = full * eased * wobble;
      return `${(x + Math.cos(angle) * radius).toFixed(1)}px ${(y + Math.sin(angle) * radius).toFixed(1)}px`;
    });

    return `polygon(${points.join(",")})`;
  });
}

/** Pours the new theme itself over the old one, starting at `origin`. */
async function pour(origin: HTMLElement, swap: () => void) {
  const box = origin.getBoundingClientRect();
  const outlines = puddle(box.left + box.width / 2, box.top + box.height / 2);
  const root = document.documentElement;

  // colours must already be final under the edge, not fading in behind it
  root.classList.add("theme-pour");

  try {
    const transition = document.startViewTransition(() => flushSync(swap));
    await transition.ready;
    root.animate(
      { clipPath: outlines },
      {
        duration: POUR_MS,
        fill: "both",
        pseudoElement: "::view-transition-new(root)",
      },
    );
    await transition.finished;
  } finally {
    root.classList.remove("theme-pour");
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const isBusy = useRef(false);

  // the boot script in _document has already put the right class on <html>
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = useCallback(() => {
    if (isBusy.current) return;

    // the new theme pours out of the button in the navigation
    const origin = document.querySelector<HTMLElement>(
      '[aria-label="Toggle theme"]',
    );

    const nextIsDark = !document.documentElement.classList.contains("dark");
    const next = nextIsDark ? "dark" : "light";

    const swap = () => {
      document.documentElement.classList.toggle("dark", nextIsDark);
      setIsDark(nextIsDark);
      try {
        window.localStorage.setItem("theme", next);
      } catch {
        // storage can be blocked; the theme still changes for this visit
      }
    };

    const isCalm = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!origin || isCalm || !("startViewTransition" in document)) {
      swap();
      return;
    }

    isBusy.current = true;
    pour(origin, swap)
      .catch(() => {})
      .finally(() => {
        isBusy.current = false;
      });
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
