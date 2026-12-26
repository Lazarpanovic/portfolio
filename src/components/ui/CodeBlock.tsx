import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
import { HiCheck, HiOutlineClipboard } from "react-icons/hi2";
import { useTheme } from "../../hooks/use-theme";

type CodeBlockProps = {
  code: string;
  label?: string;
  language?: string;
};

export function HighlightedCode({
  code,
  language = "tsx",
}: Pick<CodeBlockProps, "code" | "language">) {
  const { isDark } = useTheme();
  const activeTheme = isDark ? themes.nightOwl : themes.github;

  return (
    <Highlight
      theme={activeTheme}
      code={code.trim()}
      language={language as never}
    >
      {({ className, style, tokens, getLineProps, getTokenProps }) => (
        <pre
          className={`${className} min-w-full px-4 py-4 text-[12px] leading-5 sm:px-5 sm:py-5 sm:text-sm sm:leading-7`}
          style={{
            ...style,
            margin: 0,
            background: "transparent",
          }}
        >
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line, style: { "--i": i } })}>
              {line.map((token, key) => (
                <span key={key} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}

export default function CodeBlock({
  code,
  label,
  language = "tsx",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <div className="max-w-full overflow-hidden rounded-panel border border-line bg-surface">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-well py-1.5 pl-5 pr-2">
        <span className="min-w-0 truncate text-[13px] font-medium">
          {label ?? language}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          className="fill inline-flex min-h-[34px] flex-none items-center gap-1.5 rounded-full bg-bg px-4 text-[13px] font-medium transition-transform active:scale-95"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <HiCheck className="text-sm" />
              Copied
            </>
          ) : (
            <>
              <HiOutlineClipboard className="text-sm" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto text-sm">
        <HighlightedCode code={code} language={language} />
      </div>
    </div>
  );
}
