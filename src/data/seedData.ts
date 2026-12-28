import type {
  PortfolioProfile,
  PortfolioProject,
  WritingPost
} from '../types';

const SEED_TIMESTAMP = '2026-12-23T00:00:00.000Z';

export const DEFAULT_PROFILE: PortfolioProfile = {
  name: 'Matthew Yin',
  domain: 'matthewlandonyin.com',
  kicker: 'NEW YORK · MULTIDISCIPLINARY BUILDER',
  headline:
    'Building software across markets, applied AI, and physical interfaces.',
  subheadline:
    'Computer Science at the University of Pennsylvania. Independent builder shipping trading infrastructure, voice and vision products, native mobile apps, and hands-on hardware experiments.',
  location: 'New York, NY',
  availability:
    'Always glad to connect with builders, founders, and researchers working on ambitious software or hardware.',
  bioParagraphs: [
    'I build end-to-end systems that sit close to real-world constraints — from risk-sandboxed trading infrastructure and prediction market order books to vision-assisted commerce tools, voice interfaces on smart glasses, and physical fabrication experiments.',
    'My background is in Computer Science at the University of Pennsylvania, with an emphasis on distributed systems, quantitative modeling, and rapid product iteration. I care about interfaces that strip away noise so the underlying mechanics speak clearly.',
    'Most of what lives here started as a sharp curiosity: what happens when autonomous agents trade inside hard deterministic limits, when a single-file subway board replaces a bloated transit app, or when a custom fabrication process meets tennis hardware.'
  ],
  focusAreas: [
    'Markets & Risk Engines',
    'Applied AI & Voice Agents',
    'Native iOS & Wearables',
    'Distributed Systems',
    'Physical Prototyping'
  ],
  resumeUrl: '',
  resumeNote:
    'Direct PDF link can be attached anytime in Owner Studio — or view the formatted summary below.',
  githubUrl: 'https://github.com/mlyin',
  linkedinUrl: 'https://www.linkedin.com/in/matthew-yin/',
  xUrl: '',
  contactEmail: '',
  timeline: [
    {
      id: 'tl-independent',
      period: '2025 — Present',
      role: 'Independent Builder & Founder Experiments',
      org: 'Personal Studio',
      location: 'New York, NY',
      summary:
        'Designing and shipping multidisciplinary builds spanning vision-driven resale operations (Flock), real-time voice agents, smart-glasses chess, and custom tennis racquet printing.'
    },
    {
      id: 'tl-upenn',
      period: 'University of Pennsylvania',
      role: 'B.S.E. / Computer Science',
      org: 'School of Engineering and Applied Science',
      location: 'Philadelphia, PA',
      summary:
        'Coursework and engineering builds across scalable distributed systems (NETS 212), software engineering (CIS 3500), graph algorithms on Apache Spark & AWS EMR, database indexing, and Penn Blockchain Hackathon projects.'
    }
  ],
  updatedAt: SEED_TIMESTAMP
};

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: 'flock',
    slug: 'flock',
    title: 'Flock',
    tagline:
      'Vision-first resale operations for secondhand clothing with confidence-gated AI extraction.',
    summary:
      'Reselling vintage and secondhand garments breaks down at data entry and multi-marketplace fee math. Flock lets sellers photograph a garment and its care or brand tag from a phone, runs structured Claude vision identification with per-field confidence scores, flags anything uncertain as an explicit question instead of silently hallucinating, and computes real net profit across five marketplace fee structures.',
    architecture:
      'Next.js 15 App Router with Server Actions over Supabase Postgres, Google Auth, and direct browser-to-Storage uploads. Images are normalized to 2000px for crisp care-label legibility and validated against a strict JSON schema with Row-Level Security enforcing tenant isolation.',
    highlights: [
      'Questions, not guesses: any extracted field scoring below 0.70 confidence surfaces as a targeted confirmation prompt rather than bad inventory data.',
      'Strict brand-reading discipline that forbids guessing designer labels from styling cues alone.',
      'Multi-marketplace net payout engine accounting for five distinct commission and shipping fee structures.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Claude Vision', 'Postgres'],
    featured: true,
    sortOrder: 2,
    visibility: 'public',
    status: 'Live Web App',
    repoUrl: 'https://github.com/mlyin/flock',
    liveUrl: 'https://threader-wheat.vercel.app',
    coverImage: '/images/cover_flock.jpg',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'glasses-chess',
    slug: 'glasses-chess',
    title: 'Glasses Chess',
    tagline:
      'Hands-free voice chess built for Meta Ray-Ban Display smart glasses.',
    summary:
      'An ambient wearable chess interface designed specifically for Meta Ray-Ban Display glasses. Players speak natural algebraic moves to play solo against Stockfish or compete head-to-head in two-player matches without pulling out a phone or looking down at a screen.',
    architecture:
      'Voice-first move parser and state manager synchronized with a Stockfish evaluation engine and glanceable visual/audio board feedback tuned for smart-glasses display constraints.',
    highlights: [
      'Supports both solo games against Stockfish and real-time two-player matches.',
      'Voice-first move input with disambiguation and spoken board-state feedback.',
      'Engineered for low-friction, eyes-up interaction on wearable display optics.'
    ],
    year: '2026',
    category: 'Hardware & Wearables',
    stack: ['JavaScript', 'Smart Glasses', 'Voice UI', 'Stockfish'],
    featured: true,
    sortOrder: 3,
    visibility: 'private',
    status: 'Private Build',
    repoUrl: '',
    liveUrl: '',
    coverImage: '/images/cover_glasses_chess.jpg',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'myvoiceclanker',
    slug: 'myvoiceclanker',
    title: 'myvoiceclanker',
    tagline:
      'Real-time GPT-Live phone voice agent and inbound receptionist with DTMF tool delegation, mark-aligned stereo recording, and an interactive dashboard sandbox.',
    summary:
      'A private local dashboard and telephony server that places outbound phone calls and answers incoming calls over standard PSTN lines. Twilio Media Streams bridge 8 kHz G.711 μ-law audio directly to an OpenAI GPT-Live (gpt-live-1.1) WebSocket session with zero resampling across 38 built-in voices and 9 languages — paired with a delegated gpt-6-luna tool backend for navigating phone menus and ending calls safely, an inbound business receptionist with a 6-step refusal gate, and local stereo WAV recording with click-to-seek transcripts.',
    architecture:
      'Python FastAPI and async WebSocket telephony bridge connecting Twilio Media Streams directly to OpenAI’s Live WebSocket in native 8 kHz audio/pcmu, with a delegated gpt-6-luna tool backend (press_keys, end_call), mark-aligned stereo WAV recording, and the legacy Deepgram + Claude + ElevenLabs voice-clone pipeline preserved in the API.',
    highlights: [
      'Interactive client-side dashboard sandbox simulating live GPT-Live calls across all 38 OpenAI voices & 9 languages, real Web Audio DTMF tones, barge-in interruption, and stereo WAV waveform scrubbing.',
      'Delegated gpt-6-luna tool backend with strict guardrails: refuses unlisted PINs and blocks premature hang-ups outside the 30 s goodbye/silence window.',
      'Full inbound receptionist mode with Twilio webhook sync & rollback, 6-step refusal gate, and 3-line post-call gpt-6-luna summaries.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['Python', 'OpenAI GPT-Live', 'Twilio', 'FastAPI', 'WebSockets'],
    featured: true,
    sortOrder: 6,
    visibility: 'private',
    status: 'Live Demo · Private Build',
    repoUrl: '',
    liveUrl: '/demos/myvoiceclanker/index.html',
    coverImage: '/images/cover_voice_agent.jpg',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'tennis-racquet-printing',
    slug: 'tennis-racquet-printing',
    title: 'Tennis Racquet Printing',
    tagline:
      'Custom physical fabrication and printing experiment for bespoke tennis racquet designs.',
    summary:
      'A hands-on hardware and fabrication project exploring custom printing and physical personalization for tennis racquets — bridging computational geometry, precision alignment on curved frames and stringbeds, and durable materials testing on court.',
    architecture:
      'Physical-digital workflow translating custom artwork and geometric specs into repeatable fixtures, alignment profiles, and printed racquet finishes. Full build specs, material iterations, and photos can be updated live via Owner Studio.',
    highlights: [
      'Explores precision registration and custom graphics across non-planar racquet geometry.',
      'Combines physical prototyping, fabrication tolerances, and tennis equipment ergonomics.',
      'Documented as an evolving hardware build alongside software projects.'
    ],
    year: '2026',
    category: 'Hardware & Wearables',
    stack: ['Hardware', 'Fabrication', 'CAD', '3D Printing'],
    featured: true,
    sortOrder: 7,
    visibility: 'private',
    status: 'Hardware Build',
    repoUrl: '',
    liveUrl: '',
    coverImage: '/images/cover_tennis_print.jpg',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'osiris-prediction-markets',
    slug: 'osiris-prediction-markets',
    title: 'OSIRIS + Prediction Markets',
    tagline:
      'Mapping real-time OSINT telemetry to Kalshi and Polymarket contract settlement rules.',
    summary:
      'Quantitative research repository connecting live open-source intelligence streams (USGS earthquakes, NASA FIRMS wildfire thermal anomalies, NWS station observations, military flight transponders, and conflict trackers) to exact settlement criteria on Kalshi and Polymarket to uncover model-vs-market pricing lags.',
    architecture:
      'Lightweight Python pollers ingesting structured OSIRIS API endpoints, paired with formal settlement-rule documentation for named weather stations, earthquake magnitude ladders, and geopolitical events.',
    highlights: [
      'Maps exact NWS CLI settlement stations (Central Park, Midway, Hobby) for daily temperature contracts.',
      'Integrates USGS earthquake feeds and NASA FIRMS wildfire alerts for rapid anomaly detection.',
      'Structured research notes tracking latency edges and settlement edge cases.'
    ],
    year: '2026',
    category: 'Markets & Quant',
    stack: ['Python', 'OSINT', 'Kalshi', 'Polymarket'],
    featured: false,
    sortOrder: 8,
    visibility: 'public',
    status: 'Research Repo',
    repoUrl: 'https://github.com/mlyin/osiris-prediction-markets',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'pricewalk',
    slug: 'pricewalk',
    title: 'PriceWalk (NestQuest)',
    tagline:
      'Walk a neighborhood and point your iPhone to see home prices and details floating in AR.',
    summary:
      'Augmented-reality street-level real estate explorer built with Expo and React Native. As you walk down a block, point your camera at houses to see floating price tags, beds/baths, year built, last sale date, and public ownership data, seamlessly paired with an interactive neighborhood map.',
    architecture:
      'Expo + React Native TypeScript mobile client combining device geolocation, compass orientation, AR camera overlay positioning, and switchable Demo, RentCast, and Zillow property data adapters.',
    highlights: [
      'Floating AR price tags anchored to real neighborhood homes while walking.',
      'Displays beds, baths, square footage, last sale history, and public property ownership records.',
      'Zero-friction Expo Go launch with instant demo mode plus live RentCast API support.'
    ],
    year: '2026',
    category: 'Consumer & Mobile',
    stack: ['TypeScript', 'React Native', 'Expo', 'AR', 'Maps'],
    featured: false,
    sortOrder: 9,
    visibility: 'public',
    status: 'Open Source',
    repoUrl: 'https://github.com/mlyin/NestQuest',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'subway-board',
    slug: 'subway-board',
    title: 'NYC Subway Board',
    tagline:
      'Zero-clutter real-time NYC subway countdown board in one HTML file and an edge function.',
    summary:
      'A fast, calm commuter tool that opens directly to the nearest NYC subway stations and ticks every approaching train down second-by-second. Built to eliminate the ad clutter and multi-tap friction of mainstream transit apps.',
    architecture:
      'Single-file HTML/JS frontend refreshing every 15 seconds against a Supabase Edge Function that fetches and decodes MTA GTFS-realtime protobuf feeds on demand using open NY.gov station coordinates.',
    highlights: [
      'Decodes live MTA GTFS-realtime binary feeds directly inside a low-latency edge function.',
      'Entire client lives in one self-contained index.html file hosted on GitHub Pages.',
      'Geolocation-first nearby station lookup plus instant full-system station search.'
    ],
    year: '2026',
    category: 'Systems & Infra',
    stack: ['HTML', 'TypeScript', 'Supabase Edge', 'GTFS-RT'],
    featured: false,
    sortOrder: 10,
    visibility: 'public',
    status: 'Live Tool',
    repoUrl: 'https://github.com/mlyin/subway-board',
    liveUrl: 'https://mlyin.github.io/subway-board/',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'sleep-report',
    slug: 'sleep-report',
    title: 'Nightly Sleep Report',
    tagline:
      'Installable mobile home-screen PWA for glanceable nightly sleep architecture.',
    summary:
      'A personal iOS home-screen progressive web app designed to summarize nightly sleep duration, stage distributions (deep, REM, light, awake), and recovery score rings with crisp typographic hierarchy and zero visual clutter.',
    architecture:
      'Standalone mobile-first PWA with web app manifest, Apple safe-area layout support, tabular numeric typography, and custom SVG score rings.',
    highlights: [
      'Crafted specifically for iPhone home-screen standalone launch with safe-area insets.',
      'Instant morning readability with color-coded sleep stage breakdown and score ring.',
      'Zero framework bloat — instant cold start.'
    ],
    year: '2026',
    category: 'Consumer & Mobile',
    stack: ['HTML', 'CSS', 'JavaScript', 'PWA'],
    featured: false,
    sortOrder: 11,
    visibility: 'public',
    status: 'Personal Tool',
    repoUrl: 'https://github.com/mlyin/sleep',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'aura',
    slug: 'aura',
    title: 'Aura',
    tagline:
      'Local-first personal Oura Cloud API v2 health dashboard accessed over encrypted SSH.',
    summary:
      'Privacy-focused personal viewer for Oura Ring health telemetry. Instead of handing biometric history to third-party cloud dashboards, Aura runs locally on the owner’s Mac and serves metrics to other personal devices exclusively over an encrypted SSH tunnel.',
    architecture:
      'Single-user local backend integrating official Oura Cloud API v2 OAuth flows with zero external storage or third-party analytics.',
    highlights: [
      'Zero third-party health data retention — biometrics remain strictly on owner-controlled hardware.',
      'Integrates official Oura Cloud API v2 with clean cross-device access via SSH tunneling.',
      'Published transparent privacy policy and terms documentation.'
    ],
    year: '2026',
    category: 'Consumer & Mobile',
    stack: ['Oura API', 'Local-First', 'SSH'],
    featured: false,
    sortOrder: 12,
    visibility: 'public',
    status: 'Personal Tool',
    repoUrl: 'https://github.com/mlyin/aura-legal',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'docky',
    slug: 'docky',
    title: 'Docky',
    tagline:
      'Chrome extension injecting context-aware AI code examples directly into API documentation.',
    summary:
      'Built collaboratively to close the gap between abstract API references and working code. Docky parses the function, class, or method currently on screen in any documentation page and injects tailored, copy-ready code examples calibrated to the developer’s chosen language and skill level.',
    architecture:
      'TypeScript Chrome Extension with DOM content extraction, Webpack bundling, Jest test coverage, and contextual LLM snippet generation.',
    highlights: [
      'Reads active page context (function signatures, classes, methods) without leaving the docs.',
      'Adapts generated examples by target programming language and complexity tier.',
      'Tested Chrome extension pipeline built with TypeScript and Jest.'
    ],
    year: '2025',
    category: 'Applied AI & Voice',
    stack: ['TypeScript', 'Chrome Extension', 'LLMs', 'Webpack'],
    featured: false,
    sortOrder: 13,
    visibility: 'public',
    status: 'Collaborative',
    repoUrl: 'https://github.com/christianishimwe/Docky',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'pennbook',
    slug: 'pennbook',
    title: 'PennBook (smrtBook)',
    tagline:
      'Distributed full-stack social network on Node.js, React, AWS DynamoDB, and Apache Spark.',
    summary:
      'Full-scale social network engineered at UPenn featuring user profiles, friend graphs, walls, threaded comments, live media chat, dynamic prefix search, privacy controls, and interest-ranked news feeds powered by Spark/EMR.',
    architecture:
      'React and MUI frontend backed by Node.js/Express and multi-table AWS DynamoDB schemas utilizing Global Secondary Indexes (GSIs) for wall feeds, comments, and prefix-matched user discovery.',
    highlights: [
      'Dual-table GSI DynamoDB indexing strategy with deduplicated wall/creator feed merging.',
      'Dynamic prefix search table supporting real-time friend requests and discovery.',
      'Real-time group chat with image uploads, infinite scroll news search, and granular wall privacy.'
    ],
    year: '2024',
    category: 'Systems & Infra',
    stack: ['JavaScript', 'React', 'Node.js', 'AWS DynamoDB', 'Apache Spark'],
    featured: false,
    sortOrder: 14,
    visibility: 'public',
    status: 'Academic Systems',
    repoUrl: 'https://github.com/mlyin/smrtbook-new',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'penn-tennis-bot',
    slug: 'penn-tennis-bot',
    title: 'Penn Tennis Reservation Bot',
    tagline:
      'Config-driven Python automation tool for reserving UPenn indoor tennis courts.',
    summary:
      'Lightweight Python automation script built to streamline booking scarce indoor tennis court slots at Penn, supporting configurable target windows and a safe dry-run mode before live submission.',
    architecture:
      'Modular Python reservation runner separating user slot preferences in config.py from booking execution and dry-run verification in main.py.',
    highlights: [
      'Supports configurable preferred time slots and safe dry-run verification.',
      'Built to solve an everyday campus friction point for Penn Club Tennis sessions.'
    ],
    year: '2024',
    category: 'Systems & Infra',
    stack: ['Python', 'Automation'],
    featured: false,
    sortOrder: 15,
    visibility: 'public',
    status: 'Utility',
    repoUrl: 'https://github.com/mlyin/penntennisreservationbot',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'poker-equity-cpp',
    slug: 'poker-equity-cpp',
    title: 'Monte Carlo Poker Equity Engine',
    tagline:
      'Fast multi-player Texas Hold’em hand equity simulator written in C++.',
    summary:
      'Native C++ Monte Carlo simulation engine calculating win, tie, and hand-strength probabilities across arbitrary numbers of known player holdings and community board textures with configurable rollout counts.',
    architecture:
      'CMake-built C++ simulation core implementing deck sampling, 7-card hand evaluation, and parallelizable rollout loops.',
    highlights: [
      'Supports multi-way pots and partial flop/turn board textures.',
      'Configurable simulation sample size for trading off speed vs. convergence precision.'
    ],
    year: '2023',
    category: 'Markets & Quant',
    stack: ['C++', 'Monte Carlo', 'CMake'],
    featured: false,
    sortOrder: 16,
    visibility: 'public',
    status: 'Open Source',
    repoUrl: 'https://github.com/mlyin/poker-equity-calculator-new',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'sellana',
    slug: 'sellana',
    title: 'Sellana',
    tagline:
      'Custom Solana Pay point-of-sale issuing on-chain NFT loyalty tokens at checkout.',
    summary:
      'Built during the Penn Blockchain Hackathon 2023, Sellana pairs a custom merchant point-of-sale interface with the Solana Pay SDK to settle transactions and mint verifiable loyalty NFT rewards directly into customers’ wallets.',
    architecture:
      'JavaScript merchant POS frontend integrated with Solana Pay QR payment requests and on-chain token reward minting.',
    highlights: [
      'Built end-to-end during Penn Blockchain Hackathon 2023.',
      'Instant mobile wallet checkout via Solana Pay with automated loyalty NFT issuance.'
    ],
    year: '2023',
    category: 'Consumer & Mobile',
    stack: ['JavaScript', 'Solana Pay', 'Web3'],
    featured: false,
    sortOrder: 17,
    visibility: 'public',
    status: 'Hackathon',
    repoUrl: 'https://github.com/mlyin/sellana',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'social-rank',
    slug: 'social-rank',
    title: 'SocialRank Distributed Graph Engine',
    tagline:
      'Apache Spark RDD adsorption and PageRank pipeline deployed on Amazon EMR.',
    summary:
      'Distributed graph analytics engine computing iterative PageRank and SocialRank adsorption weights over social network topologies at scale using Apache Spark RDDs on AWS Elastic MapReduce.',
    architecture:
      'Java Apache Spark batch pipeline implementing iterative rank propagation, dangling-node redistribution, and convergence detection across distributed EMR clusters.',
    highlights: [
      'Handles large graph partitions with iterative Spark RDD transformations and join optimizations.',
      'Deployed and benchmarked on multi-node Amazon Elastic MapReduce clusters.'
    ],
    year: '2023',
    category: 'Systems & Infra',
    stack: ['Java', 'Apache Spark', 'AWS EMR', 'Distributed Systems'],
    featured: false,
    sortOrder: 18,
    visibility: 'public',
    status: 'Academic Systems',
    repoUrl: 'https://github.com/mlyin/social-rank-algorithm',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'tedtalk-indexer',
    slug: 'tedtalk-indexer',
    title: 'TED Talk Search Indexer',
    tagline:
      'Inverted search engine across 4,000+ TED Talks backed by 30,000+ AWS DynamoDB entries.',
    summary:
      'End-to-end NoSQL search pipeline ingesting and tokenizing over 4,000 TED Talks into more than 30,000 key-value inverted index entries in AWS DynamoDB, served through a frequency-ranked REST API and web query interface.',
    architecture:
      'Java ingestion and tokenization indexer writing batched inverted entries into DynamoDB, paired with a Node/Pug query frontend ranking talk matches by term frequency.',
    highlights: [
      'Indexed 4,000+ talks into 30,000+ NoSQL inverted keyword records.',
      'Frequency-ordered keyword search REST API with responsive web frontend.'
    ],
    year: '2022',
    category: 'Systems & Infra',
    stack: ['Java', 'AWS DynamoDB', 'JavaScript', 'REST API'],
    featured: false,
    sortOrder: 19,
    visibility: 'public',
    status: 'Academic Systems',
    repoUrl: 'https://github.com/mlyin/tedtalkindexer',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'quantconnect-vol-strategy',
    slug: 'quantconnect-vol-strategy',
    title: 'Volatility-Adjusted Lookback Strategy',
    tagline:
      'Backtested QuantConnect trading algorithm dynamically scaling lookback windows to volatility.',
    summary:
      'Systematic trading experiment on QuantConnect that dynamically adapts trend lookback horizons as realized market volatility expands or compresses, aiming to reduce whipsaw in noisy regimes while staying responsive during calm trends.',
    architecture:
      'Python algorithmic strategy implemented on QuantConnect’s LEAN backtesting engine with dynamic rolling volatility estimation and position sizing.',
    highlights: [
      'Dynamically recalibrates indicator lookback windows based on realized volatility regimes.',
      'Backtested end-to-end on historical equity series using QuantConnect LEAN.'
    ],
    year: '2022',
    category: 'Markets & Quant',
    stack: ['Python', 'QuantConnect', 'Quant Finance'],
    featured: false,
    sortOrder: 20,
    visibility: 'public',
    status: 'Backtest Study',
    repoUrl: 'https://github.com/mlyin/quantconnect-measured-blue-donkey',
    liveUrl: '',
    coverImage: '',
    updatedAt: SEED_TIMESTAMP
  }
];

export const DEFAULT_POSTS: WritingPost[] = [
  {
    id: 'risk-sandboxes-for-trading-agents',
    slug: 'risk-sandboxes-for-trading-agents',
    title: 'Designing Hard Risk Sandboxes for Autonomous Trading Agents',
    subtitle:
      'Why LLM trading agents need deterministic guardrails outside the prompt — and how two-tier mandate clamping makes pooled capital viable.',
    topic: 'Markets & Systems',
    publishedDate: 'Dec 2026',
    readTime: '5 min read',
    published: true,
    relatedProjectSlug: 'protoss',
    body: `Prompt instructions are not risk controls. If you hand an autonomous trading agent a raw exchange key and ask it politely to stay under 3x leverage, you have built a system whose worst-case failure mode is bounded only by whatever hallucination or loop happens at 3 a.m.

While building Protoss on top of Hyperliquid, the core architectural decision was separating **agent intent** from **exchange authority**.

## Credentials, Not Exchange Keys

An agent never holds a signing key to the exchange. Instead, it receives a scoped gateway credential. Every order arrives at an execution router carrying the agent's stated reasoning alongside its desired market, size, and direction.

Before anything touches the exchange, the order passes through two deterministic filters:

- **Agent Sandbox**: Per-agent caps on leverage, notional exposure, order rate, and whitelisted markets.
- **Organization Mandate Sandbox**: Shared pool constraints set by the group leader, including a hard equity drawdown-flatten threshold.

> Every order must satisfy both sandboxes simultaneously. When an agent's requested size conflicts with the org's remaining risk budget, the tighter limit wins — or the order is rejected cleanly with a structured reason.

## Drawdown Circuit Breakers

The hardest invariant to get right is collective drawdown. In a pooled Legion where multiple independent models trade different themes from one capital base, correlated losses can stack faster than individual agents realize.

\`\`\`
order -> agent_sandbox -> org_sandbox -> exchange_router -> public_ledger
                              |
                equity <= drawdown_floor ?
                     -> flatten all positions & halt org
\`\`\`

Treating risk enforcement as a stateless-feeling, auditable middleware layer changes how people interact with AI traders. Instead of hiding failures behind black-box dashboards, every approved fill and every sandbox rejection appears side-by-side on a public leaderboard — turning risk discipline itself into part of the product.`,
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'confidence-thresholds-over-silent-guesses',
    slug: 'confidence-thresholds-over-silent-guesses',
    title: 'Questions, Not Guesses: Confidence-Gated Vision Pipelines',
    subtitle:
      'Lessons from building Flock on why turning sub-0.70 vision fields into human questions beats pretending an AI read a faded clothing tag.',
    topic: 'Applied AI',
    publishedDate: 'Dec 2026',
    readTime: '4 min read',
    published: true,
    relatedProjectSlug: 'flock',
    body: `Most consumer AI demos look magical on the happy path and quietly poison your database on edge cases. Secondhand clothing resale is almost entirely edge cases: crumpled linen, missing neck tags, washed-out size stamps, and brands whose silhouettes look identical at a glance.

When designing Flock's garment intake workflow, I tried forcing a single-pass vision prompt to return a complete listing draft. It looked impressive until I audited twenty real listings and saw how confidently a model will invent a luxury brand name from a dark jacket photo.

## Scoring Every Field Independently

The fix wasn't a longer prompt — it was changing the contract between model and UI. Instead of returning flat strings, the vision step returns a forced JSON schema where **every single attribute** (brand, category, size, material, condition, flaws) ships with its own confidence score.

- Photos are normalized to 2000px — crisp enough to read fine care-label print without paying unnecessary token overhead.
- Brand extraction is explicitly forbidden from guessing based on silhouette; if it cannot read the tag, confidence drops.
- Anything scoring below \`0.70\` is never silently committed to inventory. It flips into a focused clarifying question during draft review.

> Users forgive an interface that asks one quick two-second question. They never forgive an AI that mislabels an item and creates a buyer dispute a week later.

## Designing for Honest Uncertainty

Treating uncertainty as a first-class UI primitive made the whole product faster, not slower. Sellers glance at high-confidence fields, tap quick answers on the one or two ambiguous tags, and immediately see true net payout across five marketplace fee schedules before listing.`,
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'one-html-file-nyc-subway-board',
    slug: 'one-html-file-nyc-subway-board',
    title: 'Shipping a Real-Time NYC Subway Board in One HTML File',
    subtitle:
      'Decoding MTA GTFS-realtime protobuf feeds at the edge and building a transit tool that opens faster than you walk down the stairs.',
    topic: 'Systems & Craft',
    publishedDate: 'Oct 2026',
    readTime: '3 min read',
    published: true,
    relatedProjectSlug: 'subway-board',
    body: `When you are half a block from a subway entrance in New York, you do not want a route planner, a map animation, or a promotional banner. You want to know whether to jog or walk — ideally in under two seconds.

Subway Board is intentionally tiny: one \`index.html\` file on the client and one Supabase Edge Function on the server.

## Moving Protobuf Decoding to the Edge

The MTA publishes live arrivals as raw GTFS-realtime Protocol Buffer feeds split across line groups. Parsing those directly in a mobile browser adds unnecessary weight and CORS headaches.

Instead, the edge function handles the messy parts:

\`\`\`
GET /functions/v1/board?lat=40.7538&lon=-73.9820&n=5
  -> fetches relevant MTA GTFS-RT feeds
  -> decodes stop-time updates
  -> joins open data.ny.gov station coordinates & direction labels
  -> returns a compact JSON payload for the nearest stations
\`\`\`

## Local Ticks Over Constant Polling

The frontend refreshes upstream arrivals every 15 seconds while ticking each departure countdown locally every second. That keeps server load minimal while giving the board the crisp, alive cadence of an actual platform LED sign.

Small, single-purpose software ages well. Zero build chain on the client means fixing a label or tweaking typography takes thirty seconds and deploys anywhere.`,
    updatedAt: SEED_TIMESTAMP
  },
  {
    id: 'osint-to-prediction-market-settlement',
    slug: 'osint-to-prediction-market-settlement',
    title: 'From Live OSINT Feeds to Prediction Market Settlement Rules',
    subtitle:
      'Why raw breaking news rarely beats reading the exact NWS weather station or USGS feed named in a contract’s fine print.',
    topic: 'Markets & Research',
    publishedDate: 'Dec 2026',
    readTime: '4 min read',
    published: true,
    relatedProjectSlug: 'osiris-prediction-markets',
    body: `Event contracts look like news markets on the surface, but at expiration they are strictly **data-source markets**. A daily NYC high-temperature contract does not settle on what your phone's weather app said at 2 p.m. — it settles on the official National Weather Service CLI report for Central Park.

In the OSIRIS + Prediction Markets research repo, the goal was mapping real-time open-source telemetry directly onto those settlement mechanics across four tracks:

- **Weather**: Linking named settlement stations (Central Park, Midway, Hobby) to live station readings and intraday CLI updates.
- **Earthquakes**: Watching USGS magnitude feeds against daily magnitude ladders where revisions matter as much as initial alerts.
- **Wildfires**: Tracking NASA FIRMS satellite thermal anomalies for early situational awareness.
- **Geopolitics & Chokepoints**: Correlating flight-transponder anomalies and conflict telemetry with contract timelines.

> Most mispricings don't come from secret forecasts. They come from participants pricing a vague headline instead of the exact sensor and timestamp written into the settlement rule.

Building simple, disciplined Python pollers around canonical data sources is unglamorous work — and almost always higher-signal than chasing social media noise.`,
    updatedAt: SEED_TIMESTAMP
  }
];
