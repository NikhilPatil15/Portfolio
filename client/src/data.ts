// All page content lives here. Edit this file, not the components.

export const profile = {
  name: "Nikhil Patil",
  role: "Full-stack engineer building AI agents in production",
  location: "Mumbai, India",
  links: {
    github: "https://github.com/NikhilPatil15",
    linkedin: "https://www.linkedin.com/in/nikhil-patil-tech",
    email: "nikhil.patil.tech@gmail.com",
  },
};

// Answer to "who is nikhil?" at the top of the session.
export const intro = [
  "Full-stack engineer who builds AI systems that keep working after the demo.",
  "At RankUp I've merged 200+ pull requests into an AI search optimization product: the scanner that measures how ChatGPT, Gemini and Google's AI talk about a brand, and the monitoring that says when it breaks. As a freelancer I shipped two enterprise platforms for Tracon India, from reading their old ERP to production on Azure.",
  "I build with coding agents and own what they ship: the design, the review, the 3am fix.",
];

// Plain-language view for non-technical readers.
export const plainIntro = {
  hello: "Hi, I'm Nikhil.",
  pitch: "I build AI assistants and tools that businesses actually use, and I keep them running once real customers depend on them.",
  facts: [
    { v: "4", k: "internships and freelance roles since 2025" },
    { v: "80%", k: "lower computing costs from my work at RankUp" },
    { v: "2", k: "hackathon wins, including a state-level one" },
  ],
};

// Real numbers from GitHub. Update when they change.
export const stats = [
  { k: "commits in 2026", v: "924" },
  { k: "PRs merged at RankUp", v: "200+" },
  { k: "compute cost cut", v: "80%" },
  { k: "hackathon wins", v: "2" },
];
// Before/after results, all from the resume. `before`/`after` set bar length on one scale per row;
// labels are what readers see. Scan time "before" is drawn at the midpoint of 60–90 min.
export const impact = [
  { k: "scan time", plain: "Time for one full brand check", before: 75, after: 20, b: "60–90 min", a: "under 20 min", where: "RankUp" },
  { k: "analysis time", plain: "Time to analyse the results", before: 300, after: 70, b: "5 min", a: "70 s", where: "RankUp" },
  { k: "compute cost", plain: "Cost to run", before: 100, after: 20, b: "100%", a: "20%", where: "RankUp" },
  { k: "keyword research", plain: "Manual keyword research", before: 100, after: 10, b: "100%", a: "10%", where: "RankUp" },
  { k: "corrupt recordings", plain: "Broken interview recordings", before: 100, after: 50, b: "100%", a: "under 50%", where: "Arcitech AI" },
];

// Commits to RankUp's main app per month, Jan–Dec 2026.
export const monthly = [30, 33, 52, 30, 10, 45, 2, 2, 2, 48, 103, 112];

export type CaseStudy = {
  id: string;
  line: string; // one-line summary under the tool call
  plain: { name: string; what: string; why: string; part: string }; // non-technical version
  source: string;
  tag: string;
  title: string;
  summary: string;
  problem: string;
  built: string[];
  flow: { label: string; note?: number }[]; // note = 1-based index into built
  stack: string[];
  links?: { label: string; href: string }[];
  demo?: string; // Loom/YouTube URL; shows a "Watch demo" link when set
};

export const caseStudies: CaseStudy[] = [
  {
    id: "aeo-scanner",
    plain: { name: "AI search tracker", what: "A tool that checks what ChatGPT and Google's AI say when people ask about a brand.", why: "More shoppers now ask an AI instead of searching. Brands use this to see whether they get recommended, or whether a competitor does.", part: "I built the engine that asks the questions across four AI tools and turns the answers into reports. I made a full check run in under 20 minutes instead of over an hour, and cut its running cost by 80%." },
    line: "RankUp · 4 AI engines · scans 60–90 min → <20 min · compute −80%",
    source: "rankup · work",
    tag: "Work · RankUp",
    title: "AEO Scanner",
    summary:
      "Asks ChatGPT, Gemini and Google's AI surfaces the questions a brand's customers ask, then measures whether the brand is mentioned, where, how positively, and which sources the answers cite.",
    problem:
      "Customers now find products inside AI answers, not only on search result pages. Brands had no way to see what those answers said about them, which competitors showed up instead, or which sites the models trusted.",
    built: [
      "Collection from every engine in one pipeline: ChatGPT and Gemini through their APIs and their web apps, plus Google AI Overviews and AI Mode through DataForSEO. One retry policy covers every engine, and each engine gets its own rolling worker pool.",
      "Deterministic mention counting, position and sentence extraction, replacing one LLM call per answer. Faster, cheaper, and the same answer gives the same numbers every time.",
      "Citation analysis: crawls the cited pages (native fetch first, Firecrawl only when needed), scores the sources and finds brand mentions on them. A sentiment heatmap surfaces every negative answer.",
      "A scan queue with staggered scheduled scans on Upstash Workflow. Steps are idempotent, so a crash mid-scan never loses or duplicates results, and owners get an email when automatic retries run out.",
      "Speed: scans went from 60–90 minutes to under 20 by batching AI queries, analysis from 5 minutes to 70 seconds, and report generation replaced ~400 one-by-one database calls with a few bulk writes. Compute cost fell 80%.",
      "Earlier work on the same product: SEO analytics over 500+ keywords per project that cut manual keyword research by 90%, a multi-page audit crawler, knowledge graph, AEO plan and Shopify integration.",
    ],
    flow: [
      { label: "Brand + customer prompts" },
      { label: "Scan queue", note: 4 },
      { label: "4 AI engines", note: 1 },
      { label: "Mentions · citations · sentiment", note: 2 },
      { label: "Dashboard & reports", note: 3 },
    ],
    stack: ["Next.js", "TypeScript", "Supabase / Postgres", "Upstash Workflow", "DataForSEO", "OpenAI", "Gemini", "Firecrawl", "Vercel"],
  },
  {
    id: "observability",
    plain: { name: "Early-warning system", what: "Dashboards and alerts that tell the team the moment something in the product breaks.", why: "Problems get fixed before customers notice them.", part: "I set up the health dashboard, the alerts and the checks that run every minute." },
    line: "RankUp · Grafana dashboards · alerts · uptime checks · E2E in CI",
    source: "rankup · work",
    tag: "Work · RankUp",
    title: "Production observability",
    summary:
      "Metrics, alerts, uptime checks and one health dashboard, so the team learns that scans, integrations or the site are failing from an alert, not from a customer.",
    problem:
      "Most of RankUp's work runs in long background workflows: scans, crawls, retries. When one failed quietly, nothing on screen showed it.",
    built: [
      "A RankUp Health dashboard in Grafana: one screen that shows whether the product is working.",
      "Every Upstash workflow counts how its runs end, with alerts when failures pass a threshold.",
      "Uptime checks from outside every minute, defined in code and synced to Grafana Synthetic Monitoring, against a /api/health route that also checks the database.",
      "Alerts when Shopify connections or token refreshes fail, and when Grafana itself starts dropping samples at the series limit.",
      "End-to-end tests on every preview deployment in CI, before code reaches main.",
    ],
    flow: [
      { label: "App + workflows", note: 2 },
      { label: "/api/health", note: 3 },
      { label: "Grafana Cloud", note: 1 },
      { label: "Alert rules", note: 4 },
      { label: "Team notified" },
    ],
    stack: ["Grafana Cloud", "Synthetic Monitoring", "Upstash Workflow", "GitHub Actions", "Playwright E2E"],
  },
  {
    id: "tracon",
    plain: { name: "Two business systems for a manufacturer", what: "A management dashboard over the company's factory software, and an AI assistant that sorts and drafts replies to their email.", why: "Managers see orders, production, quality checks and shipments in one place, and urgent customer emails stop slipping past their deadlines.", part: "I worked directly with the client for six months, figured out how their old system stored everything, and built and launched both tools." },
    line: "Freelance · ERP dashboard + AI email platform · Azure · 6 months",
    source: "client · freelance",
    tag: "Freelance · Tracon India",
    title: "Tracon PICC + Mail Intel",
    summary:
      "Two enterprise platforms for a manufacturing client, delivered in six months: a management dashboard over live ERP data, and an AI email platform built around how their buyers' team actually works.",
    problem:
      "The client's operations lived in an undocumented SQL Server ERP split across two systems, and buyer emails with deadlines arrived in shared Gmail inboxes with nothing to sort or track them.",
    built: [
      "Reverse-engineered the ERP (310 views, 15 tables, 20 stored procedures) into business processes, then linked the two ERP systems by order number.",
      "A dashboard across 12 validated modules (orders, production, QC, shipments) that rebuilds the production timeline for every SKU and reconciles it against management reports.",
      "Automated verification scripts that check every mapped ERP column with read-only SQL queries.",
      "Mail Intel: Gmail sync over OAuth 2.0, AI classification into 6 action types, SLA breach alerts, per-buyer analytics, an AI chat agent that drafts replies, daily digests and Excel reports.",
      "Automated deployments to Microsoft Azure with Docker and GitHub Actions.",
    ],
    flow: [
      { label: "SQL Server ERP + Gmail", note: 1 },
      { label: "Mapping + checks", note: 3 },
      { label: "Dashboard modules", note: 2 },
      { label: "AI email triage", note: 4 },
      { label: "Azure", note: 5 },
    ],
    stack: ["Next.js", "TypeScript", "SQL Server / T-SQL", "Prisma", "PostgreSQL", "OpenAI", "OAuth 2.0", "Docker", "Azure", "GitHub Actions"],
  },
  {
    id: "support-agent",
    plain: { name: "AI shop assistant", what: "A chat assistant on a store's website that recommends products and answers “where is my order?”", why: "Customers get instant answers, and every complaint reaches the team instead of getting lost in an inbox.", part: "I designed and built it end to end, and connected it to the store and the company's customer records." },
    line: "Personal · Claude tool loop · Shopify · pgvector · Odoo CRM",
    source: "github · personal",
    tag: "Personal project",
    title: "Support Agent",
    summary:
      "A chat bubble a brand drops on its site. It recommends real products from the brand's Shopify catalog, answers order questions safely, and logs complaints and leads to the brand's CRM.",
    problem:
      "Small brands answer the same questions all day (what should I buy, where is my order) and lose complaints and leads across inboxes.",
    built: [
      "A Claude tool-use loop streamed over SSE, with tools for product search, order status, complaints, human escalation and lead capture.",
      "Semantic product search over the Shopify catalog with OpenAI embeddings in pgvector, so \"something for oily skin\" returns real products with buy links.",
      "Order lookups require the email and order number to match before anything is shown, so one customer can never see another's order.",
      "Complaints and leads land on the customer's Odoo contact as a note and a tag, so the team never loses a thread.",
      "Embeds with one script tag: a bubble that opens an iframe chat.",
    ],
    flow: [
      { label: "Brand site <script>", note: 5 },
      { label: "Claude tool loop", note: 1 },
      { label: "pgvector catalog", note: 2 },
      { label: "Shopify orders", note: 3 },
      { label: "Odoo CRM", note: 4 },
    ],
    stack: ["Next.js 15", "Claude tool use", "SSE", "Supabase + pgvector", "OpenAI embeddings", "Shopify Admin API", "Odoo"],
    links: [{ label: "Code", href: "https://github.com/NikhilPatil15/Support-agent" }],
  },
  {
    id: "shopsmart",
    plain: { name: "AI shopping helper", what: "An AI that searches online stores for you and compares the products it finds.", why: "It saves opening ten tabs to find the right thing.", part: "I built it on my own, from the search agent to the sign-in." },
    line: "Personal · live web search with Firecrawl · Google sign-in",
    source: "github · personal",
    tag: "Personal project",
    title: "ShopSmart",
    summary:
      "A chat agent that searches retailer sites live with Firecrawl, compares what it finds and answers with product cards, with Google sign-in and saved history.",
    problem:
      "Product research means opening ten tabs across stores. An agent can search them for you, but only if it reads live pages instead of stale training data.",
    built: [
      "An agent that turns a shopping request into Firecrawl searches and page reads, then summarises the products it found.",
      "Google OAuth sign-in and a database for each user's conversations.",
      "Automatic retries when model rate limits hit, and a fix so the agent stops refusing at checkout steps.",
      "Deployed on Vercel.",
    ],
    flow: [
      { label: "Shopping request" },
      { label: "Agent (Gemini)", note: 1 },
      { label: "Firecrawl search", note: 3 },
      { label: "Product summary" },
      { label: "Saved chat", note: 2 },
    ],
    stack: ["Next.js", "TypeScript", "Gemini", "Firecrawl", "Google OAuth", "Supabase", "Vercel"],
    links: [{ label: "Code", href: "https://github.com/NikhilPatil15/Firecrawl-agent" }],
  },
];

// From the resume (Oct 2026).
export const experience = [
  {
    org: "RankUp",
    start: "2026-01",
    end: "now",
    role: "Full Stack Developer Intern",
    period: "Jan 2026 – now",
    line: "AI search optimization (AEO/GEO) SaaS. 200+ PRs merged across every module. Cut compute cost 80% and analysis time 83% (5 min → 70 s) with event-driven pipelines, caching and parallelism. Every PR through CI gates at 90% test coverage.",
    plain: "An AI marketing startup. I build across the whole product, made it much faster and cut its running costs by 80%.",
  },
  {
    org: "Tracon India",
    start: "2026-03",
    end: "2026-08",
    role: "Freelance Full Stack Developer",
    period: "Mar 2026 – Aug 2026",
    line: "Two enterprise platforms in 6 months, from mapping workflows with stakeholders to production on Azure. Reverse-engineered an undocumented SQL Server ERP into 12 validated modules.",
    plain: "A manufacturing company. I built them a management dashboard and an AI email assistant, working directly with their team.",
  },
  {
    org: "Arcitech AI",
    start: "2025-03",
    end: "2025-07",
    role: "React Intern",
    period: "Mar 2025 – Jul 2025",
    line: "Direct-to-S3 browser video upload in React that cut corrupted interview recordings by 50%+. Production UI components and state flows with unit and cross-browser tests.",
    plain: "An AI company. I fixed how interview videos were uploaded, cutting broken recordings by more than half.",
  },
  {
    org: "Renan Partners",
    start: "2025-01",
    end: "2025-03",
    role: "Full Stack Developer Intern",
    period: "Jan 2025 – Mar 2025",
    line: "Made dashboards responsive on high-volume datasets by refactoring chart rendering and data handling. Innovator of the Month, Feb 2025.",
    plain: "I made their data dashboards fast on large amounts of data, and was named Innovator of the Month.",
  },
];

export const education = [
  { school: "Dwarkadas J. Sanghvi College of Engineering", degree: "B.Tech, Artificial Intelligence and Machine Learning", period: "2025 – now", note: "CGPA 8.6/10", start: "2025-08", end: "now" },
  { school: "Government Polytechnic Mumbai", degree: "Diploma, Computer Engineering", period: "2022 – 2025", start: "2022-08", end: "2025-06" },
];

export const otherWork = [
  { name: "Technothon 2025", line: "Winner, state-level hackathon." },
  { name: "CodeQuest", line: "Winner, with a gamified education platform." },
  { name: "Google AI Marketing Summit", line: "Pitched RankUp's AI search optimization platform directly to clients." },
  { name: "EDNA · Smart India Hackathon", line: "eDNA analysis: FastAPI backend for CSV upload and prediction, Next.js reports.", href: "https://github.com/Himanshu-Khairnar/Edna" },
];
