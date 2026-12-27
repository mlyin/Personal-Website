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
    videoUrl: '/media/splendor-gto/Splendor_4P_Base_GTO_Explained.mp4',
    videoPoster: '/media/splendor-gto/base_episode_poster.png',
    videoCaption:
      'How a 4-Player Base Splendor GTO Solver Thinks — 1080p intuition-first Manim episode defining every unit, formula, and benchmark from scratch: classic 4p rules, 4p simplex & kingmaking, Information Sets, chess-style eval points, 1-vs-3 Greedy Bot Arena testing, Softmax odds doubling, 4-color IS-MCTS & PUCT, DCFR/RM+ mixing, exact 15-VP Maxⁿ endgames, and PyTorch self-play (10:36).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Part 0 · Base 4p Rules' },
      { time: 53.77, label: '0:54', title: 'I. 4p Simplex & Kingmaking' },
      { time: 128.3, label: '2:08', title: 'II. Hidden Decks & Info Sets' },
      { time: 164.47, label: '2:44', title: 'III. Eval, Arena & Softmax' },
      { time: 379.4, label: '6:19', title: 'IV. 4-Color IS-MCTS & PUCT' },
      { time: 451.97, label: '7:32', title: 'V. DCFR / RM+ Mixing' },
      { time: 520.63, label: '8:41', title: 'VI. Exact 15-VP Maxⁿ' },
      { time: 566.93, label: '9:27', title: 'VII. PyTorch ResNet' }
    ],
    pdfUrl: '/media/splendor-gto/Splendor_4P_Base_GTO_Solver_Guide.pdf',
    pdfLabel: 'Read Base 4p Technical PDF',
    sandboxUrl: '/demos/splendor-gto/explorer.html',
    updatedAt: UPDATED_AT
  },
  {
    id: 'guandan-solver',
    slug: 'guandan-solver',
    title: 'Guan Dan AI Solver (DanZero-v3)',
    tagline:
      'Full Pagat-rules Guan Dan engine, 128D PyTorch Self-Play League Residual MLP (166,407 params), Bayesian belief CRN IS-MCTS, and exact endgame solver — with playable browser demo and 3D explainer.',
    summary:
      'Guan Dan is a 4-player, 2v2 partnership climbing card game with 108 cards, dynamic wild Heart level cards, a 9-tier bomb ladder, and hidden partner information. Built from scratch in TypeScript and PyTorch, DanZero-v3 encodes hands, unseen deck counts, active level order, bomb-tier power, seat-order blocking, and pass-history beliefs into a 128D level-invariant vector with exact 0.000e+00 Python-to-TypeScript parity — powering an in-browser game table, live Auto ML Coach, Strategy Calculator, Tribute Return Advisor, and WebSocket multiplayer server.',
    architecture:
      'Level-invariant 128D feature encoder feeding a 166,407-parameter 3-layer Residual MLP (128 → 256 × 3 → Q + 6Cls, SiLU + skip connections) trained across 35,500 self-play league hands (1,428,034 samples) via Double-Q TD(λ) DMC on Apple Silicon MPS GPU. Paired at inference time with <0.2 ms zero-dependency TypeScript forward passes (1.19 MB weights), action-history Bayesian belief CRN IS-MCTS rollouts, and a fast 1–2 ply dedicated endgame solver verified across 65 tests and 200 audited bot games (0 critical blunders over 17,268 decisions).',
    highlights: [
      'Playable zero-backend browser demo running the full 4-player Pagat Guan Dan rules engine, DanZero-v3 neural engine, live Auto ML Coach, Strategy Calculator, and Tribute Return Advisor client-side.',
      '400-game held-out 2v2 duplicate tournament benchmark (200 unseen deals × 2 seat-swapped games): 59.25% win rate (+0.59 avg levels, 32.25% 1–2 double wins) vs. Strong Heuristic and 98.75% win rate (+3.81 avg levels, 93.25% double wins) vs. Greedy.',
      'Bayesian belief CRN search + exact endgame solver verified by 65/65 unit & tactical audit tests and 0 critical blunders across 200 simulated bot games (17,268 decisions), paired with a 1080p 3Blue1Brown-style 3D Three.js explainer.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['PyTorch', 'TypeScript', 'Residual MLP', 'Bayesian CRN IS-MCTS', 'React'],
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
      'Inside a Guan Dan AI — 1080p 3Blue1Brown-style Three.js explainer covering the foundational level-invariant state-action encoder, Residual MLP architecture (now scaled to DanZero-v3: 128D, 166,407 params), Trick-1 bomb loss correction, and 2v2 duplicate tournaments (1:47).',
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
    id: 'glasses-chess',
    slug: 'glasses-chess',
    title: 'Glasses Chess',
    tagline:
      'Hands-free voice chess and physical board scanner for Meta Ray-Ban Display — with live lens simulator and 3D explainer video.',
    summary:
      'Meta’s Ray-Ban Display Web App runtime has zero microphone, zero audio output, and zero camera access. Glasses Chess bridges both gaps: a companion phone browser streams speech from the glasses’ Bluetooth mic over WebSockets to a Node server running chess.js and Stockfish 18 while speaking replies back into the temple speakers, and a native iPhone app (Meta Device Access Toolkit) scans real wooden boards through the glasses camera via Claude Vision to project the best-move arrow directly into your lens.',
    architecture:
      'Two independent pipelines serving the glasses waveguide HUD: (1) continuous Bluetooth ASR relayed to a homophone-normalizing move parser that intersects noisy speech ("before" → b4, "detour" → d2, "seesaw" → c4) strictly against legal chess.js moves before querying Stockfish 18, plus phone-free Meta dictation and swipe-pinch cursor fallbacks; (2) native iOS camera capture → Claude Vision 64-square FEN parser → Stockfish 18 best-move arrow overlay.',
    highlights: [
      'Live client-side Meta Ray-Ban Display lens simulator running the real fuzzy ASR homophone parser, interactive swipe-pinch board, and simulated physical board scan.',
      'Never trusts raw speech recognition: normalizes ASR homophones and intersects strictly against chess.js legal moves so illegal parses never slip through.',
      'Accompanied by a 1080p 3Blue1Brown-style 3D Three.js explainer walking through the sealed lens paradox, two-device voice relay, legal-move sieve, and board scan pipeline.'
    ],
    year: '2026',
    category: 'Hardware & Wearables',
    stack: ['JavaScript', 'Smart Glasses', 'Stockfish 18', 'Claude Vision'],
    featured: true,
    sortOrder: 3,
    visibility: 'private',
    status: 'Live Demo · 3D Video',
    repoUrl: '',
    liveUrl: '/demos/glasses-chess/index.html',
    coverImage: '/images/cover_glasses_chess.jpg',
    videoUrl: '/media/glasses-chess/GlassesChess_3D_Episode.mp4',
    videoPoster: '/media/glasses-chess/episode_poster.png',
    videoCaption:
      'Inside Glasses Chess — 1080p 3D Three.js explainer covering the sealed Web App runtime, two-device Bluetooth voice relay, homophone × legal-move filter, phone-free fallbacks, and physical board scanning (1:46).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'The Sealed Lens Paradox' },
      { time: 18.32, label: '0:18', title: 'Two-Device Voice Relay' },
      { time: 38.94, label: '0:39', title: 'Fuzzy ASR × Legal Filter' },
      { time: 59.9, label: '1:00', title: 'Phone-Free Fallbacks' },
      { time: 75.1, label: '1:15', title: 'Board Scan → Best Move' },
      { time: 96.66, label: '1:37', title: 'Eyes Up, Hands Free' }
    ],
    updatedAt: UPDATED_AT
  },
  {
    id: 'glasses-poker',
    slug: 'glasses-poker',
    title: 'Glasses Poker (GTO HUD)',
    tagline:
      'Real-time heads-up poker GTO HUD for Meta Ray-Ban Display with automatic card vision, 6M hands/s evaluator, and exact 2–30bb Nash tables — with live lens simulator and 3D explainer.',
    summary:
      'Peel two hole cards at a heads-up table and the optimal mixed strategy floats right inside your Meta Ray-Ban Display lens — color-coded red to bet/raise, green to call/check, and blue to fold. A companion iPhone app streams the glasses camera with smart frame gating into Claude Vision and an evidence-scored temporal tracker, feeding a fast GTO engine that pushes live equity and mixed frequencies over Server-Sent Events.',
    architecture:
      'Frame-gated camera capture separates peeled near-lens hole cards from the mid-table board row while ignoring the deck and opponent hands. An evidence-scored temporal tracker (low = 0, medium = +1, high = +2, ACCEPT = 2) enforces monotonic flop→turn→river growth and clean two-confirmation hand resets. Under 20bb, lookups hit exact fictitious-play Push/Fold Nash equilibria (169×169 equity matrix, 166 KB); deeper and postflop, a 6M hands/s 7-card evaluator narrows opponent ranges and computes Monte Carlo / exact river equity against pot odds.',
    highlights: [
      'Live client-side Meta Ray-Ban GTO HUD simulator running the real 6M hands/s evaluator, natural dictation parser, postflop advisor, and interactive 13×13 Push/Fold Nash heatmap.',
      'Exact 2–30bb fictitious-play Nash equilibrium tables (10bb: SB shoves 57.9%, BB calls 37.2%) computed from 12,000 samples per matchup in 166 KB.',
      'Includes a 1080p 3Blue1Brown-style 3D Three.js explainer covering frame-gated vision separation, temporal evidence buckets, the 3D 169-hand Nash surface, and postflop range narrowing.'
    ],
    year: '2026',
    category: 'Hardware & Wearables',
    stack: ['JavaScript', 'Smart Glasses', 'Nash Equilibrium', 'Claude Vision'],
    featured: true,
    sortOrder: 4,
    visibility: 'private',
    status: 'Live Demo · 3D Video',
    repoUrl: '',
    liveUrl: '/demos/glasses-poker/index.html',
    coverImage: '/images/cover_glasses_poker.jpg',
    videoUrl: '/media/glasses-poker/GlassesPoker_3D_Episode.mp4',
    videoPoster: '/media/glasses-poker/episode_poster.png',
    videoCaption:
      'Inside Glasses Poker — 1080p 3D Three.js explainer covering frame-gated card vision, temporal evidence tracking, the 169×169 Push/Fold Nash surface, and 6M hands/s postflop range narrowing (2:04).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Real-Time Nash in a Lens' },
      { time: 20.73, label: '0:21', title: 'Frame-Gated Vision Split' },
      { time: 41.92, label: '0:42', title: 'Evidence-Scored Tracker' },
      { time: 63.99, label: '1:04', title: '169×169 & 10bb Nash' },
      { time: 90.41, label: '1:30', title: '6M Hands/s Postflop' },
      { time: 112.09, label: '1:52', title: 'SSE Stream to Lens' }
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
    sortOrder: 5,
    visibility: 'public',
    status: 'Live Web App',
    repoUrl: 'https://github.com/mlyin/flock',
    liveUrl: 'https://sellonflock.com',
    coverImage: '/images/cover_flock.jpg',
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
