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
