// All portfolio copy lives here. Edit this file to update the site,
// the voice tour script and Anmol.ai's knowledge in one place.
//
// Items marked `verify: true` came from the content pack's
// "confirm before publishing" list — check them before going live.

export const profile = {
  name: "Kunwar Anmol Singh",
  shortName: "Anmol",
  role: "Product builder",
  location: "Delhi, India",
  headline: "I turn ideas into products people actually use.",
  supporting:
    "Product, growth and technology. I've built AI-powered software, grown student platforms, launched consumer products and worked across the product lifecycle — from understanding a problem to shipping a solution.",
  about:
    "I'm a product builder who enjoys turning ambiguous problems into products people can use. At GO24 Bottles, I worked across a 17-SKU lunchbox portfolio, helped take five new SKUs to market and contributed to product strategy, packaging and licensing work. I also founded CollegeInDino, an EdTech initiative that grew into a wider ecosystem of academic products, including MeraIPU. Along the way, I've worked on campus growth, product launches and independent software projects.",
  education: "B.Tech, Electronics and Communication Engineering — MAIT, Delhi (2027)",
  // TODO: fill these in. Empty values are hidden on the site.
  links: {
    email: "kunwaranmolsingh2005@gmail.com",
    linkedin: "https://linkedin.com/in/kunwar-anmol",
    github: "https://github.com/anmol110923",
    instagram: "https://instagram.com/anmol.dmg",
    youtube: "https://youtube.com/@collegeindino",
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
    summary: "Worked with the development team to design and implement software solutions for robotics applications.",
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
  confidential?: string;
};

export const featured: Project[] = [
  {
    id: "go24",
    index: "01",
    title: "GO24 product strategy",
    kicker: "Consumer products · Associate Product Manager",
    oneLine:
      "Managed lifecycle and category strategy across a 17-SKU lunchbox portfolio and helped launch five new SKUs.",
    role: "Associate Product Manager (previously Product Development Intern), GO24 | Pexpo",
    period: "Jul 2026 – Present",
    bullets: [
      "Ran competitive benchmarking and consumer research, turning findings into 5+ product and packaging concepts.",
      "Took five new SKUs through commercialization — roughly 1.75 lakh units across initial production lots.",
      "Revamped packaging across the category and introduced premium packaging for limited editions.",
      "Steel X Pro: benchmarked Falcon's steel range and recommended a Compact / Duo / Trio starting assortment.",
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
    index: "02",
    title: "CollegeInDino → MeraIPU",
    kicker: "EdTech · Founder & product builder",
    oneLine:
      "Founded CollegeInDino, an EdTech initiative serving 10,000+ learners, and built MeraIPU as its focused product for GGSIPU students.",
    role: "Founder & Product Builder",
    bullets: [
      "Started as an effort to make academic resources easier for students to reach.",
      "Grew into a resource platform with LMS capabilities — course hosting, content distribution, learning workflows — on Supabase.",
      "Built MeraIPU for the IPU community: 6,000+ academic resources, deadline and attendance tools.",
      "Coordinated a 20-member team across platform operations, content validation and UX.",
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
    index: "03",
    title: "GO24 × Harry Potter",
    kicker: "Licensed product development",
    oneLine:
      "Worked on commercial discussions and product development for a 12-SKU Harry Potter collection with Warner Bros.",
    role: "Associate Product Manager, GO24",
    bullets: [
      "Commercial conversations and licensing discussions with IP owners.",
      "SKU and colorway recommendations, packaging direction and artwork-approval preparation.",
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
    index: "04",
    title: "CrackNonTech / O‑Paper",
    kicker: "Growth & GTM · Product Growth Intern",
    oneLine:
      "Ran campus expansion across 5+ colleges and took O-Paper, a question-paper platform, to 1,000+ paying users.",
    role: "Product Growth Intern, CrackNonTech",
    period: "Jan 2026 – Jun 2026",
    bullets: [
      "Campus GTM across 5+ colleges, generating 1,000+ leads.",
      "Contributed to a 40% increase in user acquisition.",
      "Took O-Paper from ideation and feature definition through launch.",
    ],
    metrics: [
      { value: "10,000+", label: "students onboarded" },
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
      "A Chromium desktop browser with extension support, ad and tracker blocking and an on-device wellbeing tracker.",
    role: "Builder",
    bullets: [
      "Extension support and built-in ad/tracker blocking.",
      "On-device wellbeing tracker — usage data stays on the machine.",
      "v0.2.0 ships macOS and Windows builds.",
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
  { title: "Kisaan Setu", text: "Startup concept — third prize at the Pitch Your Idea Summit." },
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
    text: "An EdTech and academic-resource platform with LMS capabilities on Supabase. Grew into MeraIPU, a focused product for GGSIPU students, run by a 20-member team.",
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

// ---------------- Voice tour ----------------
// Each step scrolls to `target` (an element id) and speaks `say`.
// Keep each line under ~400 characters so audio starts fast.
export type TourStep = { id: string; target: string; focus?: string; say: string };

export const tour: TourStep[] = [
  {
    id: "intro",
    target: "top",
    say: "Hi, welcome. I'm the guide to Kunwar Anmol Singh's work. Anmol is a product builder who moves between physical and digital products: he researches what to build, makes the product calls, ships, and then helps the product find its users. Let me show you a few things he's made.",
  },
  {
    id: "go24",
    target: "work",
    focus: "go24",
    say: "First, GO24. As an associate product manager, Anmol worked across a seventeen-SKU lunchbox portfolio. He ran competitive benchmarking and consumer research, and helped take five new SKUs to market, around one point seven five lakh units in the first production lots. The team's average rating moved from four point three to four point seven.",
  },
  {
    id: "collegeindino",
    target: "work",
    focus: "collegeindino",
    say: "This one is a story of evolution. CollegeInDino started as a way to make academic resources easier to find, grew into a learning platform, and then Anmol built MeraIPU, a focused product for IPU students with over six thousand resources. Across the ecosystem it has served more than ten thousand learners, run by a twenty-member team he coordinated.",
  },
  {
    id: "harry-potter",
    target: "work",
    focus: "harry-potter",
    say: "At GO24 he also worked on licensing: commercial discussions and product development for a twelve-SKU Harry Potter collection with Warner Bros, from colorways to packaging direction.",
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
    say: "And for fun, he built Valkyrie, a Chromium desktop browser with ad blocking and an on-device wellbeing tracker, available for Mac and Windows.",
  },
  {
    id: "outro",
    target: "contact",
    say: "That's the tour. If you have a question, ask Anmol dot A I, it knows his resume and projects. Or reach out to him directly. Thanks for listening.",
  },
];

export const chatSuggestions = [
  "What did you do at GO24?",
  "What did you build at CollegeInDino?",
  "Which roles are you looking for?",
  "Tell me about MeraIPU",
];
