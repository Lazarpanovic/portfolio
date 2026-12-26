import { Highlight, PrismTheme } from "prism-react-renderer";
import { useRef, useState } from "react";
import { getResource, ResourceName, resourceNames } from "../../data/api";

const jsonTheme: PrismTheme = {
  plain: { color: "var(--ink)", backgroundColor: "transparent" },
  styles: [
    { types: ["property"], style: { color: "var(--accent)" } },
    { types: ["string"], style: { color: "var(--ink)" } },
    { types: ["punctuation", "operator"], style: { color: "var(--muted)" } },
  ],
};

type Reply = {
  resource: ResourceName;
  body: string;
  status?: string;
  time?: number;
};

const format = (value: unknown) => JSON.stringify(value, null, 2);

async function request(resource: ResourceName): Promise<Reply> {
  const start = performance.now();

  try {
    const response = await fetch(`/api/me/${resource}`);
    const data = await response.json();
    return {
      resource,
      body: format(data),
      status: response.ok ? `${response.status} OK` : `${response.status}`,
      time: Math.round(performance.now() - start),
    };
  } catch {
    return {
      resource,
      body: format({ error: "The request did not get through. Try again." }),
      status: "No answer",
    };
  }
}

/** Sends real requests to /api/me and shows the real answer and timing. */
export default function ApiConsole() {
  const [reply, setReply] = useState<Reply>({
    resource: "profile",
    body: format(getResource("profile")),
  });
  const [pending, setPending] = useState<ResourceName | null>(null);
  const [count, setCount] = useState(0);
  const latest = useRef(0);

  const send = async (resource: ResourceName) => {
    const id = ++latest.current;
    setPending(resource);
    const next = await request(resource);

    // a slower, older answer must not replace a newer one
    if (id !== latest.current) return;
    setReply(next);
    setPending(null);
    setCount((value) => value + 1);
  };

  return (
    <div
      data-reveal="up"
      className="overflow-hidden rounded-panel border border-line bg-surface"
    >
      <div className="p-5 pb-0 sm:p-6 sm:pb-0">
        <h3 className="font-semibold">Ask my API about me</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {resourceNames.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={reply.resource === name}
              data-on={(pending ?? reply.resource) === name}
              onClick={() => send(name)}
              className="fill min-h-[36px] rounded-full bg-well px-4 text-sm transition-transform active:scale-95"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-line bg-well px-5 py-2.5 text-[13px] sm:px-6">
        <code>GET /api/me/{pending ?? reply.resource}</code>
        <p aria-live="polite" className="tabular-nums text-muted">
          {pending
            ? "Sending…"
            : reply.status
              ? `${reply.status}${reply.time === undefined ? "" : ` in ${reply.time} ms`}`
              : "Pick one to send a request"}
        </p>
      </div>

      <Highlight theme={jsonTheme} code={reply.body} language="json">
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre
            key={count}
            tabIndex={0}
            aria-label={`Response for ${reply.resource}`}
            className={`h-[290px] overflow-auto px-5 py-5 text-[13px] leading-6 transition-opacity sm:px-6 ${
              pending ? "opacity-50" : ""
            }`}
          >
            {tokens.map((line, index) => (
              <div
                key={index}
                {...getLineProps({ line })}
                className="json-line"
                style={{ "--l": index }}
              >
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
