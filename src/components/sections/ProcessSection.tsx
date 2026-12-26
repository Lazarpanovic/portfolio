import { useRef } from "react";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";
import Title from "../ui/Title";

const steps = [
  {
    title: "Talk",
    text: "I work with clients directly, often every working day, until the real problem is clear.",
  },
  {
    title: "Design",
    text: "Data model, API and architecture first, so the rules hold before the screens exist.",
  },
  {
    title: "Build",
    text: "Backend and frontend, integrations with other systems, and tests where mistakes are expensive.",
  },
  {
    title: "Ship",
    text: "Servers, pipelines and releases on Azure, DigitalOcean and Google Cloud.",
  },
  {
    title: "Look after",
    text: "Monitoring, data sync and production bugs stay my job after the release.",
  },
];

// the line fills with the scroll and lights each stop as it passes
const travel = (list: HTMLElement) => {
  const box = list.getBoundingClientRect();
  const progress = clamp01(
    (window.innerHeight * 0.85 - box.top) /
      (window.innerHeight * 0.4 + box.height * 0.5),
  );

  list.style.setProperty("--p", progress.toFixed(3));
  [...list.children].forEach((step, index) => {
    step.toggleAttribute("data-lit", progress >= index / steps.length + 0.02);
  });
};

export default function ProcessSection() {
  const ref = useRef<HTMLOListElement | null>(null);
  useScrollFrame(ref, travel);

  return (
    <section id="process" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <Title>From the first call to production</Title>

      <ol ref={ref} className="process mt-8 lg:mt-12">
        {steps.map(({ title, text }) => (
          <li key={title} data-lit="" className="process-step">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 max-w-[44ch] text-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
