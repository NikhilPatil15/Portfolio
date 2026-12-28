import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { caseStudies, education, experience, impact, intro, monthly, otherWork, plainIntro, profile, stats, type CaseStudy } from "./data";

const { links } = profile;
const ext = { target: "_blank", rel: "noreferrer" } as const;
const delay = (i: number) => ({ "--i": i }) as CSSProperties;

function Prompt({ children }: { children: ReactNode }) {
  return (
    <p className="text-fg">
      <span className="select-none text-amber">❯ </span>
      {children}
    </p>
  );
}

function Turn({ id, i, cmd, children }: { id?: string; i: number; cmd: string; children: ReactNode }) {
  return (
    <section id={id} style={delay(i)} className="turn scroll-mt-6 py-7">
      <Prompt>{cmd}</Prompt>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const Comment = ({ children }: { children: ReactNode }) => <p className="mt-5 text-dim"># {children}</p>;

/* ---------- each project is a tool call you can expand ---------- */

function Case({ c, open }: { c: CaseStudy; open: boolean }) {
  return (
    <details id={c.id} open={open} className="group scroll-mt-6 py-2">
      <summary className="rounded-sm">
        <span className="flex items-baseline justify-between gap-4">
          <span>
            <span className="text-amber">⏺ </span>
            open_case(<span className="text-amber">"{c.id}"</span>)
          </span>
          <span className="toggle shrink-0 text-dim group-hover:text-fg" aria-hidden />
        </span>
        <span className="flex gap-2 text-dim">
          <span className="select-none pl-1">⎿</span>
          <span>{c.line}</span>
        </span>
      </summary>

      <div className="mb-4 ml-[5px] mt-3 border-l border-faint pl-5 md:pl-7">
        <p className="font-medium text-fg">{c.title}</p>
        <p className="mt-1 max-w-[68ch] text-fg/80">{c.summary}</p>

        <Comment>problem</Comment>
        <p className="mt-1 max-w-[68ch] text-fg/80">{c.problem}</p>

        <Comment>what I built</Comment>
        <ol className="mt-1 space-y-2">
          {c.built.map((b, i) => (
            <li key={i} className="grid max-w-[72ch] grid-cols-[2ch_1fr] gap-3 text-fg/80">
              <span className="text-dim">{i + 1}</span>
              <span>{b}</span>
            </li>
          ))}
        </ol>

        {c.id === "aeo-scanner" && (
          <>
            <Comment>impact</Comment>
            <TextBars rows={impact.filter((r) => r.where === "RankUp")} />
          </>
        )}

        <Comment>flow</Comment>
        <p className="mt-1 text-fg/80">
          {c.flow.map((f, i) => (
            <span key={f.label}>
              {i > 0 && <span className="text-amber"> → </span>}
              <span className="whitespace-nowrap">{f.label}</span>
            </span>
          ))}
        </p>

        <Comment>stack</Comment>
        <p className="mt-1 text-fg/80">{c.stack.join(", ")}</p>

        {(c.links || c.demo) && (
          <p className="mt-5 flex gap-5">
            {c.demo && <a href={c.demo} {...ext}>watch demo ↗</a>}
            {c.links?.map((l) => <a key={l.href} href={l.href} {...ext}>{l.label.toLowerCase()} ↗</a>)}
          </p>
        )}
      </div>
    </details>
  );
}

/* ---------- before/after drawn with block characters ---------- */

const BAR_W = 22;

function TextBars({ rows }: { rows: typeof impact }) {
  return (
    <div className="mt-2 overflow-x-auto">
      <ul className="sr-only">
        {rows.map((r) => <li key={r.k}>{r.k}: {r.b} before, {r.a} after</li>)}
      </ul>
      <pre aria-hidden className="font-mono text-[13px] leading-[1.55] md:text-[14px]">
        {rows.map((r) => {
          const after = Math.max(1, Math.round((r.after / r.before) * BAR_W));
          return (
            <span key={r.k} className="block pb-1.5">
              <span className="text-fg/80">{r.k.padEnd(17)}</span>
              <span className="text-[#6e6a61]">{"█".repeat(BAR_W)}</span>
              <span className="text-dim">  {r.b}</span>
              {"\n"}
              <span>{" ".repeat(17)}</span>
              <span className="text-amber">{"█".repeat(after)}</span>
              <span>{" ".repeat(BAR_W - after)}</span>
              <span className="text-fg">  {r.a}</span>
            </span>
          );
        })}
      </pre>
      <p className="mt-1 text-dim">
        <span className="text-[#6e6a61]">█</span> before <span className="ml-3 text-amber">█</span> after
      </p>
    </div>
  );
}

/* ---------- career as a git graph: overlapping roles branch off ---------- */

function CareerGraph() {
  const rows: ReactNode[] = [];
  experience.forEach((e, i) => {
    const prev = experience[i - 1];
    const side = prev && prev.end === "now" && e.start > prev.start;
    const until = e.end === "now" ? "HEAD, now" : `until ${e.end}`;
    const line = (
      <>
        <span className="text-amber">*</span> <span className="text-dim">{e.start}</span>  {e.org} <span className="text-dim">· {e.role}  ({until})</span>
      </>
    );
    if (side) {
      rows.push(<span key={e.org + "a"} className="text-dim">|\</span>);
      rows.push(<span key={e.org}><span className="text-dim">| </span>{line}</span>);
      rows.push(<span key={e.org + "b"} className="text-dim">|/</span>);
    } else rows.push(<span key={e.org}>{line}</span>);
  });
  return (
    <pre className="overflow-x-auto font-mono text-[13px] leading-[1.7] text-fg md:text-[14px]">
      {rows.map((r, i) => <span key={i} className="block">{r}</span>)}
    </pre>
  );
}

/* ---------- commit activity drawn with block characters ---------- */

const BLOCKS = " ▁▂▃▄▅▆▇█";
const ROWS = 4;

function Chart() {
  const max = Math.max(...monthly);
  const rows = Array.from({ length: ROWS }, (_, r) =>
    monthly.map((m) => BLOCKS[Math.max(0, Math.min(8, Math.round((m / max) * ROWS * 8) - (ROWS - 1 - r) * 8))]).join(" "),
  );
  return (
    <figure className="mt-5" aria-label="Commits to RankUp per month in 2026, rising sharply from October to December">
      <pre aria-hidden className="font-mono leading-[1.05] text-ok">{rows.join("\n")}</pre>
      <pre aria-hidden className="mt-1 font-mono text-dim">J F M A M J J A S O N D</pre>
      <figcaption className="mt-1 text-dim">commits to RankUp, per month, 2026</figcaption>
    </figure>
  );
}

/* ---------- a prompt that actually takes commands ---------- */

type Line = { cmd: string; out: ReactNode };

const COMMANDS: [string, string][] = [
  ["whoami", "who I am"],
  ["work", "list the projects"],
  ["open <name>", `expand one: ${caseStudies.map((c) => c.id).join(", ")}`],
  ["log", "commit activity"],
  ["experience", "where I've worked"],
  ["contact", "email, GitHub, LinkedIn"],
  ["clear", "clear this output"],
];

function jump(id: string) {
  const el = document.getElementById(id);
  if (el instanceof HTMLDetailsElement) el.open = true;
  el?.scrollIntoView({ block: "start" });
}

function run(raw: string): ReactNode | "clear" {
  const text = raw.trim().toLowerCase();
  const [cmd, ...rest] = text.split(/\s+/);
  const arg = rest.join(" ").replace(/['"()]/g, "");
  const sections: Record<string, string> = { whoami: "whoami", work: "work", ls: "work", log: "log", experience: "experience", contact: "contact" };

  if (!cmd) return null;
  if (cmd === "help")
    return (
      <div className="grid grid-cols-[14ch_1fr] gap-x-4">
        {COMMANDS.map(([k, v]) => (
          <div key={k} className="contents">
            <span className="text-amber">{k}</span>
            <span className="text-dim">{v}</span>
          </div>
        ))}
      </div>
    );
  if (cmd === "clear") return "clear";
  if (text === "sudo hire nikhil") {
    window.location.href = `mailto:${links.email}?subject=Let's talk`;
    return <span className="text-ok">✓ permission granted. opening your email…</span>;
  }
  if (sections[cmd]) {
    jump(sections[cmd]);
    return <span className="text-dim">↑ jumped to {sections[cmd]}</span>;
  }
  const target = caseStudies.find((c) => c.id === (cmd === "open" || cmd === "open_case" ? arg : cmd));
  if (target) {
    jump(target.id);
    return <span className="text-dim">↑ opened {target.title}</span>;
  }
  return (
    <span className="text-dim">
      command not found: {cmd}. try <span className="text-fg">help</span>
    </span>
  );
}

function Shell() {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const out = run(value);
    setLines((l) => (out === "clear" ? [] : [...l, { cmd: value, out }]));
    setValue("");
  };

  return (
    <section className="py-7" aria-label="Command prompt">
      {lines.map((l, i) => (
        <div key={i} className="mb-4">
          <Prompt>{l.cmd}</Prompt>
          {l.out && <div className="mt-1">{l.out}</div>}
        </div>
      ))}
      <form onSubmit={submit} className="flex items-baseline">
        <label htmlFor="cmd" className="select-none text-amber">
          ❯&nbsp;
        </label>
        <input
          id="cmd"
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Type a command, for example help"
          className="w-full flex-1 bg-transparent text-fg caret-amber outline-none placeholder:text-dim"
          placeholder="type help, or press /"
        />
      </form>
    </section>
  );
}

/* ---------- the session ---------- */

function Terminal({ toggle, onPlain }: { toggle: ReactNode; onPlain: () => void }) {
  return (
    <div className="mx-auto max-w-[880px] px-5 md:px-8">
      <header className="flex items-center justify-between gap-4 border-b border-faint py-4 text-dim">
        <span>nikhil<span className="hidden sm:inline">@portfolio</span>:~</span>
        <nav className="hidden gap-5 sm:flex [&_a]:no-underline">
          <a href="#work">work</a>
          <a href="#experience">experience</a>
          <a href="#contact">contact</a>
        </nav>
        {toggle}
      </header>

      <main className="divide-y divide-faint/60">
        <div style={delay(0)} className="turn py-10 md:py-14">
          <div className="border border-faint p-5 md:p-7">
            <p className="text-amber">
              ✻ <span className="text-fg">{profile.name}</span>
            </p>
            <h1 className="mt-4 text-[1.35rem] leading-snug text-fg md:text-[1.75rem]">{profile.role}.</h1>
            <div className="mt-5 space-y-0.5 text-dim">
              <p>
                status: <span className="text-ok">●</span> shipping at RankUp
              </p>
              <p>location: {profile.location}</p>
              <p>
                tip: scroll the session, or type <span className="text-fg">help</span> at the bottom
              </p>
              <p>
                not technical?{" "}
                <button onClick={onPlain} className="text-amber underline decoration-amber/40 underline-offset-4 hover:decoration-amber">
                  read the plain-English version
                </button>
              </p>
            </div>
          </div>
        </div>

        <Turn id="whoami" i={1} cmd="whoami">
          <div className="max-w-[68ch] space-y-3 text-fg/85">
            {intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
            <a href={links.github} {...ext}>github ↗</a>
            <a href={links.linkedin} {...ext}>linkedin ↗</a>
            <a href={`mailto:${links.email}`}>email ↗</a>
          </p>
        </Turn>

        <Turn id="work" i={2} cmd="ls ~/work">
          <p className="mb-3 text-dim">
            <span className="text-ok">●</span> found {caseStudies.length} projects. expanding the first.
          </p>
          {caseStudies.map((c, i) => (
            <Case key={c.id} c={c} open={i === 0} />
          ))}
        </Turn>

        <Turn id="log" i={3} cmd="git log --author=nikhil --since=2026-01 | stats">
          <div className="grid max-w-md grid-cols-[7ch_1fr] gap-x-4">
            {stats.map((s) => (
              <div key={s.k} className="contents">
                <span className="text-right text-fg">{s.v}</span>
                <span className="text-dim">{s.k}</span>
              </div>
            ))}
          </div>
          <Chart />
        </Turn>

        <Turn i={4} cmd="git log --graph --oneline career">
          <CareerGraph />
        </Turn>

        <Turn id="experience" i={5} cmd="cat experience.md">
          {experience.map((e) => (
            <div key={e.org} className="mb-5">
              <p>
                <span className="text-dim">## </span>
                <span className="font-medium">{e.org}</span> <span className="text-dim">·</span> {e.role}
              </p>
              <p className="text-dim">{e.period}</p>
              <p className="mt-1 max-w-[68ch] text-fg/80">{e.line}</p>
            </div>
          ))}
          <p className="mt-7">
            <span className="text-dim">## </span>
            <span className="font-medium">education</span>
          </p>
          {education.map((e) => (
            <div key={e.school} className="mt-2">
              <p className="text-fg/90">{e.degree}</p>
              <p className="text-dim">
                {e.school} · {e.period}
                {e.note && ` · ${e.note}`}
              </p>
            </div>
          ))}
          <p className="mt-7">
            <span className="text-dim">## </span>
            <span className="font-medium">wins and extras</span>
          </p>
          <ul className="mt-1 space-y-1.5">
            {otherWork.map((o) => (
              <li key={o.name} className="grid max-w-[72ch] grid-cols-[2ch_1fr] gap-2 text-fg/80">
                <span className="text-dim">-</span>
                <span>
                  {o.href ? <a href={o.href} {...ext}>{o.name}</a> : <span className="text-fg">{o.name}</span>}
                  <span className="text-dim"> — </span>
                  {o.line}
                </span>
              </li>
            ))}
          </ul>
        </Turn>

        <Turn id="contact" i={6} cmd="contact">
          <dl className="grid grid-cols-[9ch_1fr] gap-x-4 gap-y-1">
            <dt className="text-dim">email</dt>
            <dd>
              <a href={`mailto:${links.email}`}>{links.email}</a>
            </dd>
            <dt className="text-dim">github</dt>
            <dd>
              <a href={links.github} {...ext}>NikhilPatil15</a>
            </dd>
            <dt className="text-dim">linkedin</dt>
            <dd>
              <a href={links.linkedin} {...ext}>nikhil-patil-tech</a>
            </dd>
          </dl>
          <p className="mt-5 text-dim">
            hiring? try <span className="text-fg">sudo hire nikhil</span> below.
          </p>
        </Turn>

        <Shell />
      </main>

      <footer className="border-t border-faint py-6 text-dim">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </div>
  );
}

/* ---------- plain-English view for non-technical readers ---------- */

type View = "terminal" | "plain";

function Toggle({ view, set }: { view: View; set: (v: View) => void }) {
  return (
    <div role="group" aria-label="Choose how to read this page" className="flex shrink-0 border border-faint text-[13px]">
      {(["terminal", "plain"] as const).map((v) => (
        <button
          key={v}
          onClick={() => set(v)}
          aria-pressed={view === v}
          className={`px-2.5 py-1 transition-colors ${view === v ? "bg-fg text-bg" : "text-dim hover:text-fg"}`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

const Label = ({ children }: { children: ReactNode }) => <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-dim">{children}</p>;

function Plain({ toggle, onTech }: { toggle: ReactNode; onTech: (id?: string) => void }) {
  return (
    <div className="mx-auto max-w-[880px] px-5 font-sans text-[17px] leading-relaxed md:px-8">
      <header className="flex items-center justify-between gap-4 border-b border-faint py-4">
        <span className="font-medium">{profile.name}</span>
        {toggle}
      </header>

      <main>
        <section className="turn py-16 md:py-24" style={delay(0)}>
          <h1 className="text-4xl font-medium tracking-tight md:text-6xl">{plainIntro.hello}</h1>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-fg/80 md:text-2xl">{plainIntro.pitch}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={`mailto:${links.email}`} className="bg-amber px-5 py-2.5 font-medium text-bg no-underline hover:bg-fg hover:text-bg">
              Email me
            </a>
            <a href={links.linkedin} {...ext}>LinkedIn ↗</a>
          </div>
        </section>

        <section className="turn grid gap-8 border-t border-faint py-10 sm:grid-cols-3" style={delay(1)} aria-label="Quick facts">
          {plainIntro.facts.map((f) => (
            <div key={f.k}>
              <p className="text-3xl font-medium">{f.v}</p>
              <p className="mt-1 text-[15px] text-dim">{f.k}</p>
            </div>
          ))}
        </section>

        <section className="turn border-t border-faint py-14 md:py-20" style={delay(2)}>
          <Label>What changed because of my work</Label>
          <div className="mt-8">
            <ImpactChart />
          </div>
        </section>

        <section className="border-t border-faint py-14 md:py-20">
          <Label>What I've built</Label>
          <div className="mt-8 divide-y divide-faint">
            {caseStudies.map((c) => (
              <article key={c.id} className="grid gap-4 py-9 first:pt-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
                <div>
                  <h2 className="text-2xl font-medium">{c.plain.name}</h2>
                  <p className="mt-1 text-[15px] text-dim">{c.tag.replace("Work · ", "At ")}</p>
                </div>
                <div>
                  <p className="text-fg">{c.plain.what}</p>
                  <dl className="mt-5 space-y-3 text-[16px]">
                    <div>
                      <dt className="text-dim">Why it matters</dt>
                      <dd className="text-fg/80">{c.plain.why}</dd>
                    </div>
                    <div>
                      <dt className="text-dim">My part</dt>
                      <dd className="text-fg/80">{c.plain.part}</dd>
                    </div>
                  </dl>
                  <button onClick={() => onTech(c.id)} className="mt-5 text-[15px] text-dim underline decoration-faint underline-offset-4 hover:text-amber hover:decoration-amber">
                    See the technical details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-faint py-14 md:py-20">
          <Label>Where I've worked</Label>
          <div className="mt-8">
            <Timeline />
          </div>
          <div className="mt-14 space-y-7">
            {experience.map((e) => (
              <div key={e.org} className="grid gap-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
                <div>
                  <p className="text-xl font-medium">{e.org}</p>
                  <p className="text-[15px] text-dim">{e.role} · {e.period}</p>
                </div>
                <p className="text-fg/80">{e.plain}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-faint py-14 md:py-20">
          <Label>How much I ship</Label>
          <div className="mt-8">
            <Activity />
          </div>
        </section>

        <section className="grid gap-12 border-t border-faint py-14 md:grid-cols-2 md:py-20">
          <div>
            <Label>Education</Label>
            <div className="mt-6 space-y-5">
              {education.map((e) => (
                <div key={e.school}>
                  <p className="font-medium">{e.degree}</p>
                  <p className="text-[15px] text-dim">
                    {e.school} · {e.period}
                    {e.note && ` · ${e.note}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Label>Recognition</Label>
            <ul className="mt-6 space-y-4">
              {otherWork.filter((o) => !o.href).map((o) => (
                <li key={o.name}>
                  <p className="font-medium">{o.name}</p>
                  <p className="text-[15px] text-dim">{o.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-faint py-16 md:py-24">
          <h2 className="text-3xl font-medium tracking-tight md:text-5xl">Let's talk.</h2>
          <p className="mt-4 max-w-xl text-fg/80">Hiring for AI, product engineering or a role that sits between engineers and customers? I'd like to hear about it.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={`mailto:${links.email}`} className="bg-amber px-5 py-2.5 font-medium text-bg no-underline hover:bg-fg hover:text-bg">
              {links.email}
            </a>
            <a href={links.github} {...ext}>GitHub ↗</a>
          </div>
        </section>
      </main>

      <footer className="border-t border-faint py-6 text-[15px] text-dim">© {new Date().getFullYear()} {profile.name}</footer>
    </div>
  );
}

/* ---------- plain-view charts ---------- */

const BEFORE = "#6e6a61"; // context gray; every bar also carries a visible value label

function Tip({ children }: { children: ReactNode }) {
  return (
    <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap bg-fg px-2 py-1 text-[13px] text-bg opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
      {children}
    </span>
  );
}

function ImpactChart() {
  return (
    <figure>
      <div className="flex gap-5 text-[14px] text-dim" aria-hidden>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: BEFORE }} />Before</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-amber" />After my work</span>
      </div>
      <div className="mt-6 space-y-7" aria-hidden>
        {impact.map((r) => {
          const pct = (r.after / r.before) * 100;
          return (
            <div key={r.k} className="grid gap-2 md:grid-cols-[15rem_1fr] md:gap-8">
              <div>
                <p className="text-fg">{r.plain}</p>
                <p className="text-[14px] text-dim">{r.where}</p>
              </div>
              <div className="space-y-[2px]">
                {[
                  { w: 100, c: BEFORE, v: r.b, t: `Before: ${r.b}` },
                  { w: pct, c: "#f0a83c", v: r.a, t: `After: ${r.a}` },
                ].map((b) => (
                  <div key={b.t} className="flex items-center gap-3">
                    <span tabIndex={0} className="group relative block h-3.5 rounded-r-[4px] outline-none" style={{ width: `calc(${b.w}% * 0.78)`, background: b.c }}>
                      <Tip>{b.t}</Tip>
                    </span>
                    <span className="whitespace-nowrap text-[14px] text-fg/85">{b.v}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <table className="sr-only">
        <caption>Before and after my work</caption>
        <thead><tr><th>Measure</th><th>Before</th><th>After</th></tr></thead>
        <tbody>{impact.map((r) => <tr key={r.k}><td>{r.plain}</td><td>{r.b}</td><td>{r.a}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

// Timeline window: Jan 2025 – Dec 2026, one column per month.
const T0 = 2025 * 12;
const SPAN = 24;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const idx = (ym: string) => (ym === "now" ? T0 + SPAN - 1 : Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1);
const pct = (i: number) => ((i - T0) / SPAN) * 100;
const fmt = (ym: string) => (ym === "now" ? "now" : `${MON[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`);

function Timeline() {
  const roles = [...experience].sort((x, y) => x.start.localeCompare(y.start)); // oldest first, reads like a story
  const quarters = Array.from({ length: SPAN / 3 }, (_, q) => T0 + q * 3);
  const grid = { backgroundImage: "linear-gradient(90deg, #34322e 1px, transparent 1px)", backgroundSize: "12.5% 100%" };

  return (
    <figure>
      <div aria-hidden className="space-y-3">
        {roles.map((r) => {
          const s0 = idx(r.start), s1 = idx(r.end);
          const months = s1 - s0 + 1;
          const left = pct(s0), width = pct(s1 + 1) - left;
          const late = left + width > 70; // bars ending near the right edge get their date label on the left
          return (
            <div key={r.org} className="grid gap-1.5 md:grid-cols-[12rem_1fr] md:items-center md:gap-8">
              <div className="leading-tight">
                <p className="text-fg">{r.org}</p>
                <p className="text-[13px] text-dim">{r.role}</p>
              </div>
              <div className="relative h-9" style={grid}>
                <span
                  tabIndex={0}
                  className="group absolute inset-y-1 flex items-center rounded-[4px] bg-amber px-2 text-[13px] font-medium text-bg outline-none"
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <span className="truncate">{months} mo</span>
                  <Tip>{r.org}: {fmt(r.start)} – {fmt(r.end)}</Tip>
                </span>
                <span
                  className={`absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap text-[13px] text-dim sm:block ${late ? "pr-2" : "pl-2"}`}
                  style={late ? { right: `${100 - left}%` } : { left: `${left + width}%` }}
                >
                  {fmt(r.start)} – {fmt(r.end)}
                </span>
              </div>
              <p className="text-[13px] text-dim sm:hidden">{fmt(r.start)} – {fmt(r.end)}</p>
            </div>
          );
        })}

        <div className="grid md:grid-cols-[12rem_1fr] md:gap-8">
          <span />
          <div className="relative h-10 border-t border-faint">
            {quarters.map((q) => {
              const m = q % 12;
              return (
                <span key={q} className="absolute top-1.5 text-[12px] text-dim" style={{ left: `${pct(q)}%` }}>
                  <span className="absolute -top-1.5 h-1.5 w-px bg-faint" />
                  {m === 0 ? <span className="text-fg/80">{q / 12}</span> : <span className="hidden sm:inline">{MON[m]}</span>}
                </span>
              );
            })}
            <span className="absolute right-0 top-1.5 text-[12px] text-fg/80">now</span>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-[14px] text-dim">
        Each bar is one role, from first month to last. Tracon overlapped with RankUp. All of it alongside my B.Tech.
      </figcaption>
      <ul className="sr-only">
        {roles.map((r) => <li key={r.org}>{r.org}, {r.role}: {fmt(r.start)} to {fmt(r.end)}</li>)}
      </ul>
    </figure>
  );
}

function Activity() {
  const max = Math.max(...monthly);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (
    <figure>
      <div className="flex h-36 items-end gap-[2px] border-b border-faint" aria-hidden>
        {monthly.map((m, i) => (
          <span key={i} tabIndex={0} className="group relative block flex-1 rounded-t-[4px] bg-amber outline-none" style={{ height: `${Math.max(2, (m / max) * 100)}%` }}>
            <Tip>{names[i]} 2026: {m} commits</Tip>
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[12px] text-dim" aria-hidden>
        {names.map((n) => <span key={n} className="flex-1 text-center">{n[0]}</span>)}
      </div>
      <figcaption className="mt-2 text-[14px] text-dim">Code commits at RankUp per month, 2026. Peaks of 100+ in November and December.</figcaption>
      <table className="sr-only">
        <caption>Commits per month at RankUp, 2026</caption>
        <tbody>{monthly.map((m, i) => <tr key={i}><td>{names[i]}</td><td>{m}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

/* ---------- pick a view: ?view=plain|terminal, else last choice, else terminal ---------- */

function initialView(): View {
  const q = new URLSearchParams(location.search).get("view");
  if (q === "plain" || q === "terminal") return q;
  return localStorage.getItem("view") === "plain" ? "plain" : "terminal";
}

export default function App() {
  const [view, setView] = useState<View>(initialView);

  const set = (v: View, id?: string) => {
    setView(v);
    localStorage.setItem("view", v);
    const url = new URL(location.href);
    url.searchParams.set("view", v);
    url.hash = id ?? "";
    history.replaceState(null, "", url);
    requestAnimationFrame(() => (id ? jump(id) : window.scrollTo(0, 0)));
  };

  const toggle = <Toggle view={view} set={(v) => set(v)} />;
  return view === "plain" ? <Plain toggle={toggle} onTech={(id) => set("terminal", id)} /> : <Terminal toggle={toggle} onPlain={() => set("plain")} />;
}
