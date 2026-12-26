import Image, { StaticImageData } from "next/image";
import { Project } from "../../types/portfolio";

type Source = StaticImageData | string;

function Themed({
  light,
  dark,
  alt,
  className,
  sizes,
}: {
  light: Source;
  dark?: Source;
  alt: string;
  className: string;
  sizes: string;
}) {
  const shared = {
    width: 1920,
    height: 1440,
    sizes,
    draggable: false,
  };

  return (
    <>
      <Image
        {...shared}
        src={light}
        alt={alt}
        className={`${className} ${dark ? "dark:hidden" : ""}`}
      />
      {dark ? (
        <Image
          {...shared}
          src={dark}
          alt={alt}
          className={`${className} hidden dark:block`}
        />
      ) : null}
    </>
  );
}

/** Laptop and phone; both files carry wide empty margins, cropped away here. */
export default function ProjectMockup({ project }: { project: Project }) {
  return (
    <div className="mockup">
      <div className="mockup-laptop">
        <Themed
          light={project.desktopImage}
          dark={project.darkDesktopImage}
          alt={`${project.title} on a laptop`}
          sizes="(min-width: 1024px) 560px, 84vw"
          className="mockup-laptop-image"
        />
      </div>
      <div className="mockup-phone">
        <Themed
          light={project.mobileImage}
          dark={project.darkMobileImage}
          alt={`${project.title} on a phone`}
          sizes="(min-width: 1024px) 400px, 60vw"
          className="mockup-phone-image"
        />
      </div>
    </div>
  );
}
