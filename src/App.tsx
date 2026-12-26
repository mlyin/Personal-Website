import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { FEATURED_PROJECTS, PORTFOLIO_PROFILE } from './data/portfolio';
import type { PortfolioProject } from './types';
import { ProjectDrawer } from './components/ProjectDrawer';

const StudioLauncher = lazy(() => import('./components/StudioLauncher'));

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  });

  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );
  const [studioOpen, setStudioOpen] = useState(
    () => window.location.hash === '#studio'
  );

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('mlyin_theme', next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash === '#studio') {
        setStudioOpen(true);
        return;
      }
      if (hash.startsWith('#project/')) {
        const slug = hash.slice('#project/'.length);
        const found = FEATURED_PROJECTS.find((p) => p.slug === slug) ?? null;
        if (found) setActiveProject(found);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const openProject = (project: PortfolioProject) => {
    setActiveProject(project);
    window.history.replaceState(null, '', `#project/${project.slug}`);
  };

  const closeProject = () => {
    setActiveProject(null);
    if (window.location.hash.startsWith('#project/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const closeStudio = () => {
    setStudioOpen(false);
    if (window.location.hash === '#studio') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  return (
    <div>
      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <span className="brand-name">{PORTFOLIO_PROFILE.name}</span>
          </a>

          <div className="nav-actions">
            {PORTFOLIO_PROFILE.githubUrl && (
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="header-link"
              >
                GitHub <ArrowUpRight size={13} />
              </a>
            )}
            {PORTFOLIO_PROFILE.linkedinUrl && (
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="header-link"
              >
                LinkedIn <ArrowUpRight size={13} />
              </a>
            )}
            <button
              id="theme-toggle-btn"
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section id="work" className="section section--first">
          <div className="container">
            <div className="section-header">
              <h1 className="section-title">Projects</h1>
            </div>

            <div className="featured-grid">
              {FEATURED_PROJECTS.map((project, index) => (
                <button
                  key={project.id}
                  id={`featured-card-${project.slug}`}
                  type="button"
                  className="featured-card"
                  onClick={() => openProject(project)}
                >
                  {project.coverImage && (
                    <div className="featured-media">
                      <img
                        src={project.coverImage}
                        alt={`${project.title} editorial artwork`}
                        className="editorial-art"
                        loading={index < 2 ? 'eager' : 'lazy'}
                      />
                    </div>
                  )}
                  <div className="featured-body">
                    <div className="featured-meta">
                      <span className="featured-cat">{project.category}</span>
                      <span>{project.year}</span>
                    </div>

                    <h3 className="featured-title">{project.title}</h3>
                    <p className="featured-tagline">{project.tagline}</p>

                    <div className="featured-stack-line">
                      {project.stack.slice(0, 4).join(' · ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>© {new Date().getFullYear()} {PORTFOLIO_PROFILE.name}</div>
          <div className="footer-links">
            {PORTFOLIO_PROFILE.githubUrl && (
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            )}
            {PORTFOLIO_PROFILE.linkedinUrl && (
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </footer>

      <ProjectDrawer project={activeProject} onClose={closeProject} />
      {studioOpen && (
        <Suspense fallback={null}>
          <StudioLauncher onClose={closeStudio} />
        </Suspense>
      )}
    </div>
  );
}
