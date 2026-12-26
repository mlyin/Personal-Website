import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_POSTS,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS
} from '../data/seedData';
import type {
  ContactInquiry,
  InquiryStatus,
  PortfolioProfile,
  PortfolioProject,
  WritingPost
} from '../types';

export async function fetchProfile(): Promise<PortfolioProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'profile', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as PortfolioProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'profile/main');
  }
}

export async function saveProfile(profile: PortfolioProfile): Promise<void> {
  try {
    const payload: PortfolioProfile = {
      ...profile,
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'profile', 'main'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'profile/main');
  }
}

export async function fetchProjects(): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(collection(db, 'projects'));
    const list = snap.docs.map((d) => ({
      ...(d.data() as Omit<PortfolioProject, 'id'>),
      id: d.id
    }));
    return list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }
}

export async function saveProject(project: PortfolioProject): Promise<void> {
  const cleanSlug = project.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  if (!cleanSlug) {
    throw new Error('Project slug must contain letters or numbers.');
  }

  const payload = {
    slug: cleanSlug,
    title: project.title.trim().slice(0, 120),
    tagline: project.tagline.trim().slice(0, 240),
    summary: project.summary.trim().slice(0, 2400),
    architecture: project.architecture.trim().slice(0, 1600),
    highlights: project.highlights
      .map((h) => h.trim())
      .filter(Boolean)
      .slice(0, 10),
    year: project.year.trim().slice(0, 16),
    category: project.category,
    stack: project.stack
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12),
    featured: Boolean(project.featured),
    sortOrder: Number.isFinite(project.sortOrder) ? project.sortOrder : 50,
    visibility: project.visibility === 'private' ? 'private' : 'public',
    status: project.status.trim().slice(0, 60),
    repoUrl: project.visibility === 'private' ? '' : project.repoUrl.trim().slice(0, 300),
    liveUrl: project.liveUrl.trim().slice(0, 300),
    coverImage: project.coverImage.trim().slice(0, 300),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'projects', cleanSlug), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `projects/${cleanSlug}`);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
  }
}

export async function fetchPosts(includeDrafts: boolean): Promise<WritingPost[]> {
  try {
    const q = includeDrafts
      ? collection(db, 'posts')
      : query(collection(db, 'posts'), where('published', '==', true));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      ...(d.data() as Omit<WritingPost, 'id'>),
      id: d.id
    }));
    return list.sort((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || '')
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'posts');
  }
}

export async function savePost(post: WritingPost): Promise<void> {
  const cleanSlug = post.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);

  if (!cleanSlug) {
    throw new Error('Post slug must contain letters or numbers.');
  }

  const payload = {
    slug: cleanSlug,
    title: post.title.trim().slice(0, 180),
    subtitle: post.subtitle.trim().slice(0, 300),
    topic: post.topic.trim().slice(0, 60),
    publishedDate: post.publishedDate.trim().slice(0, 30),
    readTime: post.readTime.trim().slice(0, 30),
    published: Boolean(post.published),
    body: post.body.trim().slice(0, 15000),
    relatedProjectSlug: post.relatedProjectSlug.trim().slice(0, 80),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'posts', cleanSlug), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `posts/${cleanSlug}`);
  }
}

export async function deletePost(postId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
  }
}

export async function createInquiry(
  user: User,
  input: {
    name: string;
    replyEmail: string;
    topic: string;
    message: string;
  }
): Promise<string> {
  const payload = {
    senderUid: user.uid,
    senderEmail: (user.email ?? '').trim().slice(0, 200),
    name: input.name.trim().slice(0, 120),
    replyEmail: input.replyEmail.trim().slice(0, 200),
    topic: input.topic.trim().slice(0, 80),
    message: input.message.trim().slice(0, 4000),
    status: 'new' as InquiryStatus,
    createdAt: new Date().toISOString()
  };

  try {
    const ref = await addDoc(collection(db, 'inquiries'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'inquiries');
  }
}

export function subscribeOwnInquiries(
  uid: string,
  onData: (items: ContactInquiry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'inquiries'), where('senderUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({
          ...(d.data() as Omit<ContactInquiry, 'id'>),
          id: d.id
        }))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeAllInquiries(
  onData: (items: ContactInquiry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'inquiries'),
    (snap) => {
      const items = snap.docs
        .map((d) => ({
          ...(d.data() as Omit<ContactInquiry, 'id'>),
          id: d.id
        }))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}

export async function seedDefaultsToFirestore(): Promise<void> {
  await saveProfile(DEFAULT_PROFILE);
  await Promise.all(DEFAULT_PROJECTS.map((project) => saveProject(project)));
  await Promise.all(DEFAULT_POSTS.map((post) => savePost(post)));
}
