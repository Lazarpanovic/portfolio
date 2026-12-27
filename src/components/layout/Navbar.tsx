import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import { personalInfo } from "../../data/personal";
import ThemeIcon from "../ui/ThemeIcon";

type NavbarProps = {
  isDark: boolean;
  onToggleTheme: () => void;
};

const mobileLinks = [
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/blogs", label: "Blogs" },
  { href: "/#contact", label: "Contact" },
];

const contactLinks = [
  { href: `mailto:${personalInfo.email}`, label: "Email" },
  { href: personalInfo.linkedin, label: "LinkedIn" },
  { href: personalInfo.github, label: "GitHub" },
  { href: personalInfo.resume, label: "Resume" },
];

export default function Navbar({ isDark, onToggleTheme }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsExpanded(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };

    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (!mobile) {
        setIsExpanded(false);
        setIsMenuOpen(false);
      }
    };

    handleScroll();
    handleResize();

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // the page behind the open menu can't be scrolled or reached with Tab
  useEffect(() => {
    if (!isMenuOpen) return;

    const page = document.querySelectorAll("main, footer");
    const close = () => {
      setIsMenuOpen(false);
      setIsExpanded(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.documentElement.style.overflow = "hidden";
    page.forEach((element) => element.setAttribute("inert", ""));
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("popstate", close);

    return () => {
      document.documentElement.style.overflow = "";
      page.forEach((element) => element.removeAttribute("inert"));
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("popstate", close);
    };
  }, [isMenuOpen]);

  const shouldExpand = !isScrolled || isExpanded || isMenuOpen;

  const toggleMobileExpand = () => {
    if (!isMobile || !isScrolled) return;
    setIsExpanded((prev) => !prev);
    if (isMenuOpen) setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsExpanded(true);
    setIsMenuOpen((prev) => !prev);
  };

  return (
    <div className="fixed inset-x-0 top-4 z-[100] px-4 sm:px-6 lg:px-8">
      {/* the menu covers the whole screen, under the bar with its close button */}
      <div
        id="mobile-menu"
        data-open={isMenuOpen}
        inert={!isMenuOpen}
        className="mobile-menu md:hidden"
      >
        <ul className="my-auto">
          {mobileLinks.map((link, index) => (
            <li key={link.label} style={{ "--i": index }}>
              <Link
                href={link.href}
                onClick={closeMenu}
                className="block py-2.5 text-3xl font-semibold tracking-tight text-ink active:text-accent"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-6">
          {contactLinks.map(({ href, label }, index) => (
            <li key={label} style={{ "--i": mobileLinks.length + index }}>
              <a
                href={href}
                {...(href.startsWith("mailto:")
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="block py-3 text-sm font-medium text-muted"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`mx-auto transition-all duration-300 ease-out ${
          shouldExpand ? "max-w-7xl" : isMobile ? "max-w-[220px]" : "max-w-3xl"
        }`}
        onMouseEnter={() => {
          if (!isMobile) setIsExpanded(true);
        }}
        onMouseLeave={() => {
          if (!isMobile) setIsExpanded(false);
        }}
      >
        <div className="relative">
          <nav
            onClick={toggleMobileExpand}
            className={`flex items-center rounded-full border shadow-sm backdrop-blur-xl transition-all duration-300 ${
              isScrolled
                ? "border-zinc-200/70 bg-white/65 px-4 py-2.5 shadow-lg dark:border-white/10 dark:bg-zinc-950/55"
                : "border-zinc-200 bg-white/85 px-4 py-3 dark:border-white/10 dark:bg-white/5"
            } ${shouldExpand ? "justify-between" : "justify-center md:justify-between"}`}
          >
            <Link
              href="/"
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
              }}
              className={`shrink-0 text-lg font-semibold tracking-tight text-cyan-600 transition-all duration-300 dark:text-cyan-300 ${
                !shouldExpand && isMobile ? "text-center" : ""
              }`}
            >
              {personalInfo.brandName}
            </Link>

            <div
              className={`hidden items-center overflow-hidden transition-all duration-300 md:flex ${
                shouldExpand
                  ? "mx-8 max-w-xl gap-6 opacity-100"
                  : "pointer-events-none mx-0 max-w-0 gap-0 opacity-0"
              }`}
            >
              <Link href="/#about" className="nav-link">
                About
              </Link>
              <Link href="/#skills" className="nav-link">
                Skills
              </Link>
              <Link href="/#projects" className="nav-link">
                Projects
              </Link>
              <Link href="/blogs" className="nav-link">
                Blogs
              </Link>
              <Link href="/#contact" className="nav-link">
                Contact
              </Link>
            </div>

            <div
              className={`-m-2 flex items-center gap-2 overflow-hidden p-2 transition-all duration-300 ${
                shouldExpand
                  ? "max-w-[156px] opacity-100"
                  : "pointer-events-none max-w-0 opacity-0 md:pointer-events-auto md:max-w-[156px] md:opacity-100"
              }`}
            >
              <button
                aria-label="Toggle theme"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTheme();
                }}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border text-xl transition hover:-translate-y-0.5 hover:shadow-md ${
                  isScrolled
                    ? "border-zinc-200/70 bg-white/70 text-zinc-700 dark:border-white/10 dark:bg-white/10 dark:text-yellow-300"
                    : "border-zinc-200 bg-white text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-yellow-300"
                }`}
              >
                <ThemeIcon />
              </button>

              <button
                aria-label="Toggle menu"
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu();
                }}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border text-xl transition hover:-translate-y-0.5 hover:shadow-md md:hidden ${
                  isScrolled
                    ? "border-zinc-200/70 bg-white/70 text-zinc-700 dark:border-white/10 dark:bg-white/10 dark:text-white"
                    : "border-zinc-200 bg-white text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-white"
                }`}
              >
                {isMenuOpen ? <HiOutlineX /> : <HiOutlineMenu />}
              </button>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
