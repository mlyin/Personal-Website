import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  getStandaloneAuthUrl,
  isOwnerUser,
  isPopupFallbackError,
  signInWithGoogle,
  signOutAccount
} from '../lib/firebase';
import {
  fetchPosts,
  fetchProfile,
  fetchProjects,
  subscribeAllInquiries
} from '../lib/portfolioStore';
import { DEFAULT_POSTS } from '../data/seedData';
import { FEATURED_PROJECTS, PORTFOLIO_PROFILE } from '../data/portfolio';
import type {
  ContactInquiry,
  PortfolioProfile,
  PortfolioProject,
  WritingPost
} from '../types';
import { OwnerStudio } from './OwnerStudio';

interface StudioLauncherProps {
  onClose: () => void;
}

export default function StudioLauncher({ onClose }: StudioLauncherProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFallback, setAuthFallback] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [profile, setProfile] = useState<PortfolioProfile>(PORTFOLIO_PROFILE);
  const [projects, setProjects] =
    useState<PortfolioProject[]>(FEATURED_PROJECTS);
  const [posts, setPosts] = useState<WritingPost[]>(DEFAULT_POSTS);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  const ownerMode = isOwnerUser(user);

  const loadData = useCallback(async () => {
    try {
      const [remoteProfile, remoteProjects, remotePosts] = await Promise.all([
        fetchProfile(),
        fetchProjects(),
        fetchPosts(true)
      ]);
      if (remoteProfile) setProfile(remoteProfile);
      if (remoteProjects.length > 0) setProjects(remoteProjects);
      if (remotePosts.length > 0) setPosts(remotePosts);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to load studio records.'
      );
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!ownerMode) {
      setInquiries([]);
      return;
    }
    void loadData();
    const unsub = subscribeAllInquiries(
      (items) => setInquiries(items),
      (err) => console.error(err)
    );
    return () => unsub();
  }, [ownerMode, loadData]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthFallback(false);
    setSigningIn(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn && !isOwnerUser(signedIn)) {
        setAuthError(
          `Signed in as ${signedIn.email}. Owner Studio is restricted to the site owner account.`
        );
      }
    } catch (err) {
      if (isPopupFallbackError(err)) {
        setAuthFallback(true);
        setAuthError(
          'Sign-in popup was blocked. Open this page in a browser tab to sign in.'
        );
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to sign in right now.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (ownerMode) {
    return (
      <OwnerStudio
        open
        ownerEmail={user?.email ?? ''}
        profile={profile}
        projects={projects}
        posts={posts}
        inquiries={inquiries}
        onClose={onClose}
        onRefresh={loadData}
        onSignOut={async () => {
          await signOutAccount();
          onClose();
        }}
      />
    );
  }

  return (
    <div
      className="modal-backdrop modal-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Studio Sign-In"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="studio-panel" style={{ width: 'min(420px, 100%)' }}>
        <div className="studio-header">
          <strong>Owner Studio</strong>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="studio-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {authError && (
            <div role="alert" className="alert-banner alert-banner--error">
              {authError}{' '}
              {authFallback && (
                <a
                  href={getStandaloneAuthUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline' }}
                >
                  Open in Browser
                </a>
              )}
            </div>
          )}
          <p className="form-helper">
            Sign in with your owner Google account to manage portfolio records.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!authReady || signingIn}
            onClick={handleSignIn}
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
        </div>
      </div>
    </div>
  );
}
