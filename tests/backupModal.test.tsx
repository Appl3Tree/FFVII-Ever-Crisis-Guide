// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BackupModal } from '../src/components/ui/BackupModal';
import { GuideProgressProvider, useGuideProgress } from '../src/hooks/useGuideProgress';
import { parsePersistedState, serializeBackupJson } from '../src/lib/storage';
import type { GuidePersistedState } from '../src/types/guide';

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
    runTransaction: vi.fn(),
    serverTimestamp: () => 'SERVER_TIME',
  })),
}));

Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true);

function Harness({
  showModal,
  onClose,
  onState,
}: {
  showModal: boolean;
  onClose: () => void;
  onState: (s: GuidePersistedState) => void;
}) {
  const { state, ensureAuthReady } = useGuideProgress();
  useEffect(() => {
    void ensureAuthReady();
  }, [ensureAuthReady]);
  useEffect(() => {
    onState(state);
  }, [state, onState]);
  return showModal ? <BackupModal open onClose={onClose} /> : null;
}

describe('BackupModal real component session pinning across account switches and unmount', () => {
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

  it('rejects a delayed file.text() started under Account A after switching to Account B, and cancels pending reads on unmount', async () => {
    cloudDocs.set('user-a', parsePersistedState({ checked: { 'story-ff7-02': true } }));
    cloudDocs.set('user-b', parsePersistedState({ checked: { 'sum-10': true } }));

    let latestState: GuidePersistedState | null = null;
    const onClose = vi.fn();

    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <Harness showModal={true} onClose={onClose} onState={(s) => { latestState = s; }} />
        </GuideProgressProvider>,
      );
    });

    // Sign in as Account A
    expect(authListener).not.toBeNull();
    await act(async () => {
      await authListener?.({ uid: 'user-a', email: 'a@example.com' });
    });
    expect(latestState!.checked).toEqual({ 'story-ff7-02': true });

    // Trigger a delayed file.text() backup import while signed into Account A
    let resolveFileA!: (text: string) => void;
    const delayedFileA = {
      size: 256,
      text: () => new Promise<string>((resolve) => { resolveFileA = resolve; }),
    } as unknown as File;

    const inputA = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(inputA).not.toBeNull();
    Object.defineProperty(inputA, 'files', { value: [delayedFileA], configurable: true });

    await act(async () => {
      inputA.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Switch to Account B while BackupModal stays open!
    await act(async () => {
      await authListener?.({ uid: 'user-b', email: 'b@example.com' });
    });
    expect(latestState!.checked).toEqual({ 'sum-10': true });

    // Now resolve Account A's slow file read — MUST NOT overwrite Account B's save!
    const backupFromA = serializeBackupJson(parsePersistedState({ checked: { 'story-ff7-01': true } }));
    await act(async () => {
      resolveFileA(backupFromA);
      await Promise.resolve();
    });

    expect(latestState!.checked).toEqual({ 'sum-10': true });
    expect(container.querySelector('[role="alert"]')?.textContent).toMatch(/sign-in changed/i);

    // Reopen fresh modal under Account B, start delayed read, then UNMOUNT modal (App.tsx behavior)
    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <Harness showModal={false} onClose={onClose} onState={(s) => { latestState = s; }} />
        </GuideProgressProvider>,
      );
    });
    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <Harness showModal={true} onClose={onClose} onState={(s) => { latestState = s; }} />
        </GuideProgressProvider>,
      );
    });

    let resolveFileUnmount!: (text: string) => void;
    const delayedFileUnmount = {
      size: 256,
      text: () => new Promise<string>((resolve) => { resolveFileUnmount = resolve; }),
    } as unknown as File;

    const inputB = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(inputB, 'files', { value: [delayedFileUnmount], configurable: true });
    await act(async () => {
      inputB.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Unmount BackupModal before file.text() resolves
    await act(async () => {
      root.render(
        <GuideProgressProvider>
          <Harness showModal={false} onClose={onClose} onState={(s) => { latestState = s; }} />
        </GuideProgressProvider>,
      );
    });

    const overwritingBackup = serializeBackupJson(parsePersistedState({ checked: { 'story-ff7-03': true } }));
    await act(async () => {
      resolveFileUnmount(overwritingBackup);
      await Promise.resolve();
    });

    // Account B's save MUST remain intact after unmounted read settles!
    expect(latestState!.checked).toEqual({ 'sum-10': true });
  });
});
