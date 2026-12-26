import { commitsByYear, stats } from "../../data/stats";
import Odometer from "../ui/Odometer";
import Title from "../ui/Title";

const busiest = Math.max(...commitsByYear.map(({ commits }) => commits));

const chartLabel = `Commits by year: ${commitsByYear
  .map(({ year, commits }) => `${commits} in ${year}`)
  .join(", ")}`;

export default function NumbersSection() {
  return (
    <section id="numbers" className="wrap pb-[clamp(4rem,7vw,7rem)]">
      <Title>The work so far, counted</Title>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-4">
        <div data-reveal="up" className="lg:col-span-3">
          <div className="card flex h-full flex-col justify-between gap-10 p-6">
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
          <div className="card flex h-full flex-col justify-between gap-10 p-6">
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
          className="sm:col-span-2 lg:col-span-6"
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

            <div
              role="img"
              aria-label={chartLabel}
              data-reveal="bars"
              className="flex h-44 items-end gap-2"
            >
              {commitsByYear.map(({ year, commits }, index) => (
                <div
                  key={year}
                  className="group flex h-full flex-1 flex-col justify-end gap-1.5 text-center text-xs tabular-nums text-muted"
                >
                  <span className="transition-colors group-hover:text-ink">
                    {commits}
                  </span>
                  <span
                    className="bar"
                    style={{
                      "--i": index,
                      height: `${(commits / busiest) * 68}%`,
                    }}
                  />
                  <span>{year}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
