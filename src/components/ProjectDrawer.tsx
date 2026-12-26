import { useEffect } from 'react';
import { ArrowUpRight, Github, Lock, X } from 'lucide-react';
import type { PortfolioProject } from '../types';

interface ProjectDrawerProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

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
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}
        >
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              Visit Live Build <ArrowUpRight size={15} />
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
