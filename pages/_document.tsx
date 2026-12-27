import { Head, Html, Main, NextScript } from "next/document";

// Runs before first paint: applies a saved dark theme (light is the default) and marks that scripts work,
// so nothing flashes and nothing stays hidden without JavaScript.
const bootScript = `(function(){var c=document.documentElement.classList;c.add("js");try{if(localStorage.getItem("theme")==="dark")c.add("dark")}catch(e){}})()`;

export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
