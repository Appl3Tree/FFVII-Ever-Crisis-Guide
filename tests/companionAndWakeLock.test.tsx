// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreCutoffGateBox } from '../src/components/ui/PreCutoffGateBox';
import type { NavigationRequest } from '../src/components/ui/tabListNav';
import { CommandHubView } from '../src/components/views/CommandHubView';
import { EndgameTrialsView } from '../src/components/views/EndgameTrialsView';
import {
  PLATINUM_MODE_TRACKABLE_IDS,
  STORY_MODE_TRACKABLE_IDS,
  getPlaystyleProgressSummary,
  getProgressSummary,
} from '../src/data/progressIds';
import { CompanionModeProvider, useCompanionMode } from '../src/hooks/useCompanionMode';
import { GuideProgressProvider, useGuideProgress } from '../src/hooks/useGuideProgress';
import { useWakeLock, type UseWakeLockResult } from '../src/hooks/useWakeLock';
import {
  COMPANION_STORAGE_KEY,
  readCompanionState,
  writeCompanionState,
} from '../src/lib/companionStorage';
import {
  AUTH_HINT_KEY,
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
  toCloudPreferences,
} from '../src/lib/storage';
import type { GuidePersistedState, PreCutoffGate } from '../src/types/guide';

type AuthCb = (user: { uid: string; email: string } | null) => void | Promise<void>;

const cloudDocs = new Map<string, GuidePersistedState>();
let authListener: AuthCb | null = null;

vi.mock('../src/lib/firebase', () => ({
  firebaseEnabled: true,
  getGuideDocRef: (_svc: unknown, uid: string) => ({ uid }),
  getFirebaseServices: vi.fn(async () => ({
    auth: {},
    db: {},
    googleProvider: {},
    onAuthStateChanged: (_auth: unknown, cb: AuthCb) => {
      authListener = cb;
      return () => {
        if (authListener === cb) authListener = null;
      };
    },
    signInWithEmailAndPassword: vi.fn(),
    createUserWithEmailAndPassword: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
    signInWithPopup: vi.fn(),
    signOut: vi.fn(async () => {}),
    doc: (_db: unknown, _u: string, uid: string) => ({ uid }),
    getDoc: async (ref: { uid: string }) => {
      const data = cloudDocs.get(ref.uid);
      return {
        exists: () => Boolean(data),
        data: () => data,
      };
    },
    setDoc: vi.fn(),
    runTransaction: vi.fn(async (_db: unknown, fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        get: async (ref: { uid: string }) => {
          const data = cloudDocs.get(ref.uid);
          return {
            exists: () => Boolean(data),
            data: () => data,
          };
        },
        set: (ref: { uid: string }, payload: unknown) => {
          cloudDocs.set(ref.uid, parsePersistedState(payload));
        },
      }),
    ),
    serverTimestamp: () => 'SERVER_TIME',
  })),
}));

Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true);

function CloudAndCompanionProbe({
  onSnapshot,
}: {
  onSnapshot: (snap: {
    state: GuidePersistedState;
    playstyle: string;
    focusMode: boolean;
    hasConflict: boolean;
    toggleChecked: (id: string) => void;
    resolveConflict: (choice: 'local' | 'cloud' | 'merge') => Promise<void>;
  }) => void;
}) {
  const { state, conflict, ensureAuthReady, toggleChecked, resolveConflict } = useGuideProgress();
  const { playstyle, focusMode } = useCompanionMode();

  useEffect(() => {
    void ensureAuthReady();
  }, [ensureAuthReady]);

  useEffect(() => {
    onSnapshot({
      state,
      playstyle,
      focusMode,
      hasConflict: Boolean(conflict),
      toggleChecked,
      resolveConflict,
    });
  }, [state, conflict, playstyle, focusMode, toggleChecked, resolveConflict, onSnapshot]);

  return null;
}

describe('Phase 5 companion local isolation, playstyle summaries, wake lock & pre-cutoff gates', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    localStorage.clear();
    cloudDocs.clear();
    authListener = null;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('stores playstyle & focusMode strictly under ff-guides:companion:ff7-ever-crisis and NEVER overwrites them during cloud sign-in, cloud adoption, or conflict resolution', async () => {
    expect(COMPANION_STORAGE_KEY).toBe('ff-guides:companion:ff7-ever-crisis');

    writeCompanionState({
      playstyle: 'story',
      focusMode: true,
      currentLabel: 'Final Fantasy VII Ch. 1',
      nextCutoff: 'FFVII Ch. 1 (2 archival left)',
      updatedAt: 1700000000000,
    });
    expect(readCompanionState().playstyle).toBe('story');
    expect(readCompanionState().focusMode).toBe(true);

    // Seed guest progress so signing into a diverging cloud doc triggers a real conflict adoption/merge
    const remoteState = parsePersistedState({
      checked: { 'story-ff7-01': true, 'ach-01': true },
      preferences: {
        theme: 'light',
        activeSaga: 'cc',
        spoilerSafe: false,
      },
    });
    cloudDocs.set('cloud-user-1', remoteState);

    const cloudPrefs = toCloudPreferences(createDefaultState().preferences);
    expect(cloudPrefs).not.toHaveProperty('playstyle');
    expect(cloudPrefs).not.toHaveProperty('focusMode');
    expect(hashPersistedState(createDefaultState())).toBe(
      hashPersistedState(parsePersistedState({ preferences: cloudPrefs })),
    );

    let latest!: {
      state: GuidePersistedState;
      playstyle: string;
      focusMode: boolean;
      hasConflict: boolean;
      toggleChecked: (id: string) => void;
      resolveConflict: (choice: 'local' | 'cloud' | 'merge') => Promise<void>;
    };

    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <CompanionModeProvider>
            <CloudAndCompanionProbe
              onSnapshot={(s) => {
                latest = s;
              }}
            />
          </CompanionModeProvider>
        </GuideProgressProvider>,
      );
    });

    // Make a guest local edit so initial sign-in enters conflict resolution
    await act(async () => {
      latest.toggleChecked('sum-01');
    });

    await act(async () => {
      await authListener?.({ uid: 'cloud-user-1', email: 'player@example.com' });
    });

    expect(latest.hasConflict).toBe(true);
    expect(latest.playstyle).toBe('story');
    expect(latest.focusMode).toBe(true);

    // Adopt cloud state explicitly — companion playstyle & focusMode must NOT be wiped!
    await act(async () => {
      await latest.resolveConflict('cloud');
    });

    expect(latest.state.checked).toEqual({ 'story-ff7-01': true, 'ach-01': true });
    expect(latest.state.preferences.activeSaga).toBe('cc');
    expect(latest.playstyle).toBe('story');
    expect(latest.focusMode).toBe(true);
    expect(readCompanionState().playstyle).toBe('story');
    expect(readCompanionState().focusMode).toBe(true);

    // Cross-tab storage sync updates companion state cleanly
    const updatedRaw = JSON.stringify({
      playstyle: 'platinum',
      focusMode: false,
      currentLabel: 'Crisis Core Ch. 1',
      nextCutoff: 'All pre-cutoff gates clear',
      updatedAt: 1700000005000,
    });
    localStorage.setItem(COMPANION_STORAGE_KEY, updatedRaw);
    await act(async () => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: COMPANION_STORAGE_KEY,
          newValue: updatedRaw,
          storageArea: localStorage,
        }),
      );
    });
    expect(latest.playstyle).toBe('platinum');
    expect(latest.focusMode).toBe(false);

    // Account switch into a clean cloud save still preserves companion playstyle
    cloudDocs.set(
      'cloud-user-2',
      parsePersistedState({
        checked: { 'twr-mf-100': true },
        preferences: { activeSaga: 'fs1' },
      }),
    );
    await act(async () => {
      await authListener?.({ uid: 'cloud-user-2', email: 'second@example.com' });
    });
    expect(latest.state.checked).toEqual({ 'twr-mf-100': true });
    expect(latest.playstyle).toBe('platinum');
    expect(readCompanionState().playstyle).toBe('platinum');
  });

  it('recalculates completion counts & percentages accurately across story (47), platinum (127), and 100% (223) modes', () => {
    expect(STORY_MODE_TRACKABLE_IDS).toHaveLength(47);
    expect(PLATINUM_MODE_TRACKABLE_IDS).toHaveLength(127);

    const sampleChecked: Record<string, true> = {
      'story-ff7-01': true,
      'story-ac-01': true,
      'cq-01': true,
      'twr-mf-50': true,
      'ach-01': true,
      'cd-01': true,
    };

    const baseSummary = getProgressSummary(sampleChecked);
    const story = getPlaystyleProgressSummary(sampleChecked, 'story', baseSummary);
    expect(story.done).toBe(3);
    expect(story.total).toBe(47);
    expect(story.percent).toBe(Math.round((3 / 47) * 100));

    const platinum = getPlaystyleProgressSummary(sampleChecked, 'platinum', baseSummary);
    expect(platinum.done).toBe(3);
    expect(platinum.total).toBe(127);
    expect(platinum.percent).toBe(Math.round((3 / 127) * 100));

    const full = getPlaystyleProgressSummary(sampleChecked, '100%', baseSummary);
    expect(full.done).toBe(6);
    expect(full.total).toBe(223);
    expect(full.percent).toBe(Math.round((6 / 223) * 100));
  });

  it('acquires, auto-reacquires on visibilitychange after OS release, releases on unmount, and falls back when unsupported', async () => {
    let releasedCount = 0;
    let requestCount = 0;
    const sentinels: Array<{ triggerOsRelease: () => void }> = [];

    const makeSentinel = () => {
      let isReleased = false;
      const listeners = new Set<() => void>();
      const triggerOsRelease = () => {
        if (isReleased) return;
        isReleased = true;
        for (const cb of listeners) cb();
      };
      sentinels.push({ triggerOsRelease });
      return {
        get released() {
          return isReleased;
        },
        addEventListener: (_t: 'release', cb: () => void) => listeners.add(cb),
        removeEventListener: (_t: 'release', cb: () => void) => listeners.delete(cb),
        release: async () => {
          if (isReleased) return;
          isReleased = true;
          releasedCount += 1;
          for (const cb of listeners) cb();
        },
      };
    };

    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: vi.fn(async () => {
          requestCount += 1;
          return makeSentinel();
        }),
      },
    });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });

    let hookState!: UseWakeLockResult;
    function WakeProbe() {
      hookState = useWakeLock();
      return null;
    }

    await act(async () => {
      root.render(<WakeProbe />);
    });
    expect(hookState.supported).toBe(true);
    expect(hookState.active).toBe(false);

    await act(async () => {
      await hookState.toggleWakeLock();
    });
    expect(requestCount).toBe(1);
    expect(hookState.active).toBe(true);

    // Tab hides and OS releases the first sentinel -> status becomes paused
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    });
    await act(async () => {
      sentinels[0]!.triggerOsRelease();
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(hookState.active).toBe(false);
    expect(hookState.status).toBe('paused');

    // Tab returns to visible -> automatically re-acquires a fresh sentinel!
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await Promise.resolve();
    });
    expect(requestCount).toBe(2);
    expect(hookState.active).toBe(true);

    // Unmount cleanly releases the active sentinel
    await act(async () => {
      root.unmount();
    });
    expect(releasedCount).toBe(1);

    // Graceful unsupported fallback when navigator.wakeLock is absent
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: undefined,
    });
    root = createRoot(container);
    await act(async () => {
      root.render(<WakeProbe />);
    });
    expect(hookState.supported).toBe(false);
    expect(hookState.status).toBe('unsupported');
  });

  it('opens and focuses the archived offline setup when navigation targets NeverCrisis', async () => {
    const renderHub = (pendingNav: NavigationRequest | null) => {
      root.render(
        <GuideProgressProvider>
          <CompanionModeProvider>
            <CommandHubView onNavigate={() => {}} pendingNav={pendingNav} onConsumeNav={() => {}} />
          </CompanionModeProvider>
        </GuideProgressProvider>,
      );
    };
    await act(async () => renderHub(null));
    const notice = container.querySelector<HTMLElement>('#nevercrisis-server')!;
    const setup = notice.querySelector('details')!;
    expect(setup.open).toBe(false);
    notice.scrollIntoView = vi.fn();

    await act(async () => renderHub({ view: 'hub', anchorId: notice.id, nonce: 1 }));
    await vi.waitFor(() => expect(document.activeElement).toBe(notice));
    expect(setup.open).toBe(true);
  });
  it('clears the Pact-Key gate without recording any Crisis Dungeon clears in cloud progress', async () => {
    const uid = 'pact-archive-player';
    cloudDocs.set(uid, createDefaultState());
    localStorage.setItem(AUTH_HINT_KEY, '1');

    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <CompanionModeProvider>
            <EndgameTrialsView pendingNav={null} onConsumeNav={() => {}} />
          </CompanionModeProvider>
        </GuideProgressProvider>,
      );
    });
    await act(async () => {
      await authListener!({ uid, email: 'player@example.com' });
    });

    const gate = container.querySelector('[data-gate-id="gate-endgame-pact-keys"]')!;
    const remaining = gate.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    for (const item of remaining) {
      await act(async () => item.click());
    }
    expect(gate.textContent).toContain('Safe to Advance · 0 Remaining');

    await act(async () => {
      window.dispatchEvent(new Event('pagehide'));
    });
    const saved = cloudDocs.get(uid)!;
    expect(saved.checked).toEqual({ 'twr-mf-10': true });
    expect(saved.preferences.reviewedWatchpoints).toEqual(['wp-dungeon-keys']);

    await act(async () => {
      container.querySelector<HTMLButtonElement>('#endgame-tab-dungeons')!.click();
    });
    const reference = container.querySelector('[aria-labelledby="pact-requirements-heading"]')!;
    expect(reference.textContent).toContain('Ifrit (Hellfire): Requires Hard S+');
    expect(reference.textContent).toContain('Shiva (Whiteout: Normal S+ · Diamond Dust: Hard S+)');
    expect(reference.textContent).toContain('Ramuh (Thunderlance: Normal S+ · Judgment Bolt: Hard S+)');
    expect(reference.textContent).toContain('Leviathan (Briny Bellow: Normal S+ · Tidal Wave: Hard S+)');
    expect(container.querySelector<HTMLInputElement>('#cd-01-check')!.checked).toBe(false);
  });

  it('computes PreCutoffGateBox remaining archival items dynamically, redacts spoiler aria-labels, and flips to Safe to Advance at 0 remaining', async () => {
    const sampleGate: PreCutoffGate = {
      gateId: 'gate-test-pact',
      title: 'Archival Pact-Key Efficiency Gate',
      cutoffSummary: 'Verify prerequisites:',
      safeSummary: 'Safe to Advance (Archive Checklist Clear)',
      recoveryStatus: 'weekly-recoverable',
      requiredItems: [
        {
          id: 'story-fs1-01',
          kind: 'trackable',
          label: 'First Soldier Ch. 1 Cleared',
          detail: 'Unlocks Sealed Tower of Cetra.',
        },
        {
          id: 'wp-dungeon-keys',
          kind: 'watchpoint',
          label: 'Review Sephiroth (Original) Weekly Key Rule',
          detail: 'Keys replenish +3 weekly.',
        },
      ],
    };

    const onTrackable = vi.fn();
    const onWatchpoint = vi.fn();

    await act(async () => {
      root.render(
        <PreCutoffGateBox
          gate={sampleGate}
          checked={{ 'story-fs1-01': true }}
          reviewedWatchpoints={[]}
          spoilerSafe={true}
          onToggleTrackable={onTrackable}
          onToggleWatchpoint={onWatchpoint}
        />,
      );
    });

    const section = container.querySelector('[data-gate-id="gate-test-pact"]')!;
    expect(section.getAttribute('data-gate-safe')).toBe('false');
    expect(section.textContent).toContain('1 Archival Check Remaining');
    expect(section.textContent).not.toContain('First Soldier Ch. 1 Cleared');

    const checkbox = section.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(checkbox.getAttribute('aria-label')).not.toContain('Sephiroth (Original)');
    expect(checkbox.getAttribute('aria-label')).toContain('2nd Anniversary Secret Character');

    await act(async () => {
      checkbox.click();
    });
    expect(onWatchpoint).toHaveBeenCalledWith('wp-dungeon-keys');

    await act(async () => {
      root.render(
        <PreCutoffGateBox
          gate={sampleGate}
          checked={{ 'story-fs1-01': true }}
          reviewedWatchpoints={['wp-dungeon-keys']}
          spoilerSafe={true}
          onToggleTrackable={onTrackable}
          onToggleWatchpoint={onWatchpoint}
        />,
      );
    });

    expect(section.getAttribute('data-gate-safe')).toBe('true');
    expect(section.textContent).toContain('Safe to Advance · 0 Remaining');
  });
});
