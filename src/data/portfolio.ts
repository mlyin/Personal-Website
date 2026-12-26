import type { PortfolioProfile, PortfolioProject } from '../types';

const UPDATED_AT = '2026-12-25T00:00:00.000Z';

export const PORTFOLIO_PROFILE: PortfolioProfile = {
  name: 'Matthew Yin',
  domain: 'matthewlandonyin.com',
  kicker: '',
  headline: '',
  subheadline: '',
  location: 'New York, NY',
  availability: '',
  bioParagraphs: [],
  focusAreas: [
    'Applied AI & Voice Agents',
    'Vision Systems',
    'Wearables & Native Apps',
    'Physical Prototyping'
  ],
  resumeUrl: '',
  resumeNote: '',
  githubUrl: 'https://github.com/mlyin',
  linkedinUrl: 'https://www.linkedin.com/in/matthew-yin/',
  xUrl: '',
  contactEmail: '',
  timeline: [],
  updatedAt: UPDATED_AT
};

export const FEATURED_PROJECTS: PortfolioProject[] = [
  {
    id: 'splendor-gto-solver',
    slug: 'splendor-gto-solver',
    title: '4-Player Splendor GTO Solver',
    tagline:
      'Real-time 4-player equilibrium solver across Base Splendor and all four Cities of Splendor expansions — with live demo, Manim explainer video, and 19-page technical monograph.',
    summary:
      'Classical 2-player minimax collapses at a 4-player table because blocking the leader can accidentally hand victory to a third seat. Built from scratch in zero-dependency Rust and PyTorch (Apple Silicon MPS), this hybrid equilibrium solver models all 120 physical cards, 10 Nobles, 14 double-sided City tiles, 5 Trading Posts, Orient powers, and Strongholds Conquest simultaneously — achieving an 83.3% 4-player Arena win rate across all expansions in ~10–14 ms per turn.',
    architecture:
      'Decomposes ~30,000 compound expansion actions per turn into a 12-state micro-phase automaton (~25 branches/step). Combines 4-thread Single-Observer Information-Set MCTS (SO-ISMCTS) with availability-damped PUCT, a 4-player Discounted Regret-Matching+ (DCFR) and Quantal-Regularized Equilibrium subgame solver, an Exact PIMC-Maxⁿ endgame solver with shallow upper-bound pruning, and a 224-feature seat-rotated PyTorch 3-head ResNet (Policy, 4p Value, Deep CFR Regrets) hot-loaded into pure Rust with zero FFI overhead.',
    highlights: [
      'Live zero-backend browser demo running in-browser 4-color SO-ISMCTS + 4p DCFR/RM+ with all 165 physical card scans, ML Coach, Move Grader, and time-travel replay.',
      '83.3% 4-player Arena win rate across Base + Cities + Trading Posts + Orient + Strongholds combined (vs. 25% 4-player parity).',
      'Accompanied by a 1080p 60fps 3Blue1Brown-style Manim explainer episode and a complete 19-page from-scratch technical PDF guide with 6 worked numerical traces.'
    ],
    year: '2026',
    category: 'Markets & Quant',
    stack: ['Rust', 'PyTorch', 'SO-ISMCTS', 'DCFR / RM+', 'React'],
    featured: true,
    sortOrder: 1,
    visibility: 'public',
    status: 'Live Demo · Video · PDF',
    repoUrl: 'https://github.com/mlyin/splendor-gto-solver',
    liveUrl: '/demos/splendor-gto/index.html',
    coverImage: '/images/cover_splendor_gto.jpg',
    videoUrl: '/media/splendor-gto/Splendor_GTO_3Blue1Brown_Episode.mp4',
    videoPoster: '/media/splendor-gto/episode_poster.png',
    videoCaption:
      'How a 4-Player Splendor GTO Solver Thinks — 1080p 60fps Manim episode with Computer Modern vector equations, synced narration, and felt-piano score (3:10).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Hook: All 4 Expansions' },
      { time: 11.45, label: '0:11', title: 'I. 4p Simplex' },
      { time: 38.2, label: '0:38', title: 'II. Hidden Worlds' },
      { time: 63.93, label: '1:04', title: 'III. 4-Color IS-MCTS' },
      { time: 89.34, label: '1:29', title: 'IV. DCFR Mixing' },
      { time: 119.02, label: '1:59', title: 'V. Micro-Phases & Maxⁿ' },
      { time: 159.62, label: '2:40', title: 'VI. Rust × PyTorch' }
    ],
    pdfUrl: '/media/splendor-gto/Splendor_4P_GTO_Solver_Complete_Guide.pdf',
    pdfLabel: 'Read 19-Page Technical PDF',
    sandboxUrl: '/demos/splendor-gto/explorer.html',
    updatedAt: UPDATED_AT
  },
  {
    id: 'guandan-solver',
    slug: 'guandan-solver',
    title: 'Guan Dan AI Solver (DanZero-v2)',
    tagline:
      'Full Pagat-rules Guan Dan engine, PyTorch Residual MLP (127,687 params), and Common-Random-Numbers IS-MCTS solver — with playable browser demo and 3Blue1Brown-style 3D explainer.',
    summary:
      'Guan Dan is a 4-player, 2v2 partnership climbing card game with 108 cards, dynamic wild Heart level cards, a 9-tier bomb ladder, and hidden partner information. Built from scratch in TypeScript and PyTorch, DanZero-v2 encodes hands, unseen deck counts, active level order, and hand-partition deltas into a 112D level-invariant vector with exact 0.000e+0 Python-to-TypeScript parity — powering an in-browser game table, ML Strategy Calculator, Tribute Return Advisor, and live WebSocket multiplayer server.',
    architecture:
      'Level-invariant 112D feature encoder feeding a 127,687-parameter 3-layer Residual MLP (SiLU + skip connections) trained with SmoothL1 + cross-entropy + ListNet ranking loss and explicit negative blunder rollouts to prevent Trick-1 bomb extrapolation hallucinations. Paired at inference time with zero-dependency TypeScript forward passes (<0.2 ms) and Common-Random-Numbers (CRN) determinized IS-MCTS rollouts over identical hidden-card deals.',
    highlights: [
      'Playable zero-backend browser demo running the full 4-player Pagat Guan Dan rules engine, live ML Coach, Strategy Calculator, and Tribute Return Advisor client-side.',
      '200-game 2v2 duplicate tournament benchmark (same 4 dealt hands played twice with teams rotated 90°): 98.5% win rate vs. Greedy (+3.79 avg levels) and 51.0% win rate vs. Strong Heuristic.',
      'Includes a 1080p 3Blue1Brown-style 3D Three.js explainer episode walking through the 112D vectors, level invariance, 127,687 weights, Trick-1 bomb loss correction, and 2v2 duplicate testing.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['PyTorch', 'TypeScript', 'Residual MLP', 'CRN IS-MCTS', 'React'],
    featured: true,
    sortOrder: 2,
    visibility: 'public',
    status: 'Live Demo · 3D Video',
    repoUrl: 'https://github.com/mlyin/guandan-solver',
    liveUrl: '/demos/guandan-solver/index.html',
    coverImage: '/images/cover_guandan_solver.jpg',
    videoUrl: '/media/guandan-solver/GuanDan_AI_3Blue1Brown_Episode.mp4',
    videoPoster: '/media/guandan-solver/episode_poster.png',
    videoCaption:
      'Inside a Guan Dan AI — 1080p 3Blue1Brown-style Three.js explainer covering 112D level-invariant vectors, the 127,687-parameter Residual MLP, Trick-1 bomb loss correction, and 2v2 duplicate tournaments (1:47).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Inside a Guan Dan AI' },
      { time: 16.5, label: '0:16', title: '112D State-Action Vector' },
      { time: 26.89, label: '0:27', title: 'Level-Invariant Slot 14' },
      { time: 40.35, label: '0:40', title: '127,687-Param ResMLP' },
      { time: 58.99, label: '0:59', title: 'Trick-1 Bomb Loss Fix' },
      { time: 74.39, label: '1:14', title: '2v2 Duplicate Tournaments' },
      { time: 93.65, label: '1:34', title: 'Intuition + CRN Search' }
    ],
    updatedAt: UPDATED_AT
  },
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
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Claude Vision'],
    featured: true,
    sortOrder: 1,
    visibility: 'public',
    status: 'Live Web App',
    repoUrl: 'https://github.com/mlyin/flock',
    liveUrl: 'https://sellonflock.com',
    coverImage: '/images/cover_flock.jpg',
    updatedAt: UPDATED_AT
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
    sortOrder: 2,
    visibility: 'private',
    status: 'Private Build',
    repoUrl: '',
    liveUrl: '',
    coverImage: '/images/cover_glasses_chess.jpg',
    updatedAt: UPDATED_AT
  },
  {
    id: 'voice-agent',
    slug: 'voice-agent',
    title: 'Voice-Clone Phone Agent',
    tagline:
      'Low-latency conversational phone agent combining voice cloning and real-time LLM reasoning.',
    summary:
      'An end-to-end real-time telephony pipeline that answers and places live phone calls using a custom cloned voice. Streams bidirectional audio over Twilio, transcribes caller speech in real time with Deepgram, orchestrates turn-taking and tool calls via Claude, and synthesizes natural low-latency responses through ElevenLabs.',
    architecture:
      'Python async telephony server managing WebSocket media streams between Twilio, Deepgram streaming STT, Claude conversational state, and ElevenLabs streaming TTS with barge-in interruption handling.',
    highlights: [
      'Full-duplex streaming voice pipeline tuned for natural turn-taking latency over standard PSTN calls.',
      'Combines Twilio media streams, Deepgram live ASR, Claude reasoning, and ElevenLabs cloned speech.',
      'Built to handle realistic phone conversations with custom personas and domain context.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['Python', 'Twilio', 'ElevenLabs', 'Deepgram'],
    featured: true,
    sortOrder: 3,
    visibility: 'private',
    status: 'Private Build',
    repoUrl: '',
    liveUrl: '',
    coverImage: '/images/cover_voice_agent.jpg',
    updatedAt: UPDATED_AT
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
      'Physical-digital workflow translating custom artwork and geometric specs into repeatable fixtures, alignment profiles, and printed racquet finishes.',
    highlights: [
      'Explores precision registration and custom graphics across non-planar racquet geometry.',
      'Combines physical prototyping, fabrication tolerances, and tennis equipment ergonomics.',
      'Documented as an evolving hardware build alongside software projects.'
    ],
    year: '2026',
    category: 'Hardware & Wearables',
    stack: ['Hardware', 'Fabrication', 'CAD', '3D Printing'],
    featured: true,
    sortOrder: 4,
    visibility: 'private',
    status: 'Hardware Build',
    repoUrl: '',
    liveUrl: '',
    coverImage: '/images/cover_tennis_print.jpg',
    updatedAt: UPDATED_AT
  }
];
