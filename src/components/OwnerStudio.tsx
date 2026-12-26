import { useEffect, useState } from 'react';
import {
  Check,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X
} from 'lucide-react';
import {
  deleteInquiry,
  deletePost,
  deleteProject,
  savePost,
  saveProfile,
  saveProject,
  seedDefaultsToFirestore,
  updateInquiryStatus
} from '../lib/portfolioStore';
import type {
  ContactInquiry,
  InquiryStatus,
  PortfolioProfile,
  PortfolioProject,
  ProjectCategory,
  TimelineEntry,
  WritingPost
} from '../types';

interface OwnerStudioProps {
  open: boolean;
  ownerEmail: string;
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  posts: WritingPost[];
  inquiries: ContactInquiry[];
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

type StudioTab = 'inbox' | 'projects' | 'writing' | 'profile';

const CATEGORIES: ProjectCategory[] = [
  'Markets & Quant',
  'Applied AI & Voice',
  'Consumer & Mobile',
  'Systems & Infra',
  'Hardware & Wearables'
];

const COVER_OPTIONS = [
  { label: 'None', value: '' },
  { label: 'Splendor GTO 4p Simplex', value: '/images/cover_splendor_gto.jpg' },
  { label: 'Protoss Architectural Grid', value: '/images/cover_protoss.jpg' },
  { label: 'Flock Optical Frame', value: '/images/cover_flock.jpg' },
  { label: 'Glasses Chess Optics', value: '/images/cover_glasses_chess.jpg' },
  { label: 'Fantasy Market Order Book', value: '/images/cover_fantasy_market.jpg' },
  { label: 'Snapline Waveform', value: '/images/cover_snapline.jpg' },
  { label: 'Voice Agent Acoustics', value: '/images/cover_voice_agent.jpg' },
  { label: 'Tennis Racquet Blueprint', value: '/images/cover_tennis_print.jpg' }
];

export function OwnerStudio({
  open,
  ownerEmail,
  profile,
  projects,
  posts,
  inquiries,
  onClose,
  onRefresh,
  onSignOut
}: OwnerStudioProps) {
  const [tab, setTab] = useState<StudioTab>('inbox');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile editor state
  const [draftProfile, setDraftProfile] = useState<PortfolioProfile>(profile);
  const [bioText, setBioText] = useState(profile.bioParagraphs.join('\n\n'));
  const [focusText, setFocusText] = useState(profile.focusAreas.join(', '));

  // Project editor state
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(
    null
  );

  // Writing editor state
  const [editingPost, setEditingPost] = useState<WritingPost | null>(null);

  useEffect(() => {
    setDraftProfile(profile);
    setBioText(profile.bioParagraphs.join('\n\n'));
    setFocusText(profile.focusAreas.join(', '));
  }, [profile]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const flash = (msg: string) => {
    setError(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const updated: PortfolioProfile = {
        ...draftProfile,
        bioParagraphs: bioText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
          .slice(0, 8),
        focusAreas: focusText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10)
      };
      await saveProfile(updated);
      await onRefresh();
      flash('Profile, timeline, and resume settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setBusy(false);
    }
  };

  const addTimelineRow = () => {
    const next: TimelineEntry = {
      id: `tl-${Date.now()}`,
      period: '2026',
      role: 'Role or Degree',
      org: 'Organization',
      location: 'New York, NY',
      summary: ''
    };
    setDraftProfile((prev) => ({
      ...prev,
      timeline: [next, ...prev.timeline]
    }));
  };

  const updateTimelineField = (
    id: string,
    field: keyof TimelineEntry,
    value: string
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      timeline: prev.timeline.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      )
    }));
  };

  const removeTimelineRow = (id: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((row) => row.id !== id)
    }));
  };

  const startNewProject = () => {
    setEditingProject({
      id: '',
      slug: '',
      title: '',
      tagline: '',
      summary: '',
      architecture: '',
      highlights: [],
      year: String(new Date().getFullYear()),
      category: 'Markets & Quant',
      stack: [],
      featured: false,
      sortOrder: projects.length + 1,
      visibility: 'public',
      status: 'Active Build',
      repoUrl: '',
      liveUrl: '',
      coverImage: '',
      updatedAt: ''
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setBusy(true);
    setError(null);
    try {
      const slug =
        editingProject.slug.trim() ||
        editingProject.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      await saveProject({ ...editingProject, slug });
      await onRefresh();
      setEditingProject(null);
      flash('Project saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await deleteProject(id);
      await onRefresh();
      flash('Project removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setBusy(false);
    }
  };

  const startNewPost = () => {
    setEditingPost({
      id: '',
      slug: '',
      title: '',
      subtitle: '',
      topic: 'Engineering',
      publishedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      }),
      readTime: '4 min read',
      published: true,
      body: '',
      relatedProjectSlug: '',
      updatedAt: ''
    });
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setBusy(true);
    setError(null);
    try {
      const slug =
        editingPost.slug.trim() ||
        editingPost.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      await savePost({ ...editingPost, slug });
      await onRefresh();
      setEditingPost(null);
      flash('Writing note saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await deletePost(id);
      await onRefresh();
      flash('Writing note deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note.');
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    setBusy(true);
    try {
      await updateInquiryStatus(id, status);
      flash(`Message marked ${status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update message.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setBusy(true);
    try {
      await deleteInquiry(id);
      flash('Message deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    setError(null);
    try {
      await seedDefaultsToFirestore();
      await onRefresh();
      flash('Default portfolio catalog synced.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync defaults.');
    } finally {
      setBusy(false);
    }
  };

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div
      className="modal-backdrop modal-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Studio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="studio-panel">
        <div className="studio-header">
          <div>
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
              Owner Studio
            </strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
              Signed in as {ownerEmail}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleSeedDefaults}
              disabled={busy}
              title="Re-sync initial catalog records"
            >
              <RotateCcw size={14} /> Sync Defaults
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await onSignOut();
                onClose();
              }}
            >
              <LogOut size={14} /> Sign Out
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close Owner Studio"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="studio-tabs">
          <button
            type="button"
            className={`filter-tab ${tab === 'inbox' ? 'is-active' : ''}`}
            onClick={() => setTab('inbox')}
          >
            Inbox ({unreadCount} new / {inquiries.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'projects' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('projects');
              setEditingProject(null);
            }}
          >
            Projects ({projects.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'writing' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('writing');
              setEditingPost(null);
            }}
          >
            Writing ({posts.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'profile' ? 'is-active' : ''}`}
            onClick={() => setTab('profile')}
          >
            About, Timeline &amp; Resume
          </button>
        </div>

        <div className="studio-body">
          {notice && (
            <div
              className="alert-banner alert-banner--success"
              style={{ marginBottom: '1rem' }}
            >
              {notice}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="alert-banner alert-banner--error"
              style={{ marginBottom: '1rem' }}
            >
              {error}
            </div>
          )}

          {tab === 'inbox' && (
            <div>
              {inquiries.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)' }}>
                  No contact messages yet. Submissions from the Contact section will appear here automatically.
                </p>
              ) : (
                inquiries.map((item) => (
                  <div key={item.id} className="studio-item-card">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '0.6rem',
                        marginBottom: '0.6rem'
                      }}
                    >
                      <div>
                        <strong>{item.name}</strong>{' '}
                        <span style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
                          ({item.replyEmail})
                        </span>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                          {item.topic} · {new Date(item.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <span className={`status-badge status-badge--${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 1rem', whiteSpace: 'pre-wrap', color: 'var(--ink-secondary)' }}>
                      {item.message}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {item.status !== 'read' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={busy}
                          onClick={() => handleInquiryStatus(item.id, 'read')}
                        >
                          <Check size={14} /> Mark Read
                        </button>
                      )}
                      {item.status !== 'archived' && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busy}
                          onClick={() => handleInquiryStatus(item.id, 'archived')}
                        >
                          Archive
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => handleDeleteInquiry(item.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'projects' && !editingProject && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                  Edit descriptions, attach links, feature projects, or update your tennis racquet build notes.
                </span>
                <button type="button" className="btn btn-primary btn-sm" onClick={startNewProject}>
                  <Plus size={14} /> Add Project
                </button>
              </div>
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="studio-item-card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{p.title}</strong>
                      <span className="visibility-pill">{p.year}</span>
                      <span className="visibility-pill">{p.category}</span>
                      {p.featured && (
                        <span className="status-badge status-badge--new">Featured</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: '0.2rem' }}>
                      {p.tagline}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditingProject({ ...p })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={busy}
                      onClick={() => handleDeleteProject(p.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'projects' && editingProject && (
            <form className="form-grid" onSubmit={handleSaveProject}>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Title</label>
                  <input
                    className="field-input"
                    value={editingProject.title}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Slug (URL ID)</label>
                  <input
                    className="field-input"
                    value={editingProject.slug}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, slug: e.target.value })
                    }
                    placeholder="tennis-racquet-printing"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="field-label">One-Line Tagline</label>
                <input
                  className="field-input"
                  value={editingProject.tagline}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, tagline: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="field-select"
                    value={editingProject.category}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        category: e.target.value as ProjectCategory
                      })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Year &amp; Sort Order</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      className="field-input"
                      value={editingProject.year}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, year: e.target.value })
                      }
                      placeholder="2026"
                    />
                    <input
                      type="number"
                      className="field-input"
                      value={editingProject.sortOrder}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sortOrder: Number(e.target.value)
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Visibility</label>
                  <select
                    className="field-select"
                    value={editingProject.visibility}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        visibility: e.target.value === 'private' ? 'private' : 'public'
                      })
                    }
                  >
                    <option value="public">Public Repository</option>
                    <option value="private">Private Build (hides repo link)</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Status Label</label>
                  <input
                    className="field-input"
                    value={editingProject.status}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, status: e.target.value })
                    }
                    placeholder="Active Build"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">GitHub Repo URL</label>
                  <input
                    className="field-input"
                    value={editingProject.repoUrl}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, repoUrl: e.target.value })
                    }
                    placeholder="https://github.com/mlyin/..."
                    disabled={editingProject.visibility === 'private'}
                  />
                </div>
                <div>
                  <label className="field-label">Live Demo URL</label>
                  <input
                    className="field-input"
                    value={editingProject.liveUrl}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, liveUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Stack (comma separated)</label>
                  <input
                    className="field-input"
                    value={editingProject.stack.join(', ')}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        stack: e.target.value.split(',').map((s) => s.trim())
                      })
                    }
                  />
                </div>
                <div>
                  <label className="field-label">Editorial Cover Artwork</label>
                  <select
                    className="field-select"
                    value={editingProject.coverImage}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        coverImage: e.target.value
                      })
                    }
                  >
                    {COVER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label">Summary / Story</label>
                <textarea
                  className="field-textarea"
                  value={editingProject.summary}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, summary: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="field-label">Architecture &amp; Mechanics</label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: '90px' }}
                  value={editingProject.architecture}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      architecture: e.target.value
                    })
                  }
                />
              </div>

              <div>
                <label className="field-label">Key Highlights (one per line)</label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: '90px' }}
                  value={editingProject.highlights.join('\n')}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      highlights: e.target.value.split('\n')
                    })
                  }
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={editingProject.featured}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      featured: e.target.checked
                    })
                  }
                />
                Show in Selected Work (Featured grid)
              </label>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <Save size={15} /> Save Project
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingProject(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {tab === 'writing' && !editingPost && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                  Publish essays, architecture notes, and build logs. Drafts stay private until published.
                </span>
                <button type="button" className="btn btn-primary btn-sm" onClick={startNewPost}>
                  <Plus size={14} /> New Note
                </button>
              </div>
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="studio-item-card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{post.title}</strong>
                      <span
                        className={`status-badge ${
                          post.published ? 'status-badge--read' : 'status-badge--archived'
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                      {post.topic} · {post.publishedDate} · {post.readTime}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditingPost({ ...post })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={busy}
                      onClick={() => handleDeletePost(post.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'writing' && editingPost && (
            <form className="form-grid" onSubmit={handleSavePost}>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Title</label>
                  <input
                    className="field-input"
                    value={editingPost.title}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Slug</label>
                  <input
                    className="field-input"
                    value={editingPost.slug}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, slug: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Subtitle / Excerpt</label>
                <input
                  className="field-input"
                  value={editingPost.subtitle}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, subtitle: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Topic</label>
                  <input
                    className="field-input"
                    value={editingPost.topic}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, topic: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label className="field-label">Date</label>
                    <input
                      className="field-input"
                      value={editingPost.publishedDate}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          publishedDate: e.target.value
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="field-label">Read Time</label>
                    <input
                      className="field-input"
                      value={editingPost.readTime}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, readTime: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="field-label">
                  Body (supports ## headings, - lists, &gt; quotes, **bold**, and ``` code blocks)
                </label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: '240px', fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}
                  value={editingPost.body}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, body: e.target.value })
                  }
                  required
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={editingPost.published}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, published: e.target.checked })
                  }
                />
                Published (visible to all visitors)
              </label>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <Save size={15} /> Save Note
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingPost(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {tab === 'profile' && (
            <form className="form-grid" onSubmit={handleSaveProfile}>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Display Name</label>
                  <input
                    className="field-input"
                    value={draftProfile.name}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Location</label>
                  <input
                    className="field-input"
                    value={draftProfile.location}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Hero Kicker</label>
                <input
                  className="field-input"
                  value={draftProfile.kicker}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, kicker: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="field-label">Hero Headline</label>
                <input
                  className="field-input"
                  value={draftProfile.headline}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, headline: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="field-label">Hero Intro</label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: '80px' }}
                  value={draftProfile.subheadline}
                  onChange={(e) =>
                    setDraftProfile({
                      ...draftProfile,
                      subheadline: e.target.value
                    })
                  }
                />
              </div>

              <div>
                <label className="field-label">
                  About Bio Paragraphs (separate paragraphs with a blank line)
                </label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: '150px' }}
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Focus Areas (comma separated)</label>
                  <input
                    className="field-input"
                    value={focusText}
                    onChange={(e) => setFocusText(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Resume PDF URL (optional)</label>
                  <input
                    className="field-input"
                    value={draftProfile.resumeUrl}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, resumeUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Public Email (optional)</label>
                  <input
                    className="field-input"
                    value={draftProfile.contactEmail}
                    onChange={(e) =>
                      setDraftProfile({
                        ...draftProfile,
                        contactEmail: e.target.value
                      })
                    }
                    placeholder="hello@matthewlandonyin.com"
                  />
                </div>
                <div>
                  <label className="field-label">X / Twitter URL (optional)</label>
                  <input
                    className="field-input"
                    value={draftProfile.xUrl}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, xUrl: e.target.value })
                    }
                    placeholder="https://x.com/..."
                  />
                </div>
              </div>

              <div className="drawer-section" style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <h3 style={{ margin: 0 }}>Experience &amp; Education Timeline</h3>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={addTimelineRow}
                  >
                    <Plus size={14} /> Add Entry
                  </button>
                </div>

                {draftProfile.timeline.map((row) => (
                  <div key={row.id} className="studio-item-card">
                    <div className="form-grid" style={{ gap: '0.75rem' }}>
                      <div className="form-row-2">
                        <input
                          className="field-input"
                          value={row.role}
                          onChange={(e) =>
                            updateTimelineField(row.id, 'role', e.target.value)
                          }
                          placeholder="Role / Degree"
                        />
                        <input
                          className="field-input"
                          value={row.org}
                          onChange={(e) =>
                            updateTimelineField(row.id, 'org', e.target.value)
                          }
                          placeholder="Company / University"
                        />
                      </div>
                      <div className="form-row-2">
                        <input
                          className="field-input"
                          value={row.period}
                          onChange={(e) =>
                            updateTimelineField(row.id, 'period', e.target.value)
                          }
                          placeholder="2024 — Present"
                        />
                        <input
                          className="field-input"
                          value={row.location}
                          onChange={(e) =>
                            updateTimelineField(row.id, 'location', e.target.value)
                          }
                          placeholder="New York, NY"
                        />
                      </div>
                      <textarea
                        className="field-textarea"
                        style={{ minHeight: '72px' }}
                        value={row.summary}
                        onChange={(e) =>
                          updateTimelineField(row.id, 'summary', e.target.value)
                        }
                        placeholder="Short summary of work or focus..."
                      />
                      <div>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeTimelineRow(row.id)}
                        >
                          <Trash2 size={13} /> Remove Entry
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <Save size={15} /> Save Profile &amp; Timeline
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
