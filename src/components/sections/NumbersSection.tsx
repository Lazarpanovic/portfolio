import { siteCommits, stats } from "../../data/stats";
import Odometer from "../ui/Odometer";
import Title from "../ui/Title";

export default function NumbersSection() {
  return (
    <section id="numbers" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <Title>The work so far, counted</Title>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-12 lg:gap-4">
        <div data-reveal="up" className="lg:col-span-3">
          <div className="card flex h-full flex-col justify-between gap-6 p-5 sm:gap-10 sm:p-6">
            <Odometer value={stats.years} className="text-[2.75rem]" />
            <p className="text-sm text-muted">
              <strong className="block font-semibold text-ink">
                years building for the web
              </strong>
              Freelance first, on product teams since 2022.
            </p>
          </div>
        </div>

        <div
          data-reveal="up"
          className="lg:col-span-3"
          style={{ "--d": "90ms" }}
        >
          <div className="card flex h-full flex-col justify-between gap-6 p-5 sm:gap-10 sm:p-6">
            <Odometer value={stats.projects} className="text-[2.75rem]" />
            <p className="text-sm text-muted">
              <strong className="block font-semibold text-ink">
                projects, at work and on my own
              </strong>
              Some made it, some didn’t. It wasn’t the code.
            </p>
          </div>
        </div>

        <div
          data-reveal="up"
          className="col-span-2 lg:col-span-6"
          style={{ "--d": "180ms" }}
        >
          <div className="card grid h-full gap-8 p-6 sm:grid-cols-2">
            <div className="flex flex-col justify-between gap-10">
              <Odometer value={stats.commits} className="text-[2.75rem]" />
              <p className="text-sm text-muted">
                <strong className="block font-semibold text-ink">
                  commits since 2022
                </strong>
                A few even have a good message.
              </p>
            </div>

            <ul
              aria-label="Some commits of this site"
              data-reveal="log"
              className="commit-log self-center"
            >
              {siteCommits.map(({ hash, message }, index) => (
                <li key={hash} style={{ "--i": index }}>
                  <span className="block text-sm font-medium">{message}</span>
                  <span className="block font-mono text-xs text-muted">
                    {hash}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
