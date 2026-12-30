// All portfolio copy lives here. Edit this file to update the site,
// the voice tour script and Anmol.ai's knowledge in one place.
//
// Items marked `verify: true` came from the content pack's
// "confirm before publishing" list: check them before going live.

export const profile = {
  name: "Kunwar Anmol Singh",
  shortName: "Anmol",
  role: "Product builder",
  location: "Delhi, India",
  headline: "I build products, then get people to use them.",
  supporting:
    "I work across product, growth and engineering. I've launched consumer products at GO24, grown student platforms to 10,000+ learners and built software of my own.",
  about:
    "I like messy problems that end in something people can pick up and use. At GO24 Bottles I work on a 17-SKU lunchbox range. I've helped take five new SKUs to market and worked on product strategy, packaging and licensing. Before that I started CollegeInDino, which began as a way to share study material and turned into a set of academic tools, MeraIPU included. I've also run campus growth at CrackNonTech, and I build software in my spare time.",
  education: "B.Tech in Electronics and Communication Engineering, MAIT Delhi (2027)",
  // TODO: fill these in. Empty values are hidden on the site.
  links: {
    email: "kunwaranmolsingh2005@gmail.com",
    linkedin: "https://linkedin.com/in/kunwar-anmol",
    github: "https://github.com/anmol110923",
    instagram: "https://instagram.com/anmol.dmg",
    youtube: "https://youtube.com/@collegeindino",
    medium: "",
  },
  phone: { display: "+91 83688 67358", tel: "+918368867358" },
};

// ---------------- Experience ----------------
// Newest first, matching LinkedIn. A company can hold several roles
// (shown as a mini timeline inside its card).
export type Role = {
  title: string;
  type: string;
  start: string;
  end: string; // "Present" for a current role
  duration: string;
};

export type Experience = {
  company: string;
  logo: string;
  logoBg: string;
  location: string;
  workplace: string;
  duration: string; // total time at the company
  roles: Role[];
  summary: string;
  highlights: string[];
  skills?: string[];
  link?: { label: string; href: string };
  project?: string; // featured project id to jump to
};

export const experience: Experience[] = [
  {
    company: "GO24 | Pexpo",
    logo: "/logos/go24.png",
    logoBg: "#17181a",
    location: "Delhi, India",
    workplace: "On-site",
    duration: "6 mos",
    roles: [
      { title: "Associate Product Manager", type: "Full-time", start: "Oct 2026", end: "Present", duration: "3 mos" },
      { title: "Product Development Intern", type: "Internship", start: "Jul 2026", end: "Oct 2026", duration: "4 mos" },
    ],
    summary: "Product lifecycle and category strategy for a 17-SKU lunchbox portfolio.",
    highlights: [
      "Took 5 new SKUs to market (~1.75 lakh units in initial lots)",
      "Warner Bros. licensing for a 12-SKU Harry Potter collection",
      "#2 on Amazon & Flipkart, #1 on Blinkit; rating 4.3 → 4.7",
    ],
    link: { label: "go24bottles.com", href: "https://www.go24bottles.com" },
    project: "go24",
  },
  {
    company: "CrackNonTech",
    logo: "/logos/cracknontech.png",
    logoBg: "#ffffff",
    location: "Gurugram, Haryana, India",
    workplace: "On-site",
    duration: "6 mos",
    roles: [{ title: "Product Growth Intern", type: "Full-time", start: "Jan 2026", end: "Jun 2026", duration: "6 mos" }],
    summary: "Campus GTM and growth; launched O-Paper, a question-paper platform.",
    highlights: [
      "Expanded campus presence across 7+ colleges through TPO partnerships, bootcamps and student communities",
      "Contributed to a 40% lift in user acquisition",
      "Took O-Paper from idea to 1,000+ paying users",
    ],
    link: { label: "cracknontech.com", href: "https://www.cracknontech.com" },
    project: "o-paper",
  },
  {
    company: "DRDO, Ministry of Defence, Govt. of India",
    logo: "/logos/drdo.png",
    logoBg: "#ffffff",
    location: "Delhi, India",
    workplace: "On-site",
    duration: "2 mos",
    roles: [{ title: "Research Intern", type: "Internship", start: "Jul 2025", end: "Aug 2025", duration: "2 mos" }],
    summary: "Research internship at the Defence Research & Development Organisation, completed with a certificate.",
    highlights: [],
  },
  {
    company: "NextUp Robotics",
    logo: "/logos/nextup.svg",
    logoBg: "#ffffff",
    location: "Ghaziabad, Uttar Pradesh, India",
    workplace: "On-site",
    duration: "4 mos",
    roles: [{ title: "Data Analyst Intern", type: "Internship", start: "Dec 2024", end: "Mar 2025", duration: "4 mos" }],
    summary: "Worked with the dev team on software for robotics applications.",
    highlights: [],
    skills: ["Python", "C++"],
    link: { label: "nextuprobotics.com", href: "https://www.nextuprobotics.com" },
  },
];


export const proofPoints = [
  { value: "17", label: "SKUs managed at GO24", verify: true },
  { value: "5", label: "new SKUs taken to market", verify: true },
  { value: "10,000+", label: "learners across CollegeInDino", verify: true },
  { value: "1,000+", label: "paying O-Paper users", verify: true },
];

export type Project = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  oneLine: string;
  role: string;
  period?: string;
  bullets: string[];
  metrics: { value: string; label: string }[];
  // Shown as buttons on the project window, the work list and the mobile card.
  links?: { label: string; href: string }[];
  tone: "sand" | "paper" | "ink" | "lilac" | "sage" | "clay";
  // Small brand mark shown on the poster and billboard.
  logo?: string;
  logoBg?: string;
  confidential?: string;
};

export const featured: Project[] = [
  {
    id: "go24",
    logo: "/logos/go24.png",
    logoBg: "#17181a",
    index: "01",
    title: "GO24 product strategy",
    kicker: "Consumer products · Associate Product Manager",
    oneLine:
      "I manage lifecycle and category strategy for GO24's 17-SKU lunchbox range, and helped launch five new SKUs.",
    role: "Associate Product Manager (previously Product Development Intern), GO24 | Pexpo",
    period: "Jul 2026 – Present",
    bullets: [
      "Ran competitor benchmarking and consumer research, and turned the findings into 5+ product and packaging concepts.",
      "Took five new SKUs through commercialization, about 1.75 lakh units across the first production lots.",
      "Redid packaging across the category and added premium packaging for limited editions.",
      "Steel X Pro: benchmarked Falcon's steel range and recommended starting with three sizes: Compact, Duo and Trio.",
      "SAFE24: built a three-phase launch roadmap for the bottle and lunchbox range.",
    ],
    metrics: [
      { value: "17", label: "SKUs managed" },
      { value: "5", label: "SKUs launched" },
      { value: "4.3 → 4.7", label: "avg. rating (team outcome)" },
    ],
    links: [{ label: "GO24 Bottles website", href: "https://www.go24bottles.com" }],
    tone: "sand",
  },
  {
    id: "collegeindino",
    logo: "/logos/collegeindino.png",
    logoBg: "#7d0000",
    index: "02",
    title: "CollegeInDino → MeraIPU",
    kicker: "EdTech · Founder & product builder",
    oneLine:
      "I started CollegeInDino to make study material easier to find. It grew to 10,000+ learners, and I built MeraIPU out of it for GGSIPU students.",
    role: "Founder & Product Builder",
    bullets: [
      "Began as a way to put academic resources in one place for students.",
      "Grew into a learning platform on Supabase with course hosting, content distribution and LMS features.",
      "Built MeraIPU for IPU students: 6,000+ resources, plus deadline and attendance tools.",
      "Coordinated a 20-person team across platform ops, content checks and UX.",
    ],
    metrics: [
      { value: "10,000+", label: "learners (CollegeInDino)" },
      { value: "9,000+", label: "MeraIPU users" },
      { value: "6,000+", label: "resources" },
    ],
    links: [
      { label: "Open MeraIPU", href: "https://meraipu.in" },
      { label: "CollegeInDino on YouTube", href: "https://youtube.com/@collegeindino" },
    ],
    tone: "sage",
  },
  {
    id: "harry-potter",
    logo: "/logos/go24.png",
    logoBg: "#17181a",
    index: "03",
    title: "GO24 × Harry Potter",
    kicker: "Licensed product development",
    oneLine:
      "I worked on the commercial talks and product development for a 12-SKU Harry Potter collection with Warner Bros.",
    role: "Associate Product Manager, GO24",
    bullets: [
      "Took part in commercial and licensing talks with IP owners.",
      "Recommended SKUs and colorways, set packaging direction and prepared artwork for approval.",
      "Prepared a Blinkit range proposal.",
    ],
    metrics: [{ value: "12", label: "SKU collection signed" }],
    links: [{ label: "GO24 Bottles website", href: "https://www.go24bottles.com" }],
    tone: "clay",
    confidential:
      "Deal terms, royalty rates and internal documents are confidential and not shared.",
  },
  {
    id: "o-paper",
    logo: "/logos/cracknontech.png",
    logoBg: "#ffffff",
    index: "04",
    title: "CrackNonTech / O‑Paper",
    kicker: "Growth & GTM · Product Growth Intern",
    oneLine:
      "I ran campus growth across 5+ colleges and took O-Paper, a question-paper platform, to 1,000+ paying users.",
    role: "Product Growth Intern, CrackNonTech",
    period: "Jan 2026 – Jun 2026",
    bullets: [
      "Ran campus go-to-market at 5+ colleges and brought in 1,000+ leads.",
      "Helped grow user acquisition by 40%.",
      "Took O-Paper from first idea and feature list all the way to launch.",
    ],
    metrics: [
      { value: "1,000+", label: "users onboarded" },
      { value: "1,000+", label: "paying O-Paper users" },
      { value: "+40%", label: "user acquisition" },
    ],
    links: [
      { label: "Open O-Paper", href: "https://opaper.cracknontech.com" },
      { label: "CrackNonTech website", href: "https://www.cracknontech.com" },
    ],
    tone: "paper",
  },
  {
    id: "valkyrie",
    index: "05",
    title: "Valkyrie",
    kicker: "Desktop software · Builder",
    oneLine:
      "A Chromium desktop browser I built, with Chrome extensions, ad and tracker blocking and an on-device wellbeing tracker.",
    role: "Builder",
    bullets: [
      "Runs Chrome extensions and blocks ads and trackers out of the box.",
      "The wellbeing tracker runs on-device, so usage data never leaves your machine.",
      "v0.2.0 is out for macOS and Windows.",
    ],
    metrics: [{ value: "v0.2.0", label: "macOS + Windows" }],
    links: [{ label: "Try Valkyrie", href: "https://tryvalkyrie.vercel.app/" }],
    tone: "ink",
  },
];

export const moreWork: { title: string; text: string; link?: string }[] = [
  { title: "PDFguru", text: "Web app and Chrome extension that turns study screenshots into organized PDFs, processed on-device.", link: "https://pdfguru.meraipu.in" },
  { title: "MeraIPU Deadlines", text: "GGSIPU deadline tracker for exams, assignments and practicals, with a 75% attendance calculator.", link: "https://deadlines.meraipu.in" },
  { title: "VeroVault", text: "Chrome autofill extension for job applications, with saved answers and local data handling.", link: "https://github.com/anmol110923/verovault" },
  { title: "CASE AI", text: "Voice-based interview practice with five modes, adaptive Gemini questions and scored feedback.", link: "https://github.com/anmol110923/CASE_AI" },
  { title: "Uber Smart Earnings Planner", text: "PRD for helping drivers plan when and where to work: forecasts, heatmaps, shift recommendations." },
  { title: "DePURA Kids relaunch", text: "Commercial strategy case: segmentation, territory prioritization, dashboard and GTM plan (synthetic data).", link: "https://github.com/anmol110923/depura_kids" },
  { title: "Resume Matching Engine", text: "Hackathon notebook ranking resumes against a JD with TF-IDF and cosine similarity." },
  { title: "SERTOS", text: "Smart ambulance and traffic-management prototype using ESP32 signaling, shown at MAIT Innovation Mela." },
  { title: "Kisaan Setu", text: "Startup concept that won third prize at the Pitch Your Idea Summit." },
];

// ---------------- For the love of Products ----------------
// Things Anmol started or built on his own. Startups first.
export type Venture = {
  name: string;
  tag: "Startup" | "Project";
  text: string;
  logo?: string;
  logoBg?: string;
  role?: string;
  period?: string;
  stats?: { value: string; label: string }[];
  links?: { label: string; href: string }[];
  project?: string; // featured project id to jump to
};

export const ventures: Venture[] = [
  {
    name: "CollegeInDino",
    tag: "Startup",
    logo: "/logos/collegeindino.png",
    logoBg: "#7d0000",
    role: "Founder & President",
    period: "Dec 2024 – Oct 2026 · 1 yr 11 mos",
    text: "A study-resource and learning platform I founded, built on Supabase. It led to MeraIPU, a product just for GGSIPU students, run by a 20-person team.",
    stats: [
      { value: "10,000+", label: "learners" },
      { value: "9,000+", label: "MeraIPU users" },
      { value: "6,000+", label: "resources" },
    ],
    links: [
      { label: "meraipu.in", href: "https://meraipu.in" },
      { label: "YouTube", href: "https://youtube.com/@collegeindino" },
    ],
    project: "collegeindino",
  },
  {
    name: "MeraIPU",
    tag: "Project",
    text: "The IPU-focused product under CollegeInDino: 6,000+ academic resources and tools for GGSIPU students, used by 9,000+ people.",
    links: [{ label: "meraipu.in", href: "https://meraipu.in" }],
    project: "collegeindino",
  },
  {
    name: "MeraIPU Deadlines",
    tag: "Project",
    text: "GGSIPU deadline tracker for exams, assignments and practicals, with a 75% attendance calculator.",
    links: [{ label: "deadlines.meraipu.in", href: "https://deadlines.meraipu.in" }],
  },
  {
    name: "PDFguru",
    tag: "Project",
    text: "Turns study screenshots into clean, organized PDFs, processed on-device. Also ships as a Chrome extension.",
    links: [{ label: "pdfguru.meraipu.in", href: "https://pdfguru.meraipu.in" }],
  },
  {
    name: "CASE AI",
    tag: "Project",
    text: "Voice-based interview practice with five modes, adaptive Gemini questions and scored feedback.",
    links: [{ label: "GitHub", href: "https://github.com/anmol110923/CASE_AI" }],
  },
  {
    name: "VeroVault",
    tag: "Project",
    text: "Free, privacy-first Chrome autofill for job applications: saved answers, data stays on your device.",
    links: [{ label: "GitHub", href: "https://github.com/anmol110923/verovault" }],
  },
  {
    name: "DePURA Kids relaunch",
    tag: "Project",
    text: "Commercial strategy case: segmentation, territory prioritization, a dashboard and a GTM plan (synthetic data).",
    links: [{ label: "GitHub", href: "https://github.com/anmol110923/depura_kids" }],
  },
];

export const skills = {
  Product: ["Product strategy", "Competitive research", "SKU & assortment planning", "Launch roadmaps", "PRDs", "Licensing & partnerships"],
  Build: ["AI-native apps", "Next.js / React", "Supabase", "Chrome extensions", "Chromium desktop", "Workflow automation"],
  Analytics: ["SQL", "Python", "BI dashboards", "Customer feedback analysis", "Commercial scenarios"],
};

// ---------------- Achievements ----------------
export const achievements: { result: string; event: string; note: string }[] = [
  { result: "2nd place", event: "Tata Elxsi TELIPORT", note: "College round at MAIT, team event" },
  { result: "3rd place", event: "Xcelerate Case Competition", note: "IIIT Naya Raipur, 48-hour team event, Feb 2026" },
  { result: "3rd place", event: "Pitch Your Idea Summit", note: "MAIT, with the startup concept Kisaan Setu" },
  { result: "Top 50 teams", event: "Faraway Hackathon", note: "Chandigarh University, with a team AI proctoring project" },
];

// ---------------- Voice tour ----------------
// Each step scrolls to `target` (an element id) and speaks `say`.
// Keep each line under ~400 characters so audio starts fast.
export type TourStep = { id: string; target: string; focus?: string; say: string };

export const tour: TourStep[] = [
  {
    id: "intro",
    target: "top",
    say: "Hi! I'll walk you through Kunwar Anmol Singh's work. Anmol builds products, both physical and digital. He figures out what to build, makes the product calls, ships it, and then works on getting people to use it. Here are a few things he's made.",
  },
  {
    id: "go24",
    target: "work",
    focus: "go24",
    say: "First, GO24. Anmol is an associate product manager there, working on a range of seventeen lunchbox SKUs. He ran competitor benchmarking and consumer research, and helped take five new SKUs to market, about one point seven five lakh units in the first production lots. The team's average rating went from four point three to four point seven.",
  },
  {
    id: "collegeindino",
    target: "work",
    focus: "collegeindino",
    say: "Next, CollegeInDino. Anmol started it to make study material easier to find. It turned into a learning platform, and then into MeraIPU, a product for IPU students with over six thousand resources. More than ten thousand learners have used it, and he coordinated a twenty-person team to run it.",
  },
  {
    id: "harry-potter",
    target: "work",
    focus: "harry-potter",
    say: "At GO24 he also worked on licensing: commercial discussions and product development for a twelve-SKU Harry Potter collection with Warner Bros, from colorways to packaging.",
  },
  {
    id: "o-paper",
    target: "work",
    focus: "o-paper",
    say: "On the growth side, at CrackNonTech he ran campus go-to-market across five-plus colleges, and took O-Paper, a question-paper platform, from idea to over a thousand paying users.",
  },
  {
    id: "valkyrie",
    target: "work",
    focus: "valkyrie",
    say: "And for fun, he built Valkyrie, a Chromium desktop browser with ad blocking and an on-device wellbeing tracker. It runs on Mac and Windows.",
  },
  {
    id: "outro",
    target: "contact",
    say: "That's the tour. If you have questions, ask Anmol dot A I. It knows his resume and projects. Or just reach out to him. Thanks for listening.",
  },
];

export const chatSuggestions = [
  "What did you do at GO24?",
  "What did you build at CollegeInDino?",
  "Which roles are you looking for?",
  "Tell me about MeraIPU",
];
