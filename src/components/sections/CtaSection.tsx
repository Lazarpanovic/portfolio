import Link from "next/link";
import { useRef } from "react";
import { AiOutlineArrowRight, AiOutlineCloudDownload } from "react-icons/ai";
import { personalInfo } from "../../data/personal";
import { clamp01, useScrollFrame } from "../../hooks/use-scroll-frame";
import SignalField from "../ui/SignalField";
import Title from "../ui/Title";

// the panel settles into place while it scrolls in
const update = (panel: HTMLElement) => {
  const box = panel.parentElement!.getBoundingClientRect();
  const progress = (window.innerHeight - box.top) / (window.innerHeight * 0.6);
  panel.style.setProperty("--p", clamp01(progress).toFixed(3));
};

export default function CtaSection() {
  const ref = useRef<HTMLDivElement | null>(null);
  useScrollFrame(ref, update);

  return (
    <section className="wrap last:pb-[clamp(4rem,7vw,7rem)]">
      <div
        ref={ref}
        className="cta relative isolate overflow-hidden rounded-panel border border-line bg-surface px-6 py-16 text-center sm:py-24"
      >
        <SignalField target=".cta-button" />
        <Title className="text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)] leading-[1.15]">
          Let’s build something great
        </Title>
        <p data-reveal="up" className="mx-auto mt-4 max-w-[54ch] text-muted">
          I’m available for full-time roles, freelance work and product-focused
          collaborations where strong backend architecture and clean front-end
          delivery both matter.
        </p>
        <div
          data-reveal="up"
          className="mt-8 flex flex-wrap justify-center gap-3"
          style={{ "--d": "100ms" }}
        >
          <Link href="/#contact" className="cta-button btn btn-primary fill">
            Get in touch <AiOutlineArrowRight aria-hidden="true" />
          </Link>
          <a
            href={personalInfo.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-quiet fill"
          >
            Download resume <AiOutlineCloudDownload aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
