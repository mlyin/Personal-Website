import type { PortfolioProfile, PortfolioProject } from '../types';

const UPDATED_AT = '2026-12-28T00:00:00.000Z';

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
    id: 'local-gto-studio',
    slug: 'local-gto-studio',
    title: 'Local GTO Studio & Live Arena',
    tagline:
      'Zero-dependency Rust poker solver, Study UI, and Live Bot Arena across HU–9-Max NLHE, 4–9 Max PLO4, and 2–10 Max Double-Board Bomb Pots — with live Cloud Run arena and 3D explainer.',
    summary:
      'A strictly local, zero-external-crate Rust equilibrium solver paired with a SQLite flop cache, GTO-Wizard-style Study UI, and live Cloud Run Bot Arena. Solves heads-up through 9-Max No-Limit Hold’em (8–200bb, uneven stacks, UTG/Mississippi straddles, BB antes, and 3–6 way multiway pots), and now extends to full 4–9 Max Pot-Limit Omaha (PLO4) and 2–10 Max Double-Board PLO4 Bomb Pots (DBBP) with exact 50/50 split-pot payoffs, exploitative multiway seat-lock personas, and real-time EV-loss grading.',
    architecture:
      'Pure Rust vectorized DCFR for exact 1,326-combo NLHE postflop trees with SPR-aware geometric turn sizing and suit isomorphism, plus external-sampling multiway MCCFR (3–6 seats) with k-means bucketing. For Double-Board PLO4 Bomb Pots across up to 10 seats, hands map onto an ordered 10×10 = 100 (Board A × Board B) joint bucket surface separating Scoop (Nuts/Nuts), Freeroll (Nuts/Draw), and Bare Half (Nuts/Dead quartering risk). Recent solver milestones add exact Bayesian ancestor-path reach conditioning over 2,400-deal card-removal rollouts, multi-epoch DCFR regret delta merging (eliminating intra-worker discount sign inversion), multiway seat_locks exploitative personas (fold/raise/lead/bare-half aggression), multi-street range carry, and a hero_only wire mode that compresses 9-way DBBP payloads from ~10 MB down to ~3 KB (< 8 KB).',
    highlights: [
      'Live Cloud Run Bot Arena (6–9 Max uneven/deep stacks, real-time solver thinking, EV-loss grading) and full /study UI (4–9 Max, Multiway, Aggregate Reports, HH Analyzer, Drill, ICM, and Node-Locking) running on a lightweight 74.4 MiB warm-start container.',
      'Verified NLHE calibration: 1.15pp preflop MAE across 75 6-Max 100bb anchors, As7d2c UTG vs BB SRP within +0.02bb root EV and 2.4pp C-bet frequency error (0.2%–1.2% pot exploitability), and 65,381 flops presolved across a 4-Mac cluster for 79–132ms SQLite cache hits.',
      'Full 4–9 Max PLO4 & 2–10 Max Double-Board Bomb Pot solver with 10×10 Scoop/Freeroll/Bare-Half bucketing, exact Bayesian ancestor-path reach, 1-click multiway seat_locks exploit presets, #plo Study UI view, and 3 KB hero_only wire mode — explained in a 2:21 1080p 3D Three.js episode.'
    ],
    year: '2026',
    category: 'Markets & Quant',
    stack: ['Rust', 'DCFR / MCCFR', 'NLHE · PLO4 · DBBP', 'SQLite', 'Cloud Run'],
    featured: true,
    sortOrder: 0,
    visibility: 'private',
    status: 'Live Arena · Study UI · 3D Video',
    repoUrl: '',
    liveUrl: 'https://gto-live-arena-anqrkxjyra-ue.a.run.app',
    sandboxUrl: 'https://gto-live-arena-anqrkxjyra-ue.a.run.app/study',
    sandboxLabel: 'Open GTO Study UI',
    coverImage: '/images/cover_local_gto.jpg',
    videoUrl: '/media/local-gto/LocalGTO_3D_Episode.mp4',
    videoPoster: '/media/local-gto/episode_poster.png',
    videoCaption:
      'Inside Local GTO Studio — 1080p 3Blue1Brown-style Three.js explainer covering the zero-dependency Rust engine, 1,326-combo NLHE DCFR calibration & 65,381-flop 4-Mac cluster, the 10×10 Double-Board PLO4 Scoop/Freeroll/Bare-Half grid, exact Bayesian ancestor-path reach & multi-epoch DCFR delta merging, multiway seat_locks exploits, 3 KB hero_only wire compression, and the live Cloud Run Bot Arena (2:21).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Zero-Dependency Rust Engine' },
      { time: 23.34, label: '0:23', title: 'NLHE DCFR & 4-Mac Cluster' },
      { time: 52.78, label: '0:53', title: 'Double-Board PLO4 10×10 Grid' },
      { time: 78.99, label: '1:19', title: 'Bayesian Reach & DCFR Deltas' },
      { time: 101.75, label: '1:42', title: 'Seat Locks & 3 KB Wire Mode' },
      { time: 126.24, label: '2:06', title: 'Live Bot Arena & Study UI' }
    ],
    updatedAt: UPDATED_AT
  },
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
      '83.3% 4-player Arena win rate across Base + Cities + Trading Posts + Orient + Strongholds combined (vs. 25% 4-player parity), plus a 100,000-game Base strategy & 40,072-turn Hybrid GTO self-play deck (.pptx).',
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
    title: 'Guan Dan AI Solver (DanZero-v6)',
    tagline:
      'Full Pagat-rules Guan Dan engine, 224D PyTorch Multi-Head Cross-Action Attention ResNet + Distilled 4-Hand World Critic (1.14M params, +46.5 Elo / 56.65% WR over DanZero-v5 Master across 100,000 duplicate games), 8-category Bayesian beliefs, and neural-leaf PIMC α–β endgame solver.',
    summary:
      'Guan Dan is a 4-player, 2v2 partnership climbing card game with 108 cards, dynamic wild Heart level cards, a 9-tier bomb ladder, and hidden partner information. Built from scratch in TypeScript and PyTorch, DanZero-v6 encodes hands, control-card retention, post-move regrouping quality, 4-to-Straight-Flush draws, unseen deck counts, active level order, bomb-tier power, partner/opponent void & tempo signals, and 2v2 race differentials into a 224D level-invariant state-action vector plus 120D world encoder with exact 0.000e+00 Python-to-TypeScript parity — powering an in-browser game table, live Auto ML Coach (with post-move hand-restructure previews & % W / lv scale tooltips), Strategy Calculator, Tribute Return Advisor, and WebSocket multiplayer server.',
    architecture:
      'Level-invariant 224D feature encoder feeding a 1,135,753-parameter Multi-Head Cross-Action Self-Attention ResNet (224 → 384 × 2 → [Pre-LN 4×48 MHA] → [Mean+Max Context Pool] → 384 → Q + 6Cls + V(s)) plus a distilled 4-hand WorldValueNet (120 → 192 → 192 → 1, 60,481 params, ~46 µs/call), trained via PFSP League + PerfectDou 512-wide 4-hand CTDE Oracle Critic, 4-way CRN rollouts, and Win-First payoff shaping across 426,000 self-play hands (16,555,417 evaluations) on Apple Silicon MPS GPU. Paired at inference time with flat Float64Array cache-tiled GEMM TypeScript forward passes (8.06 MiB weights), 8-category positive-play & pass-history Bayesian beliefs, calibrated 0.12× tactical priors + hard zero-blunder safety floors, and a neural-leaf Win-First exact PIMC α–β endgame solver (≤ 20 active cards) — beating frozen DanZero-v5 Master 56.65% ± 0.24% WR (+46.5 Elo, +0.3879 lv, z = +54.28) across 100,000 duplicate 2v2 games at 12.62 ms/turn (+103.4 cumulative Elo over DanZero-v4 Master), with 97/97 tests and 0 critical blunders across 500 multi-level audit hands (43,107 decisions).',
    highlights: [
      'Playable zero-backend browser demo running the full 4-player Pagat Guan Dan rules engine, DanZero-v6 224D Multi-Head Attention engine, neural-leaf Win-First exact PIMC α–β endgame solver, live Auto ML Coach with post-move hand-restructure previews & % W / lv tooltips, Strategy Calculator, and Tribute Return Advisor client-side.',
      '100,000-game duplicate 2v2 showdown (50,000 unseen deals × 2 swaps across all 13 levels): DanZero-v6 Master beats frozen DanZero-v5 Master 56.65% ± 0.24% WR (+46.5 Elo, +0.3879 lv, z = +54.28, sweeps 11,282–34,090–4,628, 28.61% vs 18.30% 1–2 double wins, winning 55.98%–57.37% on every single level) at 12.62 ms/turn. Raw neural net also scores 80.33% WR (+1.965 lv, 51.3% double wins) over 600g vs Strong Heuristic, 100.00% WR (400–0) vs Greedy, and 58.45% WR (+59.3 Elo) over 4,000g vs Frozen DanZero-v5.',
      'Verified to 0.000e+00 Python↔TypeScript 224D + 120D parity, 97/97 unit & adversarial tactical tests, and 0 critical blunders / 0 exceptions across a 500-game multi-level stress audit (43,107 decisions, 158 tribute returns), accompanied by a 1:54 1080p 3Blue1Brown-style 3D Three.js explainer.'
    ],
    year: '2026',
    category: 'Applied AI & Voice',
    stack: ['PyTorch', 'TypeScript', 'MHA Set-Context ResNet', 'Neural-Leaf PIMC α–β', 'React'],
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
      'Inside a Guan Dan AI — 1080p 3Blue1Brown-style Three.js explainer covering the 128D state-action vector, Level-Invariant Slot 14, the 166,407-parameter DanZero-v4 Residual MLP, 4-way CRN counterfactual self-play across 105,500 hands, 2v2 duplicate benchmarks, and neural + Bayesian + exact PIMC α–β endgame search (1:54).',
    videoChapters: [
      { time: 0.0, label: '0:00', title: 'Inside a Guan Dan AI' },
      { time: 16.5, label: '0:17', title: '128D State-Action Vector' },
      { time: 27.57, label: '0:28', title: 'Level-Invariant Slot 14' },
      { time: 41.03, label: '0:41', title: '166,407-Param ResMLP' },
      { time: 59.48, label: '0:59', title: 'Counterfactual Self-Play' },
      { time: 79.96, label: '1:20', title: '2v2 Duplicate Benchmarks' },
      { time: 96.85, label: '1:37', title: 'Neural + Bayesian + Endgame' }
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
    id: 'myvoiceclanker',
    slug: 'myvoiceclanker',
    title: 'myvoiceclanker',
    tagline:
      'Real-time GPT-Live phone voice agent and inbound receptionist with DTMF tool delegation, mark-aligned stereo recording, and an interactive dashboard sandbox.',
    summary:
      'A private local dashboard and telephony server that places outbound phone calls and answers incoming calls over standard PSTN lines. Twilio Media Streams bridge 8 kHz G.711 μ-law audio directly to an OpenAI GPT-Live (gpt-live-1.1) WebSocket session with zero resampling across 38 built-in voices and 9 languages — paired with a delegated gpt-6-luna tool backend for navigating phone menus and ending calls safely, an inbound business receptionist with a 6-step refusal gate, and local stereo WAV recording with click-to-seek transcripts.',
    architecture:
      'Python FastAPI and async WebSocket telephony bridge connecting Twilio Media Streams directly to OpenAI’s Live WebSocket in native 8 kHz audio/pcmu. Because GPT-Live has no built-in function tools, menu navigation and hang-ups delegate to a low-latency gpt-6-luna backend (reasoning disabled, 96-token cap, responses or client delegation) exposing strictly validated press_keys ([0-9*#w]{1,20}, in-band DTMF or TwiML) and safety-gated end_call (requiring a goodbye phrase within 30 s or 30 s of caller silence). Bidirectional audio is recorded locally as 8 kHz 16-bit stereo WAVs aligned via Twilio playback marks (assistant_shift_ms), while retaining the original Deepgram + Claude + ElevenLabs voice-clone pipeline in the API.',
    highlights: [
      'Interactive client-side dashboard sandbox simulating live GPT-Live calls across all 38 OpenAI voices & 9 languages, real Web Audio ITU-T Q.23 DTMF tones, barge-in interruption, and mark-aligned 8 kHz stereo WAV waveform scrubbing.',
      'Delegated gpt-6-luna tool backend with strict guardrails: cancels spoken acknowledgements within 800 ms, refuses to guess unlisted PINs or account numbers ("No key fits"), and blocks premature mid-call hang-ups outside the 30 s goodbye/silence window.',
      'Full inbound receptionist mode with automatic Twilio webhook sync & rollback, a 6-step refusal gate (switch, allowlist, API key, single-call lock, connection readiness, daily minute cap), masked caller privacy, and 3-line post-call gpt-6-luna summaries (store: false).'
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
