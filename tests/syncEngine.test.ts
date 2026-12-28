import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
} from '../src/lib/storage';
import { createBackupModalSessionController } from '../src/lib/backupModalSession';
import {
  GuideSyncEngine,
  type CloudSyncAdapter,
  type ConditionalWriteResult,
  type SyncMeta,
} from '../src/lib/syncEngine';
import type { GuidePersistedState, SyncConflictInfo, SyncStatus } from '../src/types/guide';

const JARGON_PATTERN =
  /firestore|firebase|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b|concurrent update|quota/i;

function createHarness(initialCloud: Record<string, GuidePersistedState | null> = {}) {
  const cloudStore = new Map<string, GuidePersistedState | null>(Object.entries(initialCloud));
  const localStore = new Map<string, GuidePersistedState>();
  let failNextRead = false;
  let readCalls = 0;
  let writeCalls = 0;

  let currentState = createDefaultState();
  let currentStatus: SyncStatus = 'local-only';
  let currentError: string | null = null;
  let currentConflict: SyncConflictInfo | null = null;

  const adapter: CloudSyncAdapter = {
    readCloud: async (uid: string) => {
      readCalls += 1;
      if (failNextRead) {
        failNextRead = false;
        throw new Error('Simulated offline read failure');
      }
      const doc = cloudStore.get(uid) ?? null;
      return doc ? parsePersistedState(structuredClone(doc)) : null;
    },
    writeCloudConditional: async (
      uid: string,
      nextState: GuidePersistedState,
      expectedRemoteHash: string | null,
    ): Promise<ConditionalWriteResult> => {
      writeCalls += 1;
      const remote = cloudStore.get(uid) ?? null;
      const remoteHash = remote ? hashPersistedState(remote) : null;
      const nextHash = hashPersistedState(nextState);

      if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
      if (remoteHash !== expectedRemoteHash) {
        return {
          status: 'conflict',
          remoteState: remote
            ? parsePersistedState(structuredClone(remote))
            : createDefaultState(),
          remoteHash,
        };
      }
      cloudStore.set(uid, parsePersistedState(structuredClone(nextState)));
      return { status: 'saved', hash: nextHash };
    },
    readLocal: (uid: string | null) => {
      const val = localStore.get(uid ?? '__guest__');
      return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
    },
    hasLocalRecord: (uid: string | null) => localStore.has(uid ?? '__guest__'),
    writeLocal: (uid: string | null, state: GuidePersistedState) => {
      localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
      return true;
    },
  };

  const engine = new GuideSyncEngine(currentState, adapter, {
    onStateChange: (s) => {
      currentState = s;
    },
    onStatusChange: (st) => {
      currentStatus = st;
    },
    onErrorChange: (e) => {
      currentError = e;
    },
    onConflictChange: (c) => {
      currentConflict = c;
    },
  });

  return {
    engine,
    cloudStore,
    localStore,
    setFailNextRead: (v: boolean) => {
      failNextRead = v;
    },
    getReadCalls: () => readCalls,
    getWriteCalls: () => writeCalls,
    getState: () => currentState,
    getStatus: () => currentStatus,
    getError: () => currentError,
    getConflict: () => currentConflict,
  };
}

describe('FFVII Ever Crisis GuideSyncEngine conflict safety, generation guards, cross-tab alignment, and offline 3-way merge', () => {
  it('does not recreate a deleted cloud document without an explicit local edit', async () => {
    const initial = parsePersistedState({ checked: { 'story-ff7-01': true } });
    const h = createHarness({ 'u-1': initial });
    await h.engine.handleAuthChange('u-1');
    h.cloudStore.delete('u-1');
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true, 'sum-01': true } }),
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.has('u-1')).toBe(false);

    await h.engine.resolveConflict('cloud');
    expect(h.getState().checked).toEqual({});
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.has('u-1')).toBe(false);

    h.engine.setLocalState(parsePersistedState({ checked: { 'sum-01': true } }));
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.get('u-1')?.checked).toEqual({ 'sum-01': true });
  });

  it('guards backup imports and progress resets against stale auth generations and unresolved cloud loads', async () => {
    const h = createHarness();
    const pending = h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(false);
    await pending;
    const originalGen = h.engine.getAuthGeneration();
    expect(h.engine.canImportBackup(originalGen)).toBe(true);

    await h.engine.handleAuthChange('u-2');
    await h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(originalGen)).toBe(false);
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(true);
  });

  it('never overwrites an existing cloud save when initial read fails and user retries sync', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'twr-mf-100': true, 'ach-82': true },
      notes: { 'endgame-notes': 'Cleared Sealed Tower B100' },
    });
    const h = createHarness({ 'u-1': cloudSave });
    h.setFailNextRead(true);

    h.engine.setLocalState(parsePersistedState({ checked: { 'story-ff7-01': true } }), true);
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('error');
    expect(h.getWriteCalls()).toBe(0);
    expect(h.localStore.has('u-1')).toBe(false);

    await h.engine.retrySync();
    expect(h.getReadCalls()).toBe(2);
    expect(h.getWriteCalls()).toBe(0);
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.get('u-1')?.checked['twr-mf-100']).toBe(true);
  });

  it('opens 3-way conflict across checked, notes, watchpoints, platform, activeSaga, and routeBookmark on concurrent update', async () => {
    const h = createHarness({
      'u-1': parsePersistedState({
        checked: { 'story-ff7-01': true, 'sum-01': true },
        notes: { 'campaign-notes': 'Base FFVII campaign notes' },
        preferences: {
          platform: 'steam',
          activeSaga: 'ff7',
          routeBookmark: 'ff7:story-ff7-05',
          reviewedWatchpoints: ['wp-eos-archive'],
        },
      }),
    });
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('synced');

    // Another device unchecks sum-01, checks twr-mf-100, switches platform/saga/bookmark, adds wp-chocobo-75
    h.cloudStore.set(
      'u-1',
      parsePersistedState({
        checked: { 'story-ff7-01': true, 'twr-mf-100': true },
        notes: { 'campaign-notes': 'Base FFVII campaign notes' },
        preferences: {
          platform: 'ios',
          activeSaga: 'fs2',
          routeBookmark: 'fs2:story-fs2-06',
          reviewedWatchpoints: ['wp-eos-archive', 'wp-chocobo-75'],
        },
      }),
    );

    // Local device checks cd-21, edits campaign-notes, un-reviews wp-eos-archive
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'story-ff7-01': true, 'sum-01': true, 'cd-21': true },
        notes: { 'campaign-notes': 'Cleared all 42 permanent chapters' },
        preferences: {
          platform: 'steam',
          activeSaga: 'ff7',
          routeBookmark: 'ff7:story-ff7-05',
          reviewedWatchpoints: [],
        },
      }),
      true,
    );
    await h.engine.drainCloudWrites();

    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('concurrent-write');
    expect(h.getConflict()?.addedLocalIds).toEqual(['cd-21', 'sum-01']);
    expect(h.getConflict()?.addedCloudIds).toEqual(['twr-mf-100']);
    expect(h.getConflict()?.differingWatchpointIds).toEqual([
      'wp-chocobo-75',
      'wp-eos-archive',
    ]);

    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('synced');
    expect(h.cloudStore.get('u-1')?.checked).toEqual({
      'story-ff7-01': true,
      'twr-mf-100': true,
      'cd-21': true,
    });
    expect(h.cloudStore.get('u-1')?.notes['campaign-notes']).toBe(
      'Cleared all 42 permanent chapters',
    );
    expect(h.cloudStore.get('u-1')?.preferences).toMatchObject({
      platform: 'ios',
      activeSaga: 'fs2',
      routeBookmark: 'fs2:story-fs2-06',
      reviewedWatchpoints: ['wp-chocobo-75'],
    });
  });

  it('auto-reconciles concurrent preference-only changes without raising a conflict modal', async () => {
    const h = createHarness({
      'u-pref': parsePersistedState({
        checked: { 'story-ff7-01': true },
        preferences: { theme: 'dark', activeSaga: 'ff7' },
      }),
    });
    await h.engine.handleAuthChange('u-pref');

    h.cloudStore.set(
      'u-pref',
      parsePersistedState({
        checked: { 'story-ff7-01': true },
        preferences: { theme: 'light', activeSaga: 'ff7' },
      }),
    );
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'story-ff7-01': true },
        preferences: { theme: 'dark', activeSaga: 'bc' },
      }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getWriteCalls()).toBe(2);
    expect(h.getConflict()).toBeNull();
    expect(h.getStatus()).toBe('synced');
    expect(h.cloudStore.get('u-pref')?.preferences.activeSaga).toBe('bc');
    expect(h.cloudStore.get('u-pref')?.preferences.theme).toBe('light');
    expect(h.getState().preferences.theme).toBe('light');
  });

  it('raises a conflict instead of silently adopting cloud when progress is reset offline before cloud loads', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true },
      notes: { 'hub-notes': 'Saved earlier' },
    });
    const h = createHarness({ 'u-reset': cloudSave });
    h.localStore.set('u-reset', parsePersistedState(structuredClone(cloudSave)));
    h.setFailNextRead(true);

    await h.engine.handleAuthChange('u-reset');
    expect(h.getStatus()).toBe('error');

    h.engine.setLocalState(createDefaultState(), true);
    await h.engine.retrySync();
    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('initial-load');
    expect(h.getConflict()?.localState.checked).toEqual({});
    expect(h.getConflict()?.cloudState.checked).toEqual({
      'story-ff7-01': true,
      'sum-01': true,
    });

    await h.engine.resolveConflict('local');
    expect(h.getStatus()).toBe('synced');
    expect(h.cloudStore.get('u-reset')?.checked).toEqual({});
  });

  it('surfaces writeLocal failure in plain English and preserves late flushed edits during conflict merge', async () => {
    const initial = parsePersistedState({ checked: { 'story-ff7-01': true } });
    const h = createHarness({ 'u-flush': initial });
    await h.engine.handleAuthChange('u-flush');

    h.cloudStore.set(
      'u-flush',
      parsePersistedState({ checked: { 'story-ff7-01': true, 'sum-01': true } }),
    );
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true, 'cd-21': true } }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');

    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'story-ff7-01': true, 'cd-21': true },
        notes: { 'expedition-notes': 'Late flushed note before merge' },
      }),
      true,
    );
    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('synced');
    expect(h.cloudStore.get('u-flush')?.notes['expedition-notes']).toBe(
      'Late flushed note before merge',
    );
    expect(h.cloudStore.get('u-flush')?.checked).toEqual({
      'story-ff7-01': true,
      'sum-01': true,
      'cd-21': true,
    });

    let errMsg: string | null = null;
    const fullEngine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async () => parsePersistedState({ checked: { 'hw-14': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => false,
      },
      {
        onStateChange: () => {},
        onStatusChange: () => {},
        onErrorChange: (e) => {
          errMsg = e;
        },
        onConflictChange: () => {},
      },
    );

    await fullEngine.handleAuthChange('u-full');
    expect(errMsg).toBe(
      'Browser storage is full or unavailable — download a backup to keep your progress safe.',
    );
    expect(errMsg).not.toMatch(JARGON_PATTERN);
    expect(
      fullEngine.setLocalState(parsePersistedState({ checked: { 'twr-mf-100': true } }), true),
    ).toBe(false);
  });

  it('aligns cross-tab SyncMeta so sibling tabs avoid false conflicts and suppressed undo writes', async () => {
    const initial = parsePersistedState({ checked: { 'story-ff7-01': true } });
    const h = createHarness({ 'u-tabs': initial });
    await h.engine.handleAuthChange('u-tabs');

    const s2 = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true },
    });
    const h2 = hashPersistedState(s2);
    h.cloudStore.set('u-tabs', s2);
    h.engine.applyExternalStorageState(s2);
    h.engine.applyExternalSyncMeta('u-tabs', { lastSyncedCloudHash: h2, lastSyncedBase: s2 });

    h.engine.setLocalState(initial, true);
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('synced');
    expect(h.getConflict()).toBeNull();
    expect(h.cloudStore.get('u-tabs')?.checked).toEqual({ 'story-ff7-01': true });
  });

  it('never persists SyncMeta before conflict resolution, keeps guest edits in :guest, and avoids auth-switch deadlocks', async () => {
    let clearedGuest = false;
    let syncMetaWrites = 0;
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-mig', parsePersistedState({ checked: { 'twr-mf-100': true } })],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    let status: SyncStatus = 'local-only';

    const engine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (uid) => {
          const doc = cloudStore.get(uid) ?? null;
          return doc ? parsePersistedState(structuredClone(doc)) : null;
        },
        writeCloudConditional: async (uid, next) => {
          cloudStore.set(uid, parsePersistedState(structuredClone(next)));
          return { status: 'saved', hash: hashPersistedState(next) };
        },
        readLocal: (uid) => {
          const val = localStore.get(uid ?? '__guest__');
          return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
        },
        hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
        writeLocal: (uid, state) => {
          localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
          return true;
        },
        clearLocal: (uid) => {
          if (uid === null) clearedGuest = true;
          localStore.delete(uid ?? '__guest__');
        },
        writeSyncMeta: () => {
          syncMetaWrites += 1;
        },
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          status = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );

    engine.setLocalState(parsePersistedState({ checked: { 'story-ff7-01': true } }), true);
    await engine.handleAuthChange('u-mig');
    expect(status).toBe('conflict');
    expect(clearedGuest).toBe(false);
    expect(engine.getPersistUid()).toBeNull();
    expect(syncMetaWrites).toBe(0);

    await engine.resolveConflict('merge');
    expect(status).toBe('synced');
    expect(clearedGuest).toBe(true);
    expect(syncMetaWrites).toBeGreaterThan(0);
    expect(localStore.has('__guest__')).toBe(false);

    await engine.handleAuthChange(null);
    expect(status).toBe('local-only');
    expect(engine.getActiveUid()).toBeNull();

    // Rapid auth switch during pending read + dispose
    let resolvePending: ((v: GuidePersistedState | null) => void) | null = null;
    const pendingPromise = new Promise<GuidePersistedState | null>((resolve) => {
      resolvePending = resolve;
    });
    let st2: SyncStatus = 'local-only';
    const e2 = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (u) =>
          u === 'a'
            ? pendingPromise
            : parsePersistedState({ checked: { 'ach-82': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => true,
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          st2 = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );
    const p1 = e2.handleAuthChange('a');
    e2.dispose();
    const p2 = e2.handleAuthChange('b');
    resolvePending!(null);
    await Promise.all([p1, p2]);
    expect(st2).toBe('synced');
  });

  it('formats all cloud sync errors in plain English with zero backend jargon or UID leaks', async () => {
    const cases: readonly [string | undefined, string][] = [
      [
        'permission-denied',
        'Could not sync your save right now. Try signing in again or downloading a backup.',
      ],
      ['unauthenticated', 'Your session expired. Sign in again to resume cloud sync.'],
      [
        'unavailable',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'deadline-exceeded',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'resource-exhausted',
        'Cloud sync is temporarily busy. Your progress is still saved on this device.',
      ],
      ['aborted', 'Your save was updated on another device. Click Try again to sync.'],
      ['failed-precondition', 'Your save was updated on another device. Click Try again to sync.'],
      [
        'internal-firestore-quota-uid',
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
      [
        undefined,
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
    ];

    for (const [code, expected] of cases) {
      let msg: string | null = null;
      let status: SyncStatus = 'local-only';
      const errEngine = new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const err = new Error(
              `Firestore quota exceeded on /users/${uid}/guides/ff7-ever-crisis`,
            ) as Error & { code?: string };
            if (code) err.code = code;
            throw err;
          },
          writeCloudConditional: async () => ({ status: 'saved', hash: 'x' }),
          readLocal: () => createDefaultState(),
          writeLocal: () => true,
        },
        {
          onStateChange: () => {},
          onStatusChange: (s) => {
            status = s;
          },
          onErrorChange: (e) => {
            msg = e;
          },
          onConflictChange: () => {},
        },
      );

      await errEngine.handleAuthChange('secret-uid-42');
      expect(status).toBe('error');
      expect(msg).toBe(expected);
      expect(msg).not.toMatch(JARGON_PATTERN);
      expect(msg).not.toContain('secret-uid-42');
    }
  });

  it('retains lastSyncedBase across offline sign-out for 3-way merge (including offline full-clear reset)', async () => {
    const initialCloud = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true, 'ach-01': true },
    });
    const cloudStore = new Map<string, GuidePersistedState>([['u-offline', initialCloud]]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();

    const observed: { status: SyncStatus; conflict: SyncConflictInfo | null } = {
      status: 'local-only',
      conflict: null,
    };

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next, expected) => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(next);
        if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
        if (remoteHash !== expected) {
          return {
            status: 'conflict',
            remoteState: remote
              ? parsePersistedState(structuredClone(remote))
              : createDefaultState(),
            remoteHash,
          };
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: nextHash };
      },
      readLocal: (uid) => {
        const val = localStore.get(uid ?? '__guest__');
        return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
      },
      hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
      writeLocal: (uid, state) => {
        localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
        return true;
      },
      clearLocal: (uid) => {
        localStore.delete(uid ?? '__guest__');
      },
      readSyncMeta: (uid) => {
        const val = metaStore.get(uid);
        return val ? structuredClone(val) : null;
      },
      writeSyncMeta: (uid, meta) => {
        metaStore.set(uid, structuredClone(meta));
      },
    };

    const simulateSignOut = async (eng: GuideSyncEngine) => {
      const activeUid = eng.getActiveUid();
      const persistUid = eng.getPersistUid();
      const cleanlySynced = eng.isCleanlySynced();
      if (persistUid !== null && cleanlySynced) {
        localStore.delete(persistUid);
      }
      if (activeUid !== null && activeUid !== persistUid) {
        metaStore.delete(activeUid);
      }
      if (persistUid !== null && cleanlySynced) {
        metaStore.delete(persistUid);
      }
      await eng.handleAuthChange(null);
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: (s) => {
        observed.status = s;
      },
      onErrorChange: () => {},
      onConflictChange: (c) => {
        observed.conflict = c;
      },
    });

    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('synced');
    expect(engine.isCleanlySynced()).toBe(true);

    // Offline uncheck of sum-01
    engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true, 'ach-01': true } }),
      true,
    );
    expect(engine.isCleanlySynced()).toBe(false);

    // Sign out while offline -> retains local cache & lastSyncedBase
    await simulateSignOut(engine);
    expect(localStore.has('u-offline')).toBe(true);
    expect(metaStore.has('u-offline')).toBe(true);

    // Another device checks cho-15 while signed out
    cloudStore.set(
      'u-offline',
      parsePersistedState({
        checked: { 'story-ff7-01': true, 'sum-01': true, 'ach-01': true, 'cho-15': true },
      }),
    );

    // Re-sign in -> 3-way merge honors offline deletion of sum-01 and preserves cho-15
    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('conflict');
    expect(engine.getConflictReason()).toBe('initial-load');
    expect(observed.conflict?.addedCloudIds).toEqual(['cho-15', 'sum-01']);

    await engine.resolveConflict('merge');
    expect(observed.status).toBe('synced');
    expect(cloudStore.get('u-offline')?.checked).toEqual({
      'ach-01': true,
      'cho-15': true,
      'story-ff7-01': true,
    });
    expect(cloudStore.get('u-offline')?.checked['sum-01']).toBeUndefined();

    // Clean sign-out removes both caches
    await simulateSignOut(engine);
    expect(localStore.has('u-offline')).toBe(false);
    expect(metaStore.has('u-offline')).toBe(false);

    // Offline full-clear reset + sign-out + re-sign-in honors reset
    cloudStore.set(
      'u-offline',
      parsePersistedState({ checked: { 'hw-01': true, 'cd-01': true } }),
    );
    await engine.handleAuthChange('u-offline');
    engine.setLocalState(createDefaultState(), true);
    await simulateSignOut(engine);
    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('conflict');
    await engine.resolveConflict('merge');
    expect(observed.status).toBe('synced');
    expect(cloudStore.get('u-offline')?.checked).toEqual({});
  });

  it('awaits in-flight drainCloudWrites via activeDrainPromise and isolates writeInFlightGen across account switches', async () => {
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-a', parsePersistedState({ checked: { 'story-ff7-01': true } })],
      ['u-b', parsePersistedState({ checked: { 'story-ff7-02': true } })],
    ]);
    const pendingWrites = new Map<string, () => void>();
    const readLog: string[] = [];

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        readLog.push(uid);
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next) => {
        await new Promise<void>((resolve) => {
          pendingWrites.set(uid, resolve);
        });
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: hashPersistedState(next) };
      },
      readLocal: () => createDefaultState(),
      hasLocalRecord: () => false,
      writeLocal: () => true,
      clearLocal: () => {},
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    await engine.handleAuthChange('u-a');
    engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true, 'sum-01': true } }),
      true,
    );
    const drainA = engine.drainCloudWrites();
    let secondSettled = false;
    const joinedDrainA = engine.drainCloudWrites().then(() => {
      secondSettled = true;
    });
    await Promise.resolve();
    expect(secondSettled).toBe(false);
    expect(engine.isCleanlySynced()).toBe(false);

    // Switch to u-b while u-a drain is still in flight
    await engine.handleAuthChange('u-b');
    expect(engine.getActiveUid()).toBe('u-b');
    expect(engine.isCleanlySynced()).toBe(true);

    // Start slow write on u-b; finishing stale u-a drain must NOT mark u-b cleanly synced
    engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-02': true, 'cd-01': true } }),
      true,
    );
    const drainB = engine.drainCloudWrites();
    await Promise.resolve();
    expect(engine.isCleanlySynced()).toBe(false);

    pendingWrites.get('u-a')!();
    pendingWrites.delete('u-a');
    await Promise.all([drainA, joinedDrainA]);
    expect(secondSettled).toBe(true);
    expect(engine.isCleanlySynced()).toBe(false);

    pendingWrites.get('u-b')!();
    pendingWrites.delete('u-b');
    await drainB;
    expect(engine.isCleanlySynced()).toBe(true);

    // Same-UID re-login serializes behind prior drain and blocks retrySync + importBackup
    engine.setLocalState(
      parsePersistedState({
        checked: { 'story-ff7-02': true, 'cd-01': true, 'twr-mf-100': true },
      }),
      true,
    );
    const drainB2 = engine.drainCloudWrites();
    await Promise.resolve();

    readLog.length = 0;
    await engine.handleAuthChange(null);
    const reloginPromise = engine.handleAuthChange('u-b');
    await Promise.resolve();

    expect(readLog).toEqual([]);
    expect(engine.canImportBackup(engine.getAuthGeneration())).toBe(false);
    await engine.retrySync();
    expect(readLog).toEqual([]);

    pendingWrites.get('u-b')!();
    pendingWrites.delete('u-b');
    await Promise.all([drainB2, reloginPromise]);

    expect(readLog).toEqual(['u-b']);
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.get('u-b')?.checked).toEqual({
      'story-ff7-02': true,
      'cd-01': true,
      'twr-mf-100': true,
    });
  });

  it('hasLocalDataToPreserve() detects checked items, notes, watchpoints, and routeBookmark while staying false on clean failed initial load', async () => {
    let rejectLoad: ((err: Error) => void) | null = null;
    const makeEngine = (initial: GuidePersistedState = createDefaultState()) =>
      new GuideSyncEngine(
        initial,
        {
          readCloud: () =>
            new Promise((_, reject) => {
              rejectLoad = reject;
            }),
          writeCloudConditional: async (_, next) => ({
            status: 'saved',
            hash: hashPersistedState(next),
          }),
          readLocal: () => createDefaultState(),
          hasLocalRecord: () => false,
          writeLocal: () => true,
          clearLocal: () => {},
        },
        {
          onStateChange: () => {},
          onStatusChange: () => {},
          onErrorChange: () => {},
          onConflictChange: () => {},
        },
      );

    // Clean guest default state -> false
    const eClean = makeEngine();
    expect(eClean.hasLocalDataToPreserve()).toBe(false);

    // Guest with only a routeBookmark or reviewedWatchpoint -> true
    const eBookmark = makeEngine(
      parsePersistedState({ preferences: { routeBookmark: 'cc:story-cc-08' } }),
    );
    expect(eBookmark.hasLocalDataToPreserve()).toBe(true);

    const eWatchpoint = makeEngine(
      parsePersistedState({ preferences: { reviewedWatchpoints: ['wp-eos-archive'] } }),
    );
    expect(eWatchpoint.hasLocalDataToPreserve()).toBe(true);

    // Clean sign-in whose initial read fails -> false until user edits
    const authPromise = eClean.handleAuthChange('u-phantom');
    expect(eClean.hasLocalDataToPreserve()).toBe(false);
    rejectLoad!(new Error('offline'));
    await authPromise;
    expect(eClean.hasLocalDataToPreserve()).toBe(false);

    // Setting only a routeBookmark before cloud loads flips preservation to true
    eClean.setLocalState(
      parsePersistedState({ preferences: { routeBookmark: 'ff7:story-ff7-13' } }),
      true,
    );
    expect(eClean.hasLocalDataToPreserve()).toBe(true);
  });

  it('guards cross-tab SyncMeta and storage events against stale versions and unresolved conflicts', async () => {
    const s1 = parsePersistedState({ checked: { 'story-ff7-01': true } });
    const s2 = parsePersistedState({ checked: { 'story-ff7-01': true, 'twr-mf-100': true } });
    const s3 = parsePersistedState({ checked: { 'story-ff7-01': true, 'cd-21': true } });
    const cloudStore = new Map<string, GuidePersistedState>([['u-stale', s1]]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();

    let status: SyncStatus = 'local-only';
    let conflict: SyncConflictInfo | null = null;

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next, expected) => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(next);
        if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
        if (remoteHash !== expected) {
          return {
            status: 'conflict',
            remoteState: remote
              ? parsePersistedState(structuredClone(remote))
              : createDefaultState(),
            remoteHash,
          };
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: nextHash };
      },
      readLocal: (uid) => {
        const val = localStore.get(uid ?? '__guest__');
        return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
      },
      hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
      writeLocal: (uid, next) => {
        localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(next)));
        return true;
      },
      readSyncMeta: (uid) => {
        const val = metaStore.get(uid);
        return val ? structuredClone(val) : null;
      },
      writeSyncMeta: (uid, meta) => {
        metaStore.set(uid, structuredClone(meta));
      },
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: (st) => {
        status = st;
      },
      onErrorChange: () => {},
      onConflictChange: (c) => {
        conflict = c;
      },
    });

    await engine.handleAuthChange('u-stale');
    expect(status).toBe('synced');
    expect(metaStore.get('u-stale')?.syncVersion).toBe(1);

    cloudStore.set('u-stale', s2);
    engine.setLocalState(s3, true);
    await engine.drainCloudWrites();
    expect(status).toBe('conflict');

    // Stale sibling write matching pre-conflict v1 hash must NOT resolve conflict
    engine.applyExternalStorageState(s1);
    expect(status).toBe('conflict');
    expect(conflict).not.toBeNull();

    // Resolving with 'merge' still succeeds against true remote hash(s2)
    engine.setLocalState(s3, true);
    await engine.resolveConflict('merge');
    expect(status).toBe('synced');
    expect(conflict).toBeNull();
    expect(cloudStore.get('u-stale')?.checked).toEqual({
      'story-ff7-01': true,
      'twr-mf-100': true,
      'cd-21': true,
    });

    // Strictly newer syncVersion resolves conflict across tabs
    const s4Remote = parsePersistedState({
      checked: { 'story-ff7-01': true, 'twr-mf-100': true, 'cd-21': true, 'ach-01': true },
    });
    const s4Local = parsePersistedState({
      checked: { 'story-ff7-01': true, 'twr-mf-100': true, 'cd-21': true, 'ach-02': true },
    });
    const s4Merged = parsePersistedState({
      checked: {
        'story-ff7-01': true,
        'twr-mf-100': true,
        'cd-21': true,
        'ach-01': true,
        'ach-02': true,
      },
    });
    cloudStore.set('u-stale', s4Remote);
    engine.setLocalState(s4Local, true);
    await engine.drainCloudWrites();
    expect(status).toBe('conflict');

    const latestVersion = metaStore.get('u-stale')?.syncVersion ?? 0;
    metaStore.set('u-stale', {
      lastSyncedCloudHash: hashPersistedState(s4Merged),
      lastSyncedBase: s4Merged,
      syncVersion: latestVersion + 1,
    });
    cloudStore.set('u-stale', s4Merged);
    engine.applyExternalStorageState(s4Merged);
    expect(status).toBe('synced');
    expect(conflict).toBeNull();
    expect(engine.isCloudReady()).toBe(true);
  });

  it('handles remote cloud deletion on reload cleanly and orders persistLocal before finishGuestMigration', async () => {
    const syncedInitial = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true },
      notes: { 'hub-notes': 'Previously synced note' },
    });
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-del-clean', syncedInitial],
      ['u-order', parsePersistedState({ checked: { 'ach-82': true } })],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();
    const events: string[] = [];
    let writeCalls = 0;

    const createSession = (failUidWrite = false) => {
      let state = createDefaultState();
      let status: SyncStatus = 'local-only';
      const engine = new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const doc = cloudStore.get(uid) ?? null;
            return doc ? parsePersistedState(structuredClone(doc)) : null;
          },
          writeCloudConditional: async (uid, next, expected) => {
            writeCalls += 1;
            const remote = cloudStore.get(uid) ?? null;
            const remoteHash = remote ? hashPersistedState(remote) : null;
            const nextHash = hashPersistedState(next);
            if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
            if (remoteHash !== expected) {
              return {
                status: 'conflict',
                remoteState: remote
                  ? parsePersistedState(structuredClone(remote))
                  : createDefaultState(),
                remoteHash,
              };
            }
            cloudStore.set(uid, parsePersistedState(structuredClone(next)));
            return { status: 'saved', hash: nextHash };
          },
          readLocal: (uid) => {
            const val = localStore.get(uid ?? '__guest__');
            return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
          },
          hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
          writeLocal: (uid, next) => {
            events.push(`writeLocal:${uid ?? 'guest'}`);
            if (uid !== null && failUidWrite) return false;
            localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(next)));
            return true;
          },
          clearLocal: (uid) => {
            events.push(`clearLocal:${uid ?? 'guest'}`);
            localStore.delete(uid ?? '__guest__');
          },
          readSyncMeta: (uid) => {
            const val = metaStore.get(uid);
            return val ? structuredClone(val) : null;
          },
          writeSyncMeta: (uid, meta) => {
            metaStore.set(uid, structuredClone(meta));
          },
        },
        {
          onStateChange: (s) => {
            state = s;
          },
          onStatusChange: (st) => {
            status = st;
          },
          onErrorChange: () => {},
          onConflictChange: () => {},
        },
      );
      return { engine, getState: () => state, getStatus: () => status };
    };

    // Clean reload after remote cloud deletion adopts empty state without recreating doc
    const s1 = createSession();
    await s1.engine.handleAuthChange('u-del-clean');
    expect(s1.getStatus()).toBe('synced');
    cloudStore.delete('u-del-clean');

    const s2 = createSession();
    await s2.engine.handleAuthChange('u-del-clean');
    expect(s2.getStatus()).toBe('synced');
    expect(s2.getState().checked).toEqual({});
    expect(s2.engine.isCleanlySynced()).toBe(true);
    expect(writeCalls).toBe(0);
    expect(cloudStore.has('u-del-clean')).toBe(false);

    // persistLocal runs strictly before clearLocal(guest); if writeLocal(uid) fails, :guest is preserved
    const failSession = createSession(true);
    failSession.engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true } }),
      true,
    );
    events.length = 0;
    await failSession.engine.handleAuthChange('u-order');
    await failSession.engine.resolveConflict('merge');
    expect(events).toEqual(['writeLocal:u-order']);
    expect(localStore.has('__guest__')).toBe(true);

    const okSession = createSession(false);
    okSession.engine.setLocalState(
      parsePersistedState({ checked: { 'story-ff7-01': true } }),
      true,
    );
    events.length = 0;
    await okSession.engine.handleAuthChange('u-order');
    await okSession.engine.resolveConflict('merge');
    expect(events).toEqual(['writeLocal:u-order', 'clearLocal:guest']);
    expect(localStore.has('__guest__')).toBe(false);
  });

  it('rejects a delayed backup file read across an account switch or modal unmount without overwriting Account B', async () => {
    const userBSave = parsePersistedState({ checked: { 'sum-10': true } });
    const h = createHarness({ 'user-a': null, 'user-b': userBSave });

    await h.engine.handleAuthChange('user-a');
    const modal = createBackupModalSessionController(() => h.engine.getAuthGeneration());
    modal.openSession();

    // Start slow file.text() under Account A
    let resolveDelayedRead!: (text: string) => void;
    const delayedRead = new Promise<string>((resolve) => {
      resolveDelayedRead = resolve;
    });
    const ticketA = modal.beginAsyncRead();

    // Account switches from User A -> User B while modal stays mounted (no repin!)
    await h.engine.handleAuthChange('user-b');
    expect(h.getState().checked).toEqual({ 'sum-10': true });

    resolveDelayedRead('{"checked":["story-ff7-01"]}');
    await delayedRead;

    // Ticket is still the active modal read, MUST carry User A's stale generation so canImportBackup rejects it!
    expect(modal.isTicketCurrent(ticketA)).toBe(true);
    expect(h.engine.canImportBackup(ticketA.authGeneration)).toBe(false);
    expect(h.getState().checked).toEqual({ 'sum-10': true });

    // Unmounting/closing the modal invalidates any in-flight ticket immediately
    const ticketBeforeUnmount = modal.beginAsyncRead();
    modal.closeOrUnmountSession();
    expect(modal.isTicketCurrent(ticketBeforeUnmount)).toBe(false);
  });
});
