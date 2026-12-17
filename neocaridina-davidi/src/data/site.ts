/*
 * Everything the site says, in one place. Write-ups come from the old project pages;
 * anything marked PLACEHOLDER is waiting for real text.
 */

export type Media = { video: string; alt?: undefined } | { image: string; alt: string };

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  /** the accolade, shown in amber under the name when the project is open */
  award: string;
  /** where it was made */
  event: string;
  summary: string;
  media: Media[];
  links: { label: string; href: string }[];
  team: { name: string; href?: string }[];
  /** the FULL DETAILS write-up */
  story: { lede?: string; stack?: string[]; paragraphs: string[] };
};

export const PROJECTS: Project[] = [
  {
    slug: "lattice",
    name: "Lattice",
    tagline: "Grammarly for your reasoning",
    award: "Third Place",
    event: "College Hack #3 — DS+X Hackathon 2026",
    summary:
      "A Chrome extension that catches math and logic mistakes as you write in Google Docs, Overleaf and any text field. It treats a document like a program, tracing each claim’s dependencies so it can flag an error, everything built on it, and walk you back to the root cause with hints instead of answers.",
    media: [
      { video: "LimHm5GBM9k" },
      { image: "/lattice.png", alt: "Lattice flagging mistakes in a homework document" },
      { image: "/lattice2.png", alt: "Lattice explaining a mistake that follows from an earlier error" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/alandev05/Lattice" },
      { label: "Devpost", href: "https://devpost.com/software/lattice-yonz76" },
    ],
    team: [
      { name: "Eason Pan", href: "https://www.linkedin.com/in/eason-pan-048128260/" },
      { name: "Sissi Zhao", href: "https://www.linkedin.com/in/sissi-zhao-9bb267393/" },
    ],
    story: {
      lede: "If Grammarly can catch a typo the instant you make it, why can’t something catch a reasoning mistake?",
      stack: ["DistilBERT", "Claimify", "Claude"],
      paragraphs: [
        "A wrong variance gives a wrong standard deviation, which gives a wrong confidence interval, and by the time you notice, the damage has spread.",
        "Lattice flags erroneous statements and every statement built on top of them, so you can trace a failing chain back to its root cause. It gives hints, not answers.",
        "Hold Option (⌥) and click any statement to see its reasoning chain and step through it line by line, like a debugger for your reasoning.",
        "Under the hood, Lattice treats each document as a program. A DistilBERT model fine-tuned on Microsoft’s Claimify dataset finds the claims locally in about a tenth of a second.",
        "An interpreter walks the document top-down with lexical scoping, Claude judges each paragraph against that environment, and every check records its dependencies so edits only rerun what they affect, like a build system.",
        "We scrapped our first idea halfway through the hackathon and rebuilt from scratch. It was worth it: Lattice went on to place third at College Hack #3 at the DS+X Hackathon.",
      ],
    },
  },
  {
    slug: "remora",
    name: "Remora",
    tagline: "The solution to technical debt",
    award: "1st Place",
    event: "Google DeepMind × Breakthrough Ventures Hackathon at MIT",
    summary:
      "A codebase-driven learning tool that turns any GitHub repository into a structured, interactive curriculum: learning modules and quiz cards generated from the real source code, tailored to how you learn.",
    media: [{ video: "lMPWQxQqZMs" }],
    links: [{ label: "Website", href: "https://remoralabs.io/" }],
    team: [
      { name: "Sai Nellutla", href: "https://www.linkedin.com/in/saikn/" },
      { name: "Maximus Rome", href: "https://www.linkedin.com/in/maximusrome/" },
      { name: "Gigi Liu", href: "https://www.linkedin.com/in/gigiliuxiaoqing/" },
      { name: "Khai Xin Kuan", href: "https://www.linkedin.com/in/khaixinkuan/" },
    ],
    story: {
      lede: "AI makes you fast. Remora makes you good.",
      stack: ["Gemini"],
      paragraphs: [
        "Remora generates learning modules and quiz cards derived from real source code files tailored to the user’s learning goals and style, allowing users to actually build a genuine understanding of a codebase through hands-on experience.",
        "Users can practice relevant, dynamically generated Leetcode-style questions, complete with problem statement, input/output, constraints, test cases, and an option to either write syntactically correct code or pseudocode that contains correct intuition.",
        "Our highly optimized search and summarization algorithms leverage parallel Gemini calls to analyze and categorize the largest open-source repositories (Linux, Chromium, TensorFlow, etc.) in seconds, not minutes, and any repository is fair game.",
        "We had just about 8 hours to work on this, but we completed an MVP, demoed it on the biggest repos in the world, and already had customers by the end of the day.",
      ],
    },
  },
  {
    slug: "discerio",
    name: "discer.io",
    tagline: "It’s like Scratch, but for AI agents",
    award: "Best Use of Dedalus · YC × HackPrinceton Challenge",
    event: "HackPrinceton Fall 2025",
    summary: "An interactive platform that teaches agentic AI with guided experiential learning and a creative multiplayer game.",
    media: [{ video: "0r1ZjDX3WjM" }, { image: "/draft.jpg", alt: "Whiteboard sketch of the discer.io game loop" }],
    links: [
      { label: "Website", href: "https://www.discerio.tech/" },
      { label: "GitHub", href: "https://github.com/RomanSlack/Discerio" },
      { label: "Devpost", href: "https://devpost.com/software/discer-io" },
    ],
    team: [
      { name: "Lucas Kim", href: "https://www.linkedin.com/in/lucaskim65/" },
      { name: "Roman Slack", href: "https://www.linkedin.com/in/roman-slack-a91a6a266/" },
      { name: "Koushik Sarkar", href: "https://www.linkedin.com/in/koushik-sarkar-5280a3253/" },
    ],
    story: {
      lede: "“Discere”: to learn.",
      stack: ["Next.js", "Python", "Bun", "Snowflake", "Dedalus Labs", "DigitalOcean"],
      paragraphs: [
        "Agentic AI literacy is broken. Most people have heard of agents but few actually understand how to build them. There’s no accessible, game-like way to learn how multi-step reasoning, tool orchestration, and feedback loops come together to form a working agentic system. Current resources are either text-heavy or code-intensive, leaving beginners overwhelmed and disengaged.",
        "That’s why we built Discer.io, an educational MMO sandbox that lets players design, orchestrate, and deploy agentic AI workflows using drag-and-drop programming blocks and prompt-based commands. Think Scratch, but for agentic AI systems. It turns abstract AI workflows into tangible, interactive experiences. So instead of just reading about agents or watching demos, you’ll build your own, connect tools, set reasoning steps, and see the workflow come alive — all without writing a single line of code.",
        "We combined Next.js for the frontend, Python for the backend, and a custom tick-based simulation environment built using bun, to bring agent logic to life. The visual programming was powered by modular blocks linked to custom built AI reasoning modules. Also, we utilized SnowflakeSQL for robust log and data extraction, and deployed the services using Digital Ocean. We used Dedalus Labs for our agentic capabilities and MCP server hosting. Our agents may use any of a variety of models, including Grok, Gemini, Claude, and GPT.",
        "Balancing educational clarity with open-ended creativity was tough. We had to design a workflow system that feels like play yet mirrors real agentic reasoning. Furthermore, building an entire video game as one small component of a larger product, pushed us to think outside the box and solve problems with maximal efficiency.",
        "We learned how to visualize multi-step reasoning in real time, turning invisible thought chains into real, interactive systems. Thinking from the lens of an educational product also presented a unique opportunity to design an engaging curriculum and develop a service for people of all ages and backgrounds.",
      ],
    },
  },
  {
    slug: "capitalX",
    name: "capitalX",
    tagline: "AI-powered credit card optimization",
    award: "Best Use of Expo · Best Use of LLMs",
    event: "HackPrinceton Spring 2025",
    summary: "An AI-powered mobile platform that maximizes credit card rewards through intelligent card optimization.",
    media: [{ video: "w17OE9qXFHc" }],
    links: [
      { label: "Website", href: "https://capitalxtra.tech/" },
      { label: "GitHub", href: "https://github.com/ajagtapdev/capitalx" },
      { label: "Devpost", href: "https://devpost.com/software/capitalx" },
    ],
    team: [
      { name: "Lucas Kim", href: "https://www.linkedin.com/in/lucaskim65/" },
      { name: "Aarush Jagtap", href: "https://www.linkedin.com/in/aarushj/" },
      { name: "Aadit Krishna", href: "https://www.linkedin.com/in/aaditkrishna/" },
    ],
    story: {
      stack: ["React Native", "Expo", "Flask", "Gemini", "Cloud Vision", "Supabase", "Knot"],
      paragraphs: [
        "Credit card optimization is tedious. Many people juggle multiple cards but have no systematic way to maximize rewards, cashback, and benefits for each purchase. They’re left manually comparing cards, missing out on optimal rewards, and making suboptimal financial decisions. But what if there was an easy way?",
        "So we built CapitalX, an AI-driven mobile platform that intelligently optimizes every credit card transaction. It scans your cards, analyzes their benefits, and automatically recommends the best card for every purchase. Instead of manually comparing rewards or guessing which card to use, simply take a photo of your card which is stored securely in our app, then shop normally. You can let our fine-tuned Gemma-27B model ensure every swipe maximizes your financial returns.",
        "To build this, we combined React Native and Expo for a seamless cross-platform mobile experience, Flask for a robust Python backend, and Google’s Gemini AI models (Gemini 1.5 Flash, Gemini 2.0 Flash with Google Search) to power intelligent card identification and recommendation. The vision capabilities leverage Google Cloud Vision API for secure card scanning and digitization. We also integrated Supabase for secure user authentication and card storage, Knot TransactionLink API for seamless payment processing, and deployed our backend services on Render.",
      ],
    },
  },
  {
    slug: "donor-uplift",
    name: "Donor Uplift",
    tagline: "Donor management and engagement",
    award: "1st Place — Highest Operating Surplus",
    event: "SAS Hackathon 2025",
    summary: "A platform for donor management and engagement.",
    media: [{ image: "/du.png", alt: "The donor dataset Donor Uplift works from" }],
    links: [],
    team: [],
    story: {
      stack: ["pandas", "scikit-learn", "XGBoost"],
      paragraphs: [
        "PLACEHOLDER: what the challenge asked for, and why contacting everyone loses money.",
        "Used Python libraries pandas, scikit‑learn, XGBoost for the modeling core, a T‑Learner uplift design for causal effect estimation, and a profit optimization layer to turn lift into a ranked contact policy that maximizes surplus. The preprocessing was powered by a ColumnTransformer (one‑hot Education/Woman, numeric passthrough), linked to calibrated per‑arm XGBoost classifiers with class‑imbalance weighting and early stopping for stability.",
        "PLACEHOLDER: the winning surplus, and what you would do next.",
      ],
    },
  },
];

export type Role = {
  slug: string;
  org: string;
  role: string;
  place: string;
  dates: string;
  /** start and end as decimal years, for the branch graph; end is null while it is still going */
  from: number;
  to: number | null;
  /** the branch this grew out of and merged back into: another role's slug, or main (life) by default */
  parent?: string;
  /** the parent branch is on hold while this runs (drawn dashed): a summer internship away from classes */
  away?: boolean;
  bullets: string[];
  /** coursework by semester, newest first: CS-related only, labs and seminars folded into their course */
  terms?: { term: string; courses: { code: string; title: string; instructors?: string[] }[] }[];
};

/** newest first */
export const EXPERIENCE: Role[] = [
  {
    slug: "amazon",
    org: "Amazon",
    role: "Software Development Engineer Intern",
    place: "Seattle, WA",
    dates: "Jun – Aug 2026",
    from: 2026.42,
    to: 2026.63,
    parent: "northeastern",
    away: true,
    bullets: [
      "Automated multi-week performance investigations by building perf-investigator, an AI agent that takes a Fire Tablet Launcher regression from two APK builds to a validated fix.",
      "Designed an evidence-first diagnosis loop that decomposes each regression into its contributing source commits, attributing every delta to the responsible code change and proving it with targeted fix probing.",
      "Enabled agent self-improvement by building a retrospective loop that utilizes past investigation outcomes to guide hypotheses and turns process lessons into engineer-approved edits to the agent’s own skills.",
      "Improved WarmStartFluidity from 82.43% to 90.05% and cut WarmStart latency 55% (3,590 ms → 1,628 ms).",
    ],
  },
  {
    slug: "ceed",
    org: "Ceed CRM",
    role: "Co-Founder",
    place: "Cambridge, MA",
    dates: "Sep 2025 – Jun 2026",
    from: 2025.67,
    to: 2026.42,
    parent: "northeastern",
    bullets: [
      "Cut nonprofit time on manual work by 60% by building an AI agent with 50+ tools spanning donor analytics, grant drafting, and data cleanup, surfacing the evidence behind every suggested action before approval.",
      "Drove 2.5x donor retention by building a next-best-action engine that pairs giving history with a fault-tolerant enrichment pipeline (People Data Labs, Bright Data, LLM synthesis) to rank who to contact and why.",
      "Converted 2 of 2 pilot partners into paying customers by running isolated pilot and production environments with staged promotion, shipping customer-reported fixes to pilots first.",
    ],
  },
  {
    slug: "peer-global",
    org: "Peer Global",
    role: "Software Developer Intern",
    place: "Newport Beach, CA",
    dates: "Jun – Aug 2025",
    from: 2025.42,
    to: 2025.63,
    parent: "northeastern",
    away: true,
    bullets: [
      "Architected agentic chat workflows and a testing platform (React, Flask, MongoDB) with a 3-tier, multi-persona, modular real-time conversation engine for a consumer app serving 1.2 million+ users.",
      "Built a dynamic prompt-engineering system with context-depth scaling and placeholder matching across personas.",
    ],
  },
  {
    slug: "northeastern",
    org: "Northeastern",
    role: "B.S. Computer Science · 3.5 GPA",
    place: "Boston, MA",
    dates: "Sep 2023 – Dec 2026",
    from: 2023.67,
    to: 2026.92,
    bullets: [],
    terms: [
      {
        term: "Fall 2026",
        courses: [
          { code: "CS 4220", title: "Information Retrieval", instructors: ["David Smith"] },
          { code: "CS 4400", title: "Programming Languages", instructors: ["Joshua Gancher"] },
          { code: "CS 4550", title: "Web Development", instructors: ["Jose Annunziato"] },
        ],
      },
      {
        term: "Fall 2025",
        courses: [
          { code: "CS 4535", title: "Industry Practicum", instructors: ["Mark Fontenot", "Wendy Truran"] },
          { code: "CS 4700", title: "Network Fundamentals", instructors: ["Alden Jackson"] },
          { code: "EECE 2310", title: "Digital Design & Computer Architecture", instructors: ["John Kimani"] },
        ],
      },
      {
        term: "Summer 2025",
        courses: [{ code: "CS 3520", title: "Programming in C++", instructors: ["Adeel Bhutta"] }],
      },
      {
        term: "Spring 2025",
        courses: [
          { code: "CS 2800", title: "Logic & Computation", instructors: ["Joshua Gancher"] },
          { code: "CS 3650", title: "Computer Systems", instructors: ["Peter Desnoyers"] },
          { code: "CS 3800", title: "Theory of Computation", instructors: ["Walter Schnyder"] },
        ],
      },
      {
        term: "Fall 2024",
        courses: [
          { code: "CS 3000", title: "Algorithms & Data", instructors: ["Akshar Varma"] },
          { code: "CS 3500", title: "Object-Oriented Design", instructors: ["Lucia Nunez"] },
          { code: "CY 2550", title: "Foundations of Cybersecurity", instructors: ["Abhi Shelat"] },
          { code: "DS 3000", title: "Foundations of Data Science", instructors: ["Eric Gerber"] },
        ],
      },
      {
        term: "Spring 2024",
        courses: [{ code: "CS 2510", title: "Fundamentals of Computer Science 2", instructors: ["Nate Derbinsky", "Benjamin Hescott"] }],
      },
      {
        term: "Fall 2023",
        courses: [
          { code: "CS 1800", title: "Discrete Structures", instructors: ["Matt Higger"] },
          { code: "CS 2500", title: "Fundamentals of Computer Science 1", instructors: ["Nate Derbinsky"] },
        ],
      },
    ],
  },
];

export const ABOUT = {
  paragraphs: [
  "I'm Alan, a fourth-year Computer Science student at Northeastern. I love to bring perspective into old problems, crafting fast and reliable solutions. Most recently at Amazon, I built an AI agent that automated (what was previously multi-week) performance investigations and helped to redefine our team's standards for agentic workflows, including how we defined and engineered agent context.",
  "At my first hackathon, HackBrown, I watched small teams sprint to turn ideas into working products in a single weekend. It changed my perspective on how much an individual could achieve, and I've carried that mindset into every day since, approaching problems with urgency and belief in its success.",
  "Outside of engineering, I'm a competitor at heart. In high school, I won state titles in hurdles and long jump, earned All-American honors twice, and held multiple school records. That same drive follows me everywhere, from reaching Radiant in Valorant to climbing multiple V6 boulders to teaching myself to backflip in a day. I love chasing the nth level, and the discipline and lessons I learn shape everything I do."
],
  links: [
    { label: "Email", href: "mailto:alandnguyen1@gmail.com" },
    { label: "GitHub", href: "https://github.com/alandev05" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/alandoannguyen/" },
    { label: "Resume", href: "/files/alan_nguyen_resume.pdf" },
  ],
};

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);
export const roleBySlug = (slug: string) => EXPERIENCE.find((r) => r.slug === slug);

/* the About photo, and the part of it to show (fractions of the photo): me on the floor with the laptop, not the empty desk */
export const PORTRAIT = { src: "/about.jpg", alt: "A photo of me working at a hackathon :)", crop: { x: 0.04, y: 0.15, w: 0.72, h: 0.85 } };
