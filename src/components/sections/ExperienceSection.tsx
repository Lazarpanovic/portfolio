import { experienceItems } from "../../data/experience";
import StackPanels from "../ui/StackPanels";
import Title from "../ui/Title";

export default function ExperienceSection() {
  return (
    <section id="experience" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <div className="mb-8 grid gap-4 lg:mb-12 lg:grid-cols-12 lg:items-end lg:gap-10">
        <Title className="text-head lg:col-span-7">Where I’ve worked</Title>
        <p data-reveal="up" className="max-w-[56ch] text-muted lg:col-span-5">
          Billing, travel, asset tracking, quoting and education: products where
          the data has to be right. Outside of work I mentor a junior developer.
        </p>
      </div>

      <StackPanels>
        {experienceItems.map((item) => (
          <article
            key={item.period}
            className="grid gap-5 lg:grid-cols-12 lg:gap-10"
          >
            <div className="lg:col-span-4">
              <h3 className="text-xl">{item.title}</h3>
              <p className="mt-2 text-sm text-accent">{item.period}</p>
              <p className="text-sm text-muted">{item.subtitle}</p>
            </div>
            <div className="lg:col-span-8">
              <p className="max-w-[68ch] text-muted">{item.description}</p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
                {item.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </StackPanels>
    </section>
  );
}
