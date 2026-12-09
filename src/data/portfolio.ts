export interface CaseStudyState {
  label: string;
  headline: string;
  note: string;
}

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  affiliation: string;
  role: string;
  year: string;
  impact: string;
  shortLine: string;
  tradeoffShort: string;
  problemShort: string;
  image: string;
  imageAlt: string;
  liveUrl?: string;
  liveLabel?: string;
  caseStudyUrl?: string;
  caseStudyLabel?: string;
  summary: string;
  context: string;
  problem: string;
  approach: string;
  decisions: string[];
  outcomes: string[];
  tags: string[];
  uxStates: [CaseStudyState, CaseStudyState];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  note: string;
  highlights: string[];
}

export const PROFILE = {
  brand: 'LOGESWAR S',
  role: 'Product Designer',
  experience: '2+ Years Experience',
  focusCategories: 'SaaS & B2C Products',
  currentCompany: 'Cloudrevel Innovations',
  headline: 'Complex flows, made effortless.',
  statement:
    'UX/UI & Product Designer in Chennai with 2+ years of experience crafting SaaS and B2C products — turning user flows, Figma systems, and edge states into intuitive interfaces.',
  about:
    '2+ years designing SaaS and B2C web and mobile products across Cloudrevel Innovations, Brain Quest, and Diggaj Coder — focused on clear flows, accessibility, and clean dev handoff.',
  location: 'Chennai, IN',
  availability: 'Open to UX & Product Designer roles',
  email: 'logeswar246@gmail.com',
  phone: '+91 8838531507',
  portrait: '/images/logeswar%20potrait.png',
  resumeLocal: 'https://drive.google.com/file/d/1SqA2yD0B1Lrn0SVfclrLQivc7LWxDgYQ/view?usp=sharing',
  metrics: [
    { value: '2+ Yrs', label: 'SaaS & B2C Product Design' },
    { value: '+15%', label: 'Core Flow Engagement' },
    { value: '+20%', label: 'Task Completion Lift' },
    { value: '5+ MVPs', label: 'Shipped Across Sprints' },
  ],
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/logeswar-s-858108289/' },
    { label: 'Medium', href: 'https://medium.com/@logesvolley07' },
    { label: 'Behance', href: 'https://www.behance.net/LOGESWAR' },
  ],
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'spacira',
    index: '01',
    title: 'Spacira',
    subtitle: 'AI-Powered Property Management Platform',
    category: 'PropTech SaaS',
    affiliation: 'Cloudrevel Innovations',
    role: 'Product Designer',
    year: '2025 — 2026',
    impact: '+15% engagement · Variable token system',
    shortLine: 'Unifying rent rolls, repairs, and lease tracking across owner and tenant apps.',
    problemShort: 'Multi-role finance tables overwhelmed users on empty and error states.',
    tradeoffShort: 'Prioritized daily actions upfront; kept deep ledger exports one layer down.',
    image: '/images/Spacira%20cover.png',
    imageAlt: 'Spacira AI property management platform displayed on a dark architectural plinth',
    liveUrl: 'https://spacira.com/',
    liveLabel: 'spacira.com',
    summary:
      'One property hub separating owner portfolio oversight from fast, frustration-free tenant utilities.',
    context:
      'Property teams were stitching together spreadsheets, UPI payment links, and endless chat threads just to track rent and repairs. At Cloudrevel Innovations, I shaped both the web and mobile product experience end to end.',
    problem:
      'Accountants and owners drowned in nested ledgers, while everyday tenant screens fell apart on unhappy paths — zero-result searches, stacked table filters, and failed rent callbacks.',
    approach:
      'Split executive portfolio clarity from one-tap tenant utilities, backing every screen across web and mobile with a shared Figma variable system stress-tested on empty and error states.',
    decisions: [
      'Put urgent arrears, occupancy health, and open repairs on screen one while nesting deep ledger exports one click down.',
      'Prototyped every failure path — stalled rent payments, zero-result searches, and filter collisions — before engineering handoff.',
      'Authored a semantic Figma token library for color, spacing, and typography shared across web and mobile releases.',
    ],
    outcomes: [
      '+15% lift in core flow engagement after field-informed hierarchy changes',
      'Shipped web and mobile MVPs predictably across tight sprint cycles',
      'Adopted one shared variable library across 5+ cross-domain products',
    ],
    tags: ['Product Design', 'Design Systems', 'Figma Tokens', 'Web & Mobile'],
    uxStates: [
      {
        label: 'Owner Lens',
        headline: 'Rent Roll & Arrears Without Ledger Noise',
        note: 'Surfaces occupancy pulse, late rent, and pending approvals immediately — keeping multi-sheet accounting one click away.',
      },
      {
        label: 'Tenant Lens',
        headline: 'One-Tap Rent & Guided Repair Reporting',
        note: 'Strips back-office jargon down to next rent due, instant receipts, and photo-first maintenance requests.',
      },
    ],
  },
  {
    id: 'diverge-ai',
    index: '02',
    title: 'Diverge AI',
    subtitle: 'Lateral Thinking Trainer powered by Gemini 2.5',
    category: 'AI Product',
    affiliation: 'Independent Build',
    role: 'Product Designer & Builder',
    year: '2026',
    impact: '<5s onboarding · <900ms Gemini JSON scoring',
    shortLine: 'Turning a 1967 creativity test into a <5s sprint graded by Gemini 2.5.',
    problemShort: 'Brain apps only check memory; mid-sprint AI critique kills divergent flow.',
    tradeoffShort: 'Deferred AI scoring until the buzzer so raw ideas stay uncensored.',
    image: '/images/Diverge%20Cover.png',
    imageAlt: 'Diverge AI brain trainer screen showing sprint duration selector and Ceramic Coffee Mug prompt',
    liveUrl: 'https://diverge-ai-psi.vercel.app/',
    liveLabel: 'diverge-ai-psi.vercel.app',
    summary:
      'Turning Guilford’s 1967 Alternative Uses test into a fast ideation sprint graded transparently by Gemini 2.5.',
    context:
      'Brain-training apps mostly test short-term recall because judging unexpected, lateral thinking always required human evaluators.',
    problem:
      'Showing live AI commentary while someone brainstorms makes them edit themselves mid-thought. How do you score Fluency, Flexibility, and Originality without breaking flow?',
    approach:
      'Cleared everything before the prompt — zero login gate, a quiet inline countdown, and Enter-to-log idea chips — holding Gemini 2.5’s structured rubric until the sprint finishes.',
    decisions: [
      'Kept AI feedback muted during the sprint so wild, half-formed ideas stay uncensored.',
      'Replaced opaque point scores with crisp Utilitarian vs. Lateral badges after completion.',
      'Locked Gemini 2.5 Flash to strict native JSON at temperature 0.2 responding under 900ms.',
    ],
    outcomes: [
      'Landing to active sprint in under 5 seconds with zero sign-up friction',
      'Deterministic native JSON scorecard with zero markdown formatting drift',
      'One-click session export in .TXT, .JSON, and shareable summary cards',
    ],
    tags: ['AI Product', 'Gemini 2.5', 'Next.js', 'Product Architecture'],
    uxStates: [
      {
        label: 'Sprint Flow',
        headline: 'Five Seconds From Landing to First Idea',
        note: 'No login wall — pick a time limit, press Enter on each idea, and stay locked inside creative momentum.',
      },
      {
        label: 'AI Scorecard',
        headline: 'Utilitarian vs. Lateral Breakdown',
        note: 'Strict Gemini 2.5 JSON grades Originality and Flexibility clearly in under 900ms once the buzzer stops.',
      },
    ],
  },
  {
    id: 'zepto-empty-cart',
    index: '03',
    title: 'Zepto Empty Cart',
    subtitle: 'Quick Commerce Zero-State Redesign',
    category: 'Product Case Study',
    affiliation: 'Concept Project',
    role: 'Product Designer',
    year: '2025',
    impact: 'Recall → Recognition · 1-tap cart recovery',
    shortLine: 'Replacing a dead-end empty cart in 10-minute delivery with one-tap staples.',
    problemShort: 'Blank empty carts forced shoppers out to search from scratch.',
    tradeoffShort: 'Swapped a passive generic button for time-aware one-tap essentials.',
    image: '/images/Zepto%20cover.png',
    imageAlt: 'Zepto mobile cart redesign showing personalized greeting and one-tap daily essentials',
    caseStudyUrl: 'https://logeswar.framer.website/zepto-casestudy',
    caseStudyLabel: 'View Case Study',
    summary:
      'Turning an empty zero-state screen in 10-minute delivery into a context-aware morning staples shelf.',
    context:
      'In quick-commerce, three extra taps can drop an impulse order — yet tapping an empty cart sent hungry shoppers right back to a noisy home feed.',
    problem:
      'An empty screen with one "Browse Products" button asks users to recall what they forgot instead of recognizing what they order every morning.',
    approach:
      'Swapped empty-state recall for effort-free recognition using time-of-day staples, repeat buys, and inline + buttons so shoppers rebuild a basket inside the cart itself.',
    decisions: [
      'Replaced the generic browse redirect with a curated daily staples rail.',
      'Added inline one-tap + buttons so users start checking out without switching tabs.',
      'Adjusted greeting copy to match morning coffee, afternoon snack, and late-night craving intent.',
    ],
    outcomes: [
      'Removes unnecessary navigation backtracks seconds before checkout',
      'Designed directly around basket recovery and higher repeat order value',
    ],
    tags: ['Product Research', 'Conversion Design', 'Mobile Product', 'Micro-Copy'],
    uxStates: [
      {
        label: 'Before (Recall)',
        headline: 'Blank Dead-End Back to Home Feed',
        note: 'Spent the whole viewport telling hurried shoppers to leave the cart and hunt through categories again.',
      },
      {
        label: 'After (Recognition)',
        headline: 'Time-Aware One-Tap Basket Recovery',
        note: 'Brings breakfast essentials and recent repeat staples directly into the cart screen.',
      },
    ],
  },
  {
    id: 'mendly',
    index: '04',
    title: 'Mendly',
    subtitle: 'Garment Repair & Restoration Atelier',
    category: 'Web & Service Design',
    affiliation: 'Studio Build',
    role: 'Product Designer & Frontend',
    year: '2026',
    impact: 'Interactive stitch proof · 5-step repair flow',
    shortLine: 'Earning garment-repair trust upfront with zoomed stitch proof and honest pricing.',
    problemShort: 'Online tailoring hid stitch craft behind vague quote-on-request forms.',
    tradeoffShort: 'Put macro weave inspection and price tiers before garment uploads.',
    image: '/images/Mendly%20cover.png',
    imageAlt: 'Mendly garment repair atelier website displayed on a dark laptop plinth',
    liveUrl: 'https://mendly-mauve.vercel.app/',
    liveLabel: 'mendly-mauve.vercel.app',
    summary:
      'Giving an online mending studio the tactile proof of a tailor’s bench alongside transparent five-step pickup booking.',
    context:
      'Shipping a worn-in denim jacket or heirloom knit to an online studio takes real trust. Most repair sites feel clinical and keep pricing hidden behind email forms.',
    problem:
      'People hesitate to pack and photograph garments when they cannot inspect real darning work closely or gauge realistic repair bands upfront.',
    approach:
      'Anchored the opening flow with an interactive before/after macro weave scrubber directly above honest craft tiers and a five-step Service-to-Pickup estimator.',
    decisions: [
      'Placed zoomed-in denim weave inspection ahead of quote CTAs so craft earns the click.',
      'Published clear per-craft price bands before asking visitors to photograph tears.',
      'Paired tactile paper-and-olive editorial rhythm with measured Lenis and GSAP pacing.',
    ],
    outcomes: [
      'Designed, built, and shipped end to end on Vercel',
      'Unified editorial brand craft with a scannable five-step repair estimator',
    ],
    tags: ['Art Direction', 'Service Design', 'React + GSAP', 'Frontend'],
    uxStates: [
      {
        label: 'Trust Proof',
        headline: 'Interactive Macro Weave Scrubber',
        note: 'Lets customers drag across zoomed denim threads to inspect real invisible darning before booking.',
      },
      {
        label: 'Guided Booking',
        headline: 'Upfront 5-Step Quote Estimator',
        note: 'Breaks booking into Service, Garment, Photos, Pickup, and Review with honest pricing along the way.',
      },
    ],
  },
  {
    id: 'grow-up',
    index: '05',
    title: 'Grow Up',
    subtitle: 'Money Management & Financial Literacy App',
    category: 'FinTech Mobile',
    affiliation: 'Behance Case Study',
    role: 'Product Designer',
    year: '2024',
    impact: 'Budgeting & tracking · Support & learning',
    shortLine: 'All-in-one finance app for budgeting, expense tracking, guided support, and learning.',
    problemShort: 'Budgeting apps felt cold while personalized support and learning lived elsewhere.',
    tradeoffShort: 'Unified budgeting, tracking, guided support, and learning across 4 clear tabs.',
    image: '/images/Grow%20up%20cover.png',
    imageAlt: 'Grow Up dark mode fintech mobile screens on stepped obsidian pedestals',
    caseStudyUrl: 'https://www.behance.net/gallery/190789113/Grow-Up-UXUI-Case-Study',
    caseStudyLabel: 'View Case Study',
    summary:
      'Bringing budgeting, expense tracking, personalized guidance, and educational resources together in one calm mobile experience.',
    context:
      'First-time earners often abandon rigid expense trackers because budgeting feels overwhelming without guidance or accessible learning in context.',
    problem:
      'Combining daily budgeting and expense tracking with personalized support and practical financial resources without cluttering everyday screens.',
    approach:
      'Organized core money tasks around four intuitive pillars — budgeting, live expense tracking, guided support, and bite-sized educational resources.',
    decisions: [
      'Surfaced live budget health and spend tracking right upfront with one-tap daily actions.',
      'Integrated personalized guidance alongside concise educational resources inside the same flow.',
    ],
    outcomes: [
      'Full four-tab mobile information architecture, component system, and interactive flows',
      'Published end to end as a complete FinTech product case study on Behance',
    ],
    tags: ['FinTech Product', 'Mobile IA', 'Dark System', 'Prototyping'],
    uxStates: [
      {
        label: 'Daily Utility',
        headline: 'Thumb-Zone Balance & One-Tap Actions',
        note: 'Keeps Transfer, Receive, and QR instant right below balance with scannable spend rows.',
      },
      {
        label: 'Micro-Learning',
        headline: 'Four-Minute Practical Finance Lessons',
        note: 'Places saving habits and emergency-fund frameworks right next to active financial goals.',
      },
    ],
  },
  {
    id: 'aura',
    index: '06',
    title: 'Aura Residences',
    subtitle: 'Architectural Hospitality & Booking Console',
    category: 'Interactive Web',
    affiliation: 'Interactive Build',
    role: 'Product Designer & Frontend',
    year: '2026',
    impact: 'Live rate estimator · Scroll-driven arrival',
    shortLine: 'Balancing atmospheric villa storytelling with upfront nightly and fee math.',
    problemShort: 'Travel marketplaces strip atmosphere and hide fees until checkout.',
    tradeoffShort: 'Paired quiet arrival pacing with an inline 12% privileges fee breakdown.',
    image: '/images/Aura%20cover.png',
    imageAlt: 'Aura nocturnal architectural villa interface on dark stone',
    liveUrl: 'https://project-auraa.netlify.app/',
    liveLabel: 'project-auraa.netlify.app',
    summary:
      'An architectural stay console balancing quiet nocturnal storytelling with zero-surprise stay pricing.',
    context:
      'Booking platforms flatten architectural homes into identical comparison cards — and ambush guests with hidden resort taxes on the final payment step.',
    problem:
      'Keeping the quiet anticipation of stepping into an alpine or coastal sanctuary while making full trip pricing clear from the first inquiry.',
    approach:
      'Paced scroll arrival across Coastal, Alpine, and Urban stays with strictly opt-in sound and an inline live rate breakdown showing nightly tariff plus fees upfront.',
    decisions: [
      'Kept sanctuary ambient audio strictly opt-in from the navigation bar.',
      'Built an inline stay estimator displaying night count, base rate, and explicit 12% privileges math.',
    ],
    outcomes: [
      'Designed and deployed as a live interactive showcase on Netlify',
      'Honest upfront stay math with zero last-screen fee surprises',
    ],
    tags: ['Scrollytelling', 'Hospitality Product', 'Visual Craft', 'Frontend'],
    uxStates: [
      {
        label: 'Atmosphere',
        headline: 'Architectural Courtyard Pacing',
        note: 'Curates homes by setting — Coastal, Alpine, Urban — with restrained typography and opt-in sound.',
      },
      {
        label: 'Transparency',
        headline: 'Inline Rate & 12% Privileges Calculator',
        note: 'Breaks down nights, base rate, and service privileges in plain sight before inquiry.',
      },
    ],
  },
];

export const CAPABILITIES = [
  {
    title: 'UX Flows & Interaction Design',
    detail: 'User research, wireframes, usability testing, and interactive Figma prototypes.',
  },
  {
    title: 'SaaS & B2C UI Design',
    detail: '2+ years crafting multi-role SaaS and B2C web and mobile interfaces.',
  },
  {
    title: 'Figma Design Systems',
    detail: 'Variable tokens (color, spacing, type) and reusable components built for clean dev handoff.',
  },
  {
    title: 'Accessibility & Responsive UI',
    detail: 'WCAG-aware contrast, visual hierarchy, micro-interactions, and multi-device layouts.',
  },
];

export const WORKFLOW_TOOLS = [
  {
    title: 'AI-Assisted Output (Antigravity)',
    detail: 'Directing prompts and design intent into working, testable interactive builds.',
  },
  {
    title: 'GitHub & Live Deployment',
    detail: 'Connecting versioned repositories to ship live sites via Vercel and Netlify.',
  },
  {
    title: 'Conversational & AI UX',
    detail: 'Framing prompt clarity, guided onboarding, and calm feedback states in AI flows.',
  },
];

export const TOOL_STACK = ['Figma', 'Antigravity', 'GitHub', 'Vercel', 'Netlify'];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'UX/UI Designer',
    company: 'Cloudrevel Innovations',
    period: 'Dec 2024 — Present',
    note: 'Full-Time',
    highlights: [
      'Designed mobile and web interfaces across 5+ SaaS and B2C products, shipping MVPs smoothly across sprint cycles.',
      'Conducted user research and crafted core-flow micro-interactions, boosting user engagement by 15%.',
      'Built a Figma design system with variable tokens (color, spacing, typography) to keep UI consistent and speed up dev handoff.',
      'Worked closely with cross-functional teams across sprints, iterating quickly on feedback, priorities, and technical needs.',
    ],
  },
  {
    role: 'UX/UI Design Intern',
    company: 'Brain Quest Consultancy',
    period: 'Oct — Nov 2024',
    note: 'E-commerce & Lifestyle',
    highlights: [
      'Designed responsive layouts for e-commerce, skincare, and lifestyle brands across multi-device viewports.',
      'Improved visual hierarchy, spacing, and checkout steps, lifting task completion by 20% and handoff speed by 15%.',
    ],
  },
  {
    role: 'UX/UI Design Intern',
    company: 'Diggaj Coder',
    period: 'May — Aug 2024',
    note: 'Star Performer',
    highlights: [
      'Created wireframes, interactive prototypes, competitor reviews, and brand-aligned UI components.',
      'Awarded Star Performer for standardizing UI component libraries and reducing client revision loops.',
    ],
  },
];

export const EDUCATION = [
  {
    program: 'Advanced UX/UI Design Program',
    school: 'Aspira Design, Chennai',
    period: 'Sep 2023 — Jan 2024',
  },
  {
    program: 'B.Voc Networking & Mobile Application',
    school: 'PSG College of Arts & Science, Coimbatore',
    period: 'Aug 2020 — May 2023',
  },
];
