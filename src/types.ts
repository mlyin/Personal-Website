export type ProjectCategory =
  | 'Markets & Quant'
  | 'Applied AI & Voice'
  | 'Consumer & Mobile'
  | 'Systems & Infra'
  | 'Hardware & Wearables';

export type ProjectVisibility = 'public' | 'private';

export interface TimelineEntry {
  id: string;
  period: string;
  role: string;
  org: string;
  location: string;
  summary: string;
}

export interface PortfolioProfile {
  name: string;
  domain: string;
  kicker: string;
  headline: string;
  subheadline: string;
  location: string;
  availability: string;
  bioParagraphs: string[];
  focusAreas: string[];
  resumeUrl: string;
  resumeNote: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  contactEmail: string;
  timeline: TimelineEntry[];
  updatedAt: string;
}

export interface VideoChapter {
  time: number;
  label: string;
  title: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  architecture: string;
  highlights: string[];
  year: string;
  category: ProjectCategory;
  stack: string[];
  featured: boolean;
  sortOrder: number;
  visibility: ProjectVisibility;
  status: string;
  repoUrl: string;
  liveUrl: string;
  coverImage: string;
  videoUrl?: string;
  videoPoster?: string;
  videoCaption?: string;
  videoChapters?: VideoChapter[];
  pdfUrl?: string;
  pdfLabel?: string;
  sandboxUrl?: string;
  sandboxLabel?: string;
  updatedAt: string;
}

export interface WritingPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  topic: string;
  publishedDate: string;
  readTime: string;
  published: boolean;
  body: string;
  relatedProjectSlug: string;
  updatedAt: string;
}

export type InquiryStatus = 'new' | 'read' | 'archived';

export interface ContactInquiry {
  id: string;
  senderUid: string;
  senderEmail: string;
  name: string;
  replyEmail: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}
