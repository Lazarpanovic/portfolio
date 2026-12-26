import {
  AiFillGithub,
  AiFillLinkedin,
  AiOutlineCloudDownload,
  AiOutlineMail,
} from "react-icons/ai";
import { MdLocationPin } from "react-icons/md";
import { personalInfo } from "../../data/personal";
import { useContactForm } from "../../hooks/use-contact-form";
import ContactField from "../ui/ContactFiled";
import ContactTextarea from "../ui/ContactTextArea";
import Title from "../ui/Title";

const channels = [
  {
    href: `mailto:${personalInfo.email}`,
    label: personalInfo.email,
    icon: AiOutlineMail,
  },
  { href: personalInfo.linkedin, label: "LinkedIn", icon: AiFillLinkedin },
  { href: personalInfo.github, label: "GitHub", icon: AiFillGithub },
  {
    href: personalInfo.locationHref,
    label: personalInfo.location,
    icon: MdLocationPin,
  },
  {
    href: personalInfo.resume,
    label: "Download resume",
    icon: AiOutlineCloudDownload,
  },
];

export default function ContactSection() {
  const {
    values,
    errors,
    isSubmitting,
    submitStatus,
    submitMessage,
    handleChange,
    handleSubmit,
  } = useContactForm();

  const field = (name: keyof typeof values) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return (
    <section id="contact" className="wrap section">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Title>Tell me about your project</Title>
          <p data-reveal="up" className="mt-4 max-w-[46ch] text-muted">
            Whether you need a modern web application, a scalable backend, API
            development or help improving an existing product, feel free to
            reach out.
          </p>

          <ul className="mt-6">
            {channels.map(({ href, label, icon: Icon }, index) => (
              <li
                key={label}
                data-reveal="up"
                style={{ "--d": `${index * 60}ms` }}
              >
                <a
                  href={href}
                  {...(href.startsWith("mailto:")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                  className="group inline-flex min-h-[44px] items-center gap-3 text-sm"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-base transition-colors duration-300 group-hover:border-accent group-hover:text-accent">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="roll">
                    <span data-text={label}>{label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          data-reveal="up"
          className="rounded-panel border border-line bg-surface p-4 sm:p-6 lg:col-span-7"
        >
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <ContactField label="First name" {...field("firstName")} />
            <ContactField label="Last name" {...field("lastName")} />
            <ContactField label="Email" type="email" {...field("email")} />
            <ContactField label="Phone" type="tel" {...field("phone")} />
            <div className="sm:col-span-2">
              <ContactTextarea
                label="Tell me a bit about your project"
                {...field("message")}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[40ch] text-sm text-muted">
              Open to full-time roles, freelance projects, and backend or full
              stack development opportunities.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary fill disabled:opacity-60"
            >
              {isSubmitting ? "Sending…" : "Send message"}
            </button>
          </div>

          <div role="status">
            {submitStatus !== "idle" ? (
              <p
                className={`mt-5 font-medium ${
                  submitStatus === "error" ? "text-danger" : ""
                }`}
              >
                {submitMessage}
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
}
