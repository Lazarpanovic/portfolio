import { useEffect } from "react";

/**
 * Page-wide motion that needs no component of its own:
 *  - [data-reveal] elements enter once, when they scroll into view
 *  - .fill elements know where the pointer entered, so colour pours from there
 *  - .card elements know where the pointer is, so a soft light follows it
 */
export function usePageMotion(path: string) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // also reveal what was jumped over, e.g. by an anchor link
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.setAttribute("data-in", "");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    document
      .querySelectorAll("[data-reveal]:not([data-in])")
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [path]);

  useEffect(() => {
    const place = (element: HTMLElement, event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      element.style.setProperty("--x", `${event.clientX - box.left}px`);
      element.style.setProperty("--y", `${event.clientY - box.top}px`);
    };

    const trackEntry = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const element = target?.closest?.<HTMLElement>(".fill");

      if (element && !element.contains(event.relatedTarget as Node | null)) {
        place(element, event);
      }
    };

    const trackLight = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const card = target?.closest?.<HTMLElement>(".card");
      if (card) place(card, event);
    };

    document.addEventListener("pointerover", trackEntry);
    document.addEventListener("pointerout", trackEntry);
    document.addEventListener("pointermove", trackLight, { passive: true });

    return () => {
      document.removeEventListener("pointerover", trackEntry);
      document.removeEventListener("pointerout", trackEntry);
      document.removeEventListener("pointermove", trackLight);
    };
  }, []);
}
