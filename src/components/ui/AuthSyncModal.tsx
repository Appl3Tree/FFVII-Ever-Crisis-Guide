import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Cloud, LogOut, RefreshCw } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ModalShell } from './ModalShell';
import { handleTabListKeyDown } from './tabListNav';

type AuthTab = 'signin' | 'signup' | 'reset';
const AUTH_TABS: readonly AuthTab[] = ['signin', 'signup', 'reset'];

export function AuthSyncModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    firebaseEnabled,
    user,
    syncStatus,
    syncError,
    ensureAuthReady,
    signInGoogle,
    signInEmail,
    signUpEmail,
    resetPassword,
    signOut,
    retrySync,
    clearSyncError,
  } = useGuideProgress();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const signOutRef = useRef<HTMLButtonElement | null>(null);
  const prevSignedInRef = useRef(Boolean(user));

  useEffect(() => {
    const isSignedIn = Boolean(user);
    if (open && !prevSignedInRef.current && isSignedIn) {
      const f = window.requestAnimationFrame(() => signOutRef.current?.focus());
      prevSignedInRef.current = isSignedIn;
      return () => window.cancelAnimationFrame(f);
    }
    prevSignedInRef.current = isSignedIn;
    return undefined;
  }, [open, user]);

  useEffect(() => {
    if (open) {
      void ensureAuthReady();
      setNotice(null);
      setError(null);
    } else {
      setPassword('');
      setConfirmPassword('');
    }
  }, [open, ensureAuthReady]);

  const selectAuthTab = (nextTab: AuthTab) => {
    setTab(nextTab);
    setNotice(null);
    setError(null);
  };

  const handleGoogle = async () => {
    setBusy(true);
    setNotice(null);
    setError(null);
    clearSyncError();
    try {
      await signInGoogle();
      setNotice('Signed in with Google. Syncing your Command Deck progress.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in with Google.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    clearSyncError();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (tab === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (tab === 'signin') {
        await signInEmail(trimmedEmail, password);
        setPassword('');
        setNotice('Signed in. Syncing your Command Deck progress.');
      } else if (tab === 'signup') {
        await signUpEmail(trimmedEmail, password);
        setPassword('');
        setConfirmPassword('');
        setNotice('Account created. Your progress will now sync across devices.');
      } else {
        await resetPassword(trimmedEmail);
        setNotice('If an account exists for that email, a password reset link has been sent.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete that request right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const ok = await signOut();
      if (!ok) setError('Could not sign out right now. Please try again.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const statusLabel =
    !firebaseEnabled
      ? 'Local-Only Mode (Offline)'
      : syncStatus === 'synced'
        ? 'Cloud Sync Active'
        : syncStatus === 'syncing'
          ? 'Syncing…'
          : syncStatus === 'connecting'
            ? 'Connecting…'
            : syncStatus === 'conflict'
              ? 'Sync Conflict Needs Resolution'
              : syncStatus === 'error'
                ? 'Sync Needs Attention'
                : 'Saved on This Device';

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Save & Cloud Sync"
      subtitle="Your checklist, campaign bookmark, notes, and preferences save automatically on this device. Sign in to sync across devices."
    >
      <div className="space-y-4">
        <div className="deck-inset flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold">
            <Cloud className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden="true" />
            Status: {statusLabel}
          </span>
          {user && syncStatus === 'synced' && (
            <span className="font-mono text-[var(--accent-teal-strong)]">Synced</span>
          )}
        </div>

        {(error || syncError) && (
          <div role="alert" className="deck-callout-attack flex items-start gap-2 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-attack-strong)]" aria-hidden="true" />
            <span>{error || syncError}</span>
          </div>
        )}
        {notice && (
          <div role="status" className="deck-callout-defense flex items-start gap-2 p-3 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-defense-strong)]" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {!firebaseEnabled ? (
          <p className="deck-callout-amber p-3 text-sm">
            Cloud Sync is unavailable in this offline archive edition, so your checklist saves cleanly on this device. Use Backup &amp; Restore to transfer progress between devices.
          </p>
        ) : user ? (
          <div className="deck-inset space-y-3 p-4">
            <p className="text-sm">
              Signed in as <strong className="font-mono">{user.email ?? user.displayName ?? 'Authenticated Player'}</strong>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void retrySync()}
                className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Sync Now
              </button>
              <button
                ref={signOutRef}
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="deck-btn-danger deck-touch inline-flex items-center gap-2 px-4 text-xs"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogle()}
              className="deck-btn-primary deck-touch w-full px-4 text-sm"
            >
              {busy ? 'Connecting…' : 'Continue with Google'}
            </button>

            <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span>or use email</span>
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            <div role="tablist" aria-label="Email account options" className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['signin', 'Sign In'],
                  ['signup', 'Create Account'],
                  ['reset', 'Reset Password'],
                ] as const
              ).map(([key, label]) => {
                const selected = tab === key;
                return (
                  <button
                    key={key}
                    id={`auth-tab-${key}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={selected ? 'auth-panel' : undefined}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectAuthTab(key)}
                    onKeyDown={(e) => handleTabListKeyDown(e, AUTH_TABS, tab, selectAuthTab, 'auth')}
                    className={`deck-touch px-2 py-1.5 text-xs font-semibold ${
                      selected ? 'deck-btn-active' : 'deck-btn-ghost'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <form id="auth-panel" role="tabpanel" aria-labelledby={`auth-tab-${tab}`} onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
              <label className="block space-y-1 text-xs font-semibold">
                <span>Email Address</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="deck-control w-full px-3 text-sm font-normal"
                />
              </label>

              {tab !== 'reset' && (
                <label className="block space-y-1 text-xs font-semibold">
                  <span>Password</span>
                  <input
                    type="password"
                    required
                    minLength={tab === 'signup' ? 10 : 1}
                    autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="deck-control w-full px-3 text-sm font-normal"
                  />
                </label>
              )}

              {tab === 'signup' && (
                <label className="block space-y-1 text-xs font-semibold">
                  <span>Confirm Password (min. 10 characters)</span>
                  <input
                    type="password"
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="deck-control w-full px-3 text-sm font-normal"
                  />
                </label>
              )}

              <button type="submit" disabled={busy} className="deck-btn-primary deck-touch w-full px-4 text-sm">
                {busy
                  ? 'Working…'
                  : tab === 'signin'
                    ? 'Sign In'
                    : tab === 'signup'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </button>
            </form>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
