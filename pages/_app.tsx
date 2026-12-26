import type { AppProps } from "next/app";
import { Inter } from "next/font/google";
import { useRouter } from "next/router";
import Footer from "../src/components/layout/Footer";
import Navbar from "../src/components/layout/Navbar";
import { usePageMotion } from "../src/hooks/use-page-motion";
import { ThemeProvider, useTheme } from "../src/hooks/use-theme";
import "../styles/globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

function SiteNav() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="site-nav">
      <Navbar isDark={isDark} onToggleTheme={toggleTheme} />
    </div>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  const { asPath } = useRouter();
  usePageMotion(asPath);

  return (
    <ThemeProvider>
      <div className={inter.className}>
        <a
          href="#main"
          className="btn btn-primary fixed left-4 top-3 z-[120] -translate-y-24 focus:translate-y-0"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="main">
          <Component {...pageProps} />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
