import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  Compass,
  FileText,
  Github,
  Lock,
  Play,
  X
} from 'lucide-react';
import type { PortfolioProject } from '../types';

interface ProjectDrawerProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const isExternal = (url: string) => /^https?:\/\//i.test(url);

  const jumpToChapter = (seconds: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = seconds;
    v.play().catch(() => {});
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="drawer-panel">
        <div className="modal-topbar">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--ink-muted)'
            }}
          >
            <span style={{ color: 'var(--accent)' }}>{project.category}</span>
            <span>·</span>
            <span>{project.year}</span>
            {project.status && (
              <>
                <span>·</span>
                <span>{project.status}</span>
              </>
            )}
          </div>
          <button
            id="close-project-drawer"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close project detail"
          >
            <X size={18} />
          </button>
        </div>

        {project.coverImage && (
          <div className="drawer-cover">
            <img
              src={project.coverImage}
              alt={`${project.title} editorial illustration`}
              className="editorial-art"
            />
          </div>
        )}

        <h2 id="project-drawer-title" className="drawer-title">
          {project.title}
        </h2>
        <p className="drawer-lead">{project.tagline}</p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.65rem',
            marginBottom: '1.5rem'
          }}
        >
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target={isExternal(project.liveUrl) ? '_blank' : undefined}
              rel={isExternal(project.liveUrl) ? 'noopener noreferrer' : undefined}
              className="btn btn-primary btn-sm"
            >
              {isExternal(project.liveUrl) ? 'Visit Live Build' : 'Launch Interactive Demo'}{' '}
              <ArrowUpRight size={15} />
            </a>
          )}
          {project.pdfUrl && (
            <a
              href={project.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <FileText size={15} /> {project.pdfLabel || 'Read Technical PDF'}
            </a>
          )}
          {project.sandboxUrl && (
            <a
              href={project.sandboxUrl}
              target={isExternal(project.sandboxUrl) ? '_blank' : undefined}
              rel={isExternal(project.sandboxUrl) ? 'noopener noreferrer' : undefined}
              className="btn btn-secondary btn-sm"
            >
              <Compass size={15} /> {project.sandboxLabel || 'Math Sandbox'}
            </a>
          )}
          {project.visibility === 'public' && project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <Github size={15} /> View Source on GitHub
            </a>
          ) : (
            <span
              className="visibility-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.38rem 0.7rem'
              }}
            >
              <Lock size={12} /> Private repository — overview shared
            </span>
          )}
        </div>

        {project.videoUrl && (
          <div className="drawer-section">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Play size={13} /> Explainer Episode (1080p)
            </h3>
            <div className="drawer-video-wrap">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster={project.videoPoster}
                className="drawer-video"
              >
                <source src={project.videoUrl} type="video/mp4" />
              </video>
            </div>
            {project.videoCaption && (
              <p className="drawer-video-caption">{project.videoCaption}</p>
            )}
            {project.videoChapters && project.videoChapters.length > 0 && (
              <div className="drawer-chapters">
                {project.videoChapters.map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    className="drawer-chapter-pill"
                    onClick={() => jumpToChapter(ch.time)}
                  >
                    <span className="drawer-chapter-time">{ch.label}</span>
                    <span>{ch.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="drawer-section">
          <h3>Overview</h3>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.75 }}>
            {project.summary}
          </p>
        </div>

        {project.highlights.length > 0 && (
          <div className="drawer-section">
            <h3>Key Highlights</h3>
            <ul className="drawer-highlights">
              {project.highlights.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {project.architecture && (
          <div className="drawer-section">
            <h3>Architecture &amp; Mechanics</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.75 }}>
              {project.architecture}
            </p>
          </div>
        )}

        {project.stack.length > 0 && (
          <div className="drawer-section">
            <h3>Stack &amp; Domain</h3>
            <div className="stack-list">
              {project.stack.map((tech) => (
                <span key={tech} className="stack-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
