export type SectionId =
  | "hero"
  | "projects"
  | "about"
  | "stack"
  | "experience"
  | "services"
  | "process"
  | "github"
  | "achievements"
  | "contact";

export interface SectionMeta {
  id: SectionId;
  order: string;
  label: string;
  priority: "Essential" | "High" | "Medium";
}

export const PROFILE = {
  name: "Kaifi Ansari",
  brand: "kaifi.dev",
  role: "Software Engineer",
  location: "Lucknow, Uttar Pradesh, India",
  email: "ansari.kaifi7348@gmail.com",
  githubUsername: "kibutsuji-muzan",
  githubUrl: "https://github.com/kibutsuji-muzan",
  summary:
    "Software Engineer with hands-on experience developing Flutter applications, Python solutions, REST APIs, and startup products. Focused on scalable mobile architecture, reusable Flutter packages, backend integrations, and AI workflows.",
};

export const DEFAULT_SECTION_ORDER: SectionMeta[] = [
  { id: "hero", order: "01", label: "Hero", priority: "Essential" },
  { id: "projects", order: "02", label: "Featured Projects", priority: "Essential" },
  { id: "about", order: "03", label: "About Me", priority: "Essential" },
  { id: "stack", order: "04", label: "Tech Stack", priority: "Essential" },
  { id: "experience", order: "05", label: "Experience", priority: "Essential" },
  { id: "services", order: "06", label: "Services", priority: "High" },
  { id: "process", order: "07", label: "Development Process", priority: "Medium" },
  { id: "github", order: "08", label: "GitHub & Open Source", priority: "High" },
  { id: "achievements", order: "09", label: "Achievements", priority: "Medium" },
  { id: "contact", order: "10", label: "Contact", priority: "Essential" },
];

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  websiteUrl?: string;
  playStoreUrl?: string;
  repoUrl?: string;
  repoSlug?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "story-editor",
    title: "Story Editor Package",
    category: "Flutter Package",
    summary:
      "Designed and developed a reusable Flutter package for story creation and media editing with text overlays, transformations, gesture controls, and plugin-based architecture.",
    architecture:
      "Modular Flutter package built around Matrix4 gesture transformations, extensible layer plugins, and decoupled media export workflows so host apps can embed story editing with minimal boilerplate.",
    highlights: ["Plugin-based architecture", "Matrix4 gesture controls", "Reusable Dart package"],
    stack: ["Flutter", "Dart", "Matrix4 Gestures", "State Management"],
    repoUrl: "https://github.com/kibutsuji-muzan/story_editor",
    repoSlug: "kibutsuji-muzan/story_editor",
  },
  {
    id: "nyaybhakt",
    title: "NyayBhakt",
    category: "Flutter + Offline Legal OS",
    summary:
      "Offline-first Indian Bare Acts mobile app and Chamber OS workspace indexing 18,869+ statutes with instant IPC-to-BNS crosswalks and sub-millisecond SQLite FTS5 search.",
    architecture:
      "Local-first Flutter and SQLite FTS5 WAL engine engineered for zero-reception courtroom use, paired with deterministic IPC/CrPC/IEA to BNS/BNSS/BSA statutory crosswalks and Chamber OS matter tracking.",
    highlights: ["18,869+ offline statutes", "SQLite FTS5 search", "IPC to BNS converter"],
    stack: ["Flutter", "Dart", "SQLite FTS5", "Offline-First"],
    websiteUrl: "https://nyaybhakt.com",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.ank3r.nyayapath",
  },
  {
    id: "ansaroud",
    title: "AnsarOud",
    category: "E-Commerce + Mobile",
    summary:
      "Artisanal Lucknow perfumery platform featuring a custom discovery coffret builder, interactive olfactory fingerprint spectrum, and mobile companion app.",
    architecture:
      "Full-stack commerce storefront and Flutter client (`demo-ansaroud` + `demo-ansaroud-api`) supporting bespoke 10ml coffret bundling, chromatographic scent timelines, and catalog APIs.",
    highlights: ["Custom coffret builder", "Olfactory spectrum UI", "Storefront + API"],
    stack: ["Next.js", "Flutter", "TypeScript", "REST APIs"],
    websiteUrl: "https://ansaroud.com",
    repoUrl: "https://github.com/kibutsuji-muzan/demo-ansaroud",
    repoSlug: "kibutsuji-muzan/demo-ansaroud",
  },
  {
    id: "wallzify",
    title: "Wallzify",
    category: "Flutter App",
    summary:
      "Developed a wallpaper application focused on rendering performance, responsive content browsing, and fluid mobile user experience.",
    architecture:
      "Built in Flutter with optimized image caching, lazy-loaded media grids, and clean state separation for smooth scroll performance.",
    highlights: ["Image cache pipeline", "Smooth grid browsing", "Flutter UI"],
    stack: ["Flutter", "Dart", "REST APIs", "JSON"],
    repoUrl: "https://github.com/kibutsuji-muzan/wallzify",
    repoSlug: "kibutsuji-muzan/wallzify",
  },
  {
    id: "ecommerce-platform",
    title: "Perfume & Clothing E-Commerce App",
    category: "In Development",
    summary:
      "Currently developing an e-commerce platform with product catalog management, user interactions, and scalable full-stack architecture.",
    architecture:
      "Designed around modular catalog schemas, authenticated user sessions, cart state management, and RESTful inventory endpoints.",
    highlights: ["Catalog management", "User interactions", "Scalable architecture"],
    stack: ["Next.js", "TypeScript", "Laravel", "PHP"],
    repoUrl: "https://github.com/kibutsuji-muzan/scarveskingdom",
    repoSlug: "kibutsuji-muzan/scarveskingdom",
  },
];

export interface StackTile {
  id: string;
  layer: "Mobile & UI" | "Backend & APIs" | "Tools & Concepts";
  title: string;
  tools: string[];
  detail: string;
  span: "wide" | "standard";
  accent?: boolean;
}

export const STACK_TILES: StackTile[] = [
  {
    id: "mobile-frameworks",
    layer: "Mobile & UI",
    title: "Flutter & Cross-Platform UI",
    tools: ["Flutter", "Dart", "State Management", "Package Development", "Matrix4 Gestures"],
    detail: "Scalable mobile apps, custom gesture editors, and reusable Flutter package architecture.",
    span: "standard",
    accent: true,
  },
  {
    id: "web-frameworks",
    layer: "Mobile & UI",
    title: "Web Frameworks & Markup",
    tools: ["Next.js", "TypeScript", "JavaScript", "HTML", "CSS"],
    detail: "Modern responsive web interfaces and production frontend components.",
    span: "standard",
  },
  {
    id: "backend-langs",
    layer: "Backend & APIs",
    title: "Python & PHP Backends",
    tools: ["Python", "Laravel", "PHP", "Django", "JSON"],
    detail: "Server-side business logic, authentication flows, and structured data pipelines.",
    span: "standard",
  },
  {
    id: "api-architecture",
    layer: "Backend & APIs",
    title: "REST APIs & AI Integration",
    tools: ["REST APIs", "Authentication", "API Integration", "AI Integration", "Software Architecture"],
    detail: "Designing, securing, and integrating production APIs for web, mobile, and AI matching workflows.",
    span: "wide",
  },
  {
    id: "dev-tooling",
    layer: "Tools & Concepts",
    title: "Engineering Workflow & Tooling",
    tools: ["Git", "GitHub", "Android Studio", "VS Code", "Postman"],
    detail: "Version-controlled delivery, API verification, and cross-platform debugging across IDEs.",
    span: "wide",
  },
];

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  stack: string[];
  scopeBreakdown: { label: string; pct: number }[];
  highlights: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "onlinedekho",
    period: "Senior Role",
    role: "Senior Developer",
    company: "OnlineDekho",
    location: "India",
    summary:
      "Developed and maintained production software applications across frontend, backend, and mobile stacks while collaborating closely with product teams.",
    stack: ["Flutter", "REST APIs", "Backend Services", "Production Web"],
    scopeBreakdown: [
      { label: "Mobile & Frontend", pct: 45 },
      { label: "REST APIs & Backend", pct: 35 },
      { label: "Architecture & Ops", pct: 20 },
    ],
    highlights: [
      "Developed and maintained production software applications",
      "Worked across frontend, backend, and mobile application development",
      "Designed and integrated REST APIs for core business workflows",
      "Collaborated with product teams on architecture, debugging, optimization, and deployment",
    ],
  },
  {
    id: "open-source-packages",
    period: "2020 - Present",
    role: "Mobile & Full-Stack Builder",
    company: "GitHub / Open Source",
    location: "github.com/kibutsuji-muzan",
    summary:
      "Published 16 public repositories spanning reusable Flutter packages, Django & Laravel APIs, Python utilities, and Next.js applications.",
    stack: ["Dart Packages", "Matrix4", "Python / Django", "Laravel", "Next.js"],
    scopeBreakdown: [
      { label: "Flutter SDKs & Apps", pct: 50 },
      { label: "Python & PHP APIs", pct: 30 },
      { label: "Next.js & Prototypes", pct: 20 },
    ],
    highlights: [
      "Authored reusable Flutter story editor and Matrix4 gesture detection packages",
      "Built vendor mobile clients and Laravel API integrations for commerce workflows",
      "Created Python and Next.js prototypes across learning systems and REST services",
    ],
  },
  {
    id: "education-btech",
    period: "Education",
    role: "Bachelor of Technology (B.Tech) - Incomplete",
    company: "Self-Directed Engineering",
    location: "Lucknow, Uttar Pradesh",
    summary:
      "Focused on practical software engineering, real-world product delivery, and continuous self-directed learning across mobile and backend systems.",
    stack: ["Flutter", "Python", "System Design", "API Architecture"],
    scopeBreakdown: [
      { label: "Shipped Production Apps", pct: 65 },
      { label: "Systems & CS Fundamentals", pct: 35 },
    ],
    highlights: [
      "Shipped production startup applications instead of staying purely theoretical",
      "Hands-on mastery of cross-platform architecture, state management, and APIs",
    ],
  },
];

export interface ServiceItem {
  id: string;
  title: string;
  deliverable: string;
  description: string;
  focus: string;
  highlight?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: "flutter-apps",
    title: "Flutter App Engineering",
    deliverable: "iOS & Android",
    description:
      "Production-ready Flutter applications with clean state management, smooth media rendering, and responsive UI components.",
    focus: "Mobile Architecture",
  },
  {
    id: "flutter-packages",
    title: "Reusable Package Design",
    deliverable: "Plugin Architecture",
    description:
      "Modular Dart and Flutter packages featuring gesture controls, transformations, and extensible hooks for product teams.",
    focus: "Core Strength",
    highlight: true,
  },
  {
    id: "python-apis",
    title: "Python & REST APIs",
    deliverable: "Auth + JSON Flows",
    description:
      "Reliable REST API design, authentication pipelines, and third-party API integrations built for business workflows.",
    focus: "Backend Systems",
  },
  {
    id: "ai-workflows",
    title: "AI Workflow Integration",
    deliverable: "Matching & Logic",
    description:
      "Connecting intelligent matching, automated workflows, and modern Python or Next.js backends into usable products.",
    focus: "AI & Product",
  },
  {
    id: "fullstack-web",
    title: "Full-Stack Web Builds",
    deliverable: "Next.js & Laravel",
    description:
      "End-to-end web dashboards, catalogs, and e-commerce interfaces built with Next.js, TypeScript, and Laravel.",
    focus: "Web Delivery",
  },
];

export interface ProcessBeat {
  id: string;
  verb: string;
  summary: string;
  artifact: string;
  codeSnippet: string;
}

export const PROCESS_BEATS: ProcessBeat[] = [
  {
    id: "discover",
    verb: "Discover",
    summary:
      "Clarify product workflows, API boundaries, and platform targets across mobile, web, and backend layers.",
    artifact: "Workflow & API Contract",
    codeSnippet: "scope = { platforms: ['Flutter', 'Next.js'], api: 'REST/JSON' }",
  },
  {
    id: "architect",
    verb: "Architect",
    summary:
      "Structure clean state management, reusable package interfaces, and authenticated data models before scaling features.",
    artifact: "Package & Schema Design",
    codeSnippet: "abstract class EditorPlugin { Widget buildLayer(LayerState s); }",
  },
  {
    id: "integrate",
    verb: "Integrate",
    summary:
      "Wire Flutter and web UIs cleanly to Python or Laravel REST endpoints, verifying contracts with Postman and tests.",
    artifact: "Verified REST Endpoints",
    codeSnippet: "POST /api/v1/bookings -> 201 Created { status: 'confirmed' }",
  },
  {
    id: "ship",
    verb: "Ship",
    summary:
      "Debug edge cases, optimize rendering and payload sizes, and deploy reliable releases in rapid startup cycles.",
    artifact: "Production Release",
    codeSnippet: "flutter build --release && git push origin main",
  },
];

export interface AchievementCard {
  id: string;
  tag: string;
  badge: string;
  title: string;
  detail: string;
}

export const ACHIEVEMENTS_DECK: AchievementCard[] = [
  {
    id: "prod-flutter",
    tag: "MOBILE",
    badge: "PRODUCTION APPS",
    title: "Multiple Production Flutter Apps",
    detail:
      "Built and maintained scalable, user-facing Flutter mobile applications across vendor commerce, printing, and media.",
  },
  {
    id: "pkg-arch",
    tag: "PACKAGES",
    badge: "REUSABLE ARCHITECTURE",
    title: "Flutter Package Architecture",
    detail:
      "Created plugin-based Flutter package architecture for story editing, Matrix4 gesture transformations, and media workflows.",
  },
  {
    id: "rest-apis",
    tag: "BACKEND",
    badge: "API INTEGRATION",
    title: "End-to-End REST API Delivery",
    detail:
      "Designed and integrated numerous REST APIs handling authentication, JSON data contracts, and business workflows.",
  },
  {
    id: "startup-velocity",
    tag: "DELIVERY",
    badge: "STARTUP CYCLES",
    title: "Rapid Cross-Functional Delivery",
    detail:
      "Delivered production features across mobile, backend, and web technologies inside fast-moving startup environments.",
  },
];

export const VERIFIED_MILESTONES = [
  {
    title: "Production Flutter Applications",
    detail: "Shipped consumer and vendor apps focused on responsiveness and clean UX.",
  },
  {
    title: "Reusable Package Architecture",
    detail: "Engineered extensible Dart/Flutter packages with gesture and plugin layers.",
  },
  {
    title: "REST API Design & Integration",
    detail: "Built and wired authenticated backend workflows across Python and Laravel.",
  },
  {
    title: "Cross-Functional Startup Experience",
    detail: "Operated across mobile, backend, and Next.js web stacks from architecture to deploy.",
  },
];
