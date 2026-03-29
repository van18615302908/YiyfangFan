import { readFileSync } from "fs";
import { join } from "path";
import { PaperCarousel } from "./components/PaperCarousel";

type Paper = { title: string; note: string; date: string };
type Musing = { date: string; text: string };
type WorkLog = { date: string; title: string; content: string };

type Content = {
  hero: { name: string; description: string; avatarUrl: string };
  education: { period: string; name: string }[];
  recentPapers: Paper[];
  projects: { title: string; description: string }[];
  contact: { email: string };
  musings: Musing[];
  workLogs: WorkLog[];
};

function getContent(): Content {
  const path = join(process.cwd(), "data", "content.json");
  return JSON.parse(readFileSync(path, "utf-8"));
}

// Build a 12-week heatmap grid (Mon–Sun columns) from paper dates
function buildHeatmap(papers: Paper[]): number[][] {
  // Count papers per date
  const countByDate: Record<string, number> = {};
  for (const p of papers) {
    if (p.date) countByDate[p.date] = (countByDate[p.date] ?? 0) + 1;
  }

  // Anchor: today's Monday (week start)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayOfWeek = (today.getDay() + 6) % 7; // Mon=0 … Sun=6
  const thisMonday = new Date(today);
  thisMonday.setDate(today.getDate() - dayOfWeek);

  // Build 12 weeks, each with 7 days (Mon→Sun)
  const WEEKS = 12;
  const heatmap: number[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const week: number[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(thisMonday);
      date.setDate(thisMonday.getDate() - (WEEKS - 1 - w) * 7 + d);
      const key = date.toISOString().slice(0, 10);
      week.push(countByDate[key] ?? 0);
    }
    heatmap.push(week);
  }
  return heatmap;
}

function getHeatmapColor(value: number) {
  if (value >= 3) return "bg-gray-300";
  if (value >= 2) return "bg-gray-200";
  if (value >= 1) return "bg-gray-100";
  return "bg-white";
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-[0.2em] text-gray-500">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h2>
    </div>
  );
}

export default function Page() {
  const content = getContent();
  const { hero, education, recentPapers, projects, contact, musings, workLogs } = content;

  const heatmapData = buildHeatmap(recentPapers);
  const totalPapersRead = recentPapers.length;
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const readInLast7Days = recentPapers.filter((p) => p.date >= weekAgo && p.date <= today).length;

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="space-y-8">

          {/* Hero */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-start">
              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.2em] text-gray-500">Portfolio</p>
                <h1 className="text-4xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
                  {hero.name}
                </h1>
                <p className="max-w-xl text-base leading-7 text-gray-600">{hero.description}</p>
              </div>
              <div className="w-full max-w-sm">
                <img
                  src={hero.avatarUrl}
                  alt="Portrait"
                  className="aspect-[4/5] w-full rounded-2xl border border-gray-200 object-cover"
                />
              </div>
            </div>
          </section>

          {/* Education */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Experience" title="Education & Work" />
            <div className="mt-8 space-y-6">
              {education.map((item) => (
                <div key={item.name} className="border-l border-gray-200 pl-5">
                  <p className="text-sm text-gray-500">{item.period}</p>
                  <h3 className="mt-1 text-lg font-medium text-gray-900">{item.name}</h3>
                </div>
              ))}
            </div>
          </section>

          {/* Heatmap — auto-computed from paper dates */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Paper Tracker" title="Reading Overview" />
            <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
              <div className="space-y-4">
                <div className="rounded-2xl border border-gray-200 p-5">
                  <p className="text-sm text-gray-500">Total Papers Read</p>
                  <p className="mt-3 text-4xl font-semibold text-gray-900">{totalPapersRead}</p>
                </div>
                <div className="rounded-2xl border border-gray-200 p-5">
                  <p className="text-sm text-gray-500">Read in Last 7 Days</p>
                  <p className="mt-3 text-4xl font-semibold text-gray-900">{readInLast7Days}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-gray-200 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Paper Reading Heatmap</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Less</span>
                    <span className="h-3 w-3 rounded-[4px] border border-gray-200 bg-white" />
                    <span className="h-3 w-3 rounded-[4px] border border-gray-200 bg-gray-100" />
                    <span className="h-3 w-3 rounded-[4px] border border-gray-200 bg-gray-200" />
                    <span className="h-3 w-3 rounded-[4px] border border-gray-200 bg-gray-300" />
                    <span>More</span>
                  </div>
                </div>
                <div className="mt-6 overflow-x-auto">
                  <div className="inline-flex gap-3">
                    <div className="grid grid-rows-7 gap-1 pt-6 text-xs text-gray-400">
                      <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span>
                      <span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                    <div className="space-y-2">
                      <div className="grid grid-cols-12 gap-1 text-center text-xs text-gray-400">
                        {Array.from({ length: 12 }).map((_, i) => <span key={i}>W{i + 1}</span>)}
                      </div>
                      <div className="grid grid-flow-col grid-rows-7 gap-1">
                        {heatmapData.map((week, wi) =>
                          week.map((value, di) => (
                            <div
                              key={`${wi}-${di}`}
                              className={`h-5 w-5 rounded-[4px] border border-gray-200 ${getHeatmapColor(value)}`}
                              title={`${value} paper${value !== 1 ? "s" : ""}`}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Papers — carousel */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Selected Papers" title="Recent Notes" />
            <PaperCarousel papers={recentPapers} />
          </section>

          {/* Musings */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Random Thoughts" title="碎碎念" />
            <div className="mt-8 space-y-4">
              {musings.map((m, i) => (
                <div key={i} className="rounded-2xl bg-gray-50 px-5 py-4">
                  <p className="text-xs text-gray-400 mb-2">{m.date}</p>
                  <p className="text-sm leading-7 text-gray-700">{m.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Work Logs */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Work Log" title="工作日志" />
            <div className="mt-8 space-y-4">
              {workLogs.map((log, i) => (
                <div key={i} className="border-l-2 border-gray-200 pl-5">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{log.date}</span>
                    <h3 className="text-base font-medium text-gray-900">{log.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-gray-600">{log.content}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Contact */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Contact" title="Email" />
            <div className="mt-6">
              <a href={`mailto:${contact.email}`} className="text-base text-gray-900 underline underline-offset-4">
                {contact.email}
              </a>
            </div>
          </section>

          {/* Projects */}
          <section className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8">
            <SectionTitle eyebrow="Project" title="做过的 Project" />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {projects.map((project) => (
                <article key={project.title} className="rounded-2xl border border-gray-200 p-5">
                  <h3 className="text-lg font-medium text-gray-900">{project.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-gray-600">{project.description}</p>
                </article>
              ))}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
