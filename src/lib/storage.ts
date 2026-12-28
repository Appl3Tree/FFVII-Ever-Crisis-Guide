import {
  TRACKABLE_ID_SET,
  VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS,
  type ValidNoteKey,
  type ValidWatchpointId,
} from '../data/progressIds';
import type {
  CampaignSagaId,
  GuidePersistedState,
  GuidePlatform,
  GuidePreferences,
  GuideScopeTag,
  SyncConflictInfo,
} from '../types/guide';
import { GUIDE_SLUG } from './guideIdentity';

export {
  TRACKABLE_ID_SET,
  VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS,
  type ValidNoteKey,
  type ValidWatchpointId,
};

export const SCHEMA_VERSION = 2 as const;
export const STORAGE_KEY = 'ff7EverCrisisGuide.state.v2';
export const THEME_STORAGE_KEY = 'ff7EverCrisisGuide.theme';
export const LAST_SYNCED_BASE_KEY = 'ff7EverCrisisGuide.lastSyncedBase.v2';
export const AUTH_HINT_KEY = 'ff7EverCrisisGuide.authHint';
export const EXPORT_FORMAT_ID = 'ff7-ever-crisis-guide-backup';

export const MAX_IMPORT_BYTES = 1_048_576;
export const MAX_CHECKED_KEYS = 500;
export const MAX_NOTE_KEYS = VALID_NOTE_KEYS.length;
export const MAX_NOTE_LENGTH = 4_000;
// Must stay 1:1 with firestore.rules validCheckedKeys() (`[a-z0-9][a-z0-9_-]{0,31}`).
export const MAX_KEY_LENGTH = 32;
export const MAX_REVIEWED_WATCHPOINTS = VALID_WATCHPOINT_IDS.length;
export const MAX_ROUTE_BOOKMARK_LENGTH = 64;
export const ROUTE_BOOKMARK_PATTERN =
  /^(?:ff7|cc|fs1|fs2|ac|doc|bc|character-quests):(?:story-[a-z0-9-]+|cq-\d{2})$/;

const FORBIDDEN_KEYS: readonly string[] = ['__proto__', 'constructor', 'prototype'];
const OBJECT_PROTO_KEYS_LOWER: Record<string, true> = Object.create(null);
for (const protoKey of Object.getOwnPropertyNames(Object.prototype)) {
  OBJECT_PROTO_KEYS_LOWER[protoKey.toLowerCase()] = true;
}

// Strips C0 control characters (preserving \t, \n, \r), DEL, and Unicode BiDi override/isolate marks.
const UNSAFE_TEXT_CHARS_PATTERN =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

export function safeSlice(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  if (maxLen <= 0) return '';
  const lastCode = str.charCodeAt(maxLen - 1);
  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    return str.slice(0, maxLen - 1);
  }
  return str.slice(0, maxLen);
}

export function sanitizeNoteText(text: string): string {
  return safeSlice(text.replace(UNSAFE_TEXT_CHARS_PATTERN, ''), MAX_NOTE_LENGTH);
}

export const ALL_SCOPES: readonly GuideScopeTag[] = [
  'story-campaign',
  'endgame-permanent',
  'expeditions-growth',
  'progression-warning',
  'steam-achievement',
  'archival-note',
];

export const VALID_SAGAS: readonly CampaignSagaId[] = [
  'ff7',
  'cc',
  'fs1',
  'fs2',
  'ac',
  'doc',
  'bc',
  'character-quests',
];

export const VALID_PLATFORMS: readonly GuidePlatform[] = ['steam', 'ios', 'android'];

const VALID_SCOPE_SET: Record<string, true> = Object.create(null);
for (const scope of ALL_SCOPES) {
  VALID_SCOPE_SET[scope] = true;
}

const VALID_SAGA_SET: Record<string, true> = Object.create(null);
for (const saga of VALID_SAGAS) {
  VALID_SAGA_SET[saga] = true;
}

const VALID_PLATFORM_SET: Record<string, true> = Object.create(null);
for (const platform of VALID_PLATFORMS) {
  VALID_PLATFORM_SET[platform] = true;
}

const VALID_WATCHPOINT_SET: Record<string, true> = Object.create(null);
for (const watchpointId of VALID_WATCHPOINT_IDS) {
  VALID_WATCHPOINT_SET[watchpointId] = true;
}

const VALID_NOTE_KEY_SET: Record<string, true> = Object.create(null);
for (const noteKey of VALID_NOTE_KEYS) {
  VALID_NOTE_KEY_SET[noteKey] = true;
}

export const DEFAULT_PREFERENCES: GuidePreferences = {
  theme: 'dark',
  spoilerSafe: true,
  platform: 'steam',
  activeSaga: 'ff7',
  routeBookmark: '',
  hideCompleted: false,
  activeScopes: [...ALL_SCOPES],
  reviewedWatchpoints: [],
};

export function isValidScope(value: unknown): value is GuideScopeTag {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_SCOPE_SET, value)
  );
}

export function isValidSaga(value: unknown): value is CampaignSagaId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_SAGA_SET, value)
  );
}

export function isValidPlatform(value: unknown): value is GuidePlatform {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_PLATFORM_SET, value)
  );
}

export function isValidWatchpointId(value: unknown): value is ValidWatchpointId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_WATCHPOINT_SET, value)
  );
}

export function isValidNoteKey(value: unknown): value is ValidNoteKey {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_NOTE_KEY_SET, value)
  );
}

export function isValidRouteBookmark(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    value.length > MAX_ROUTE_BOOKMARK_LENGTH ||
    !ROUTE_BOOKMARK_PATTERN.test(value)
  ) {
    return false;
  }
  const sep = value.indexOf(':');
  const saga = value.slice(0, sep);
  const entryId = value.slice(sep + 1);
  if (!isValidTrackableId(entryId)) return false;
  if (saga === 'character-quests') return entryId.startsWith('cq-');
  return entryId.startsWith(`story-${saga}-`);
}

export function parseRouteBookmark(
  raw: string,
): { saga: CampaignSagaId; entryId: string } | null {
  if (!isValidRouteBookmark(raw)) return null;
  const colonIdx = raw.indexOf(':');
  const saga = raw.slice(0, colonIdx);
  const entryId = raw.slice(colonIdx + 1);
  if (!isValidSaga(saga)) return null;
  return { saga, entryId };
}

export function getLocalStorageKey(uid: string | null): string {
  return uid ? `${STORAGE_KEY}:uid:${uid}` : `${STORAGE_KEY}:guest`;
}

export function getSyncMetaStorageKey(uid: string): string {
  return `${LAST_SYNCED_BASE_KEY}:uid:${uid}`;
}

export function createDefaultState(): GuidePersistedState {
  return {
    schemaVersion: SCHEMA_VERSION,
    checked: {},
    notes: {},
    preferences: {
      ...DEFAULT_PREFERENCES,
      reviewedWatchpoints: [],
      activeScopes: [...DEFAULT_PREFERENCES.activeScopes],
    },
  };
}

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export const SAFE_STORAGE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,31}$/;

export function isSafeStorageKey(key: string): boolean {
  if (typeof key !== 'string' || key.length === 0 || key.length > MAX_KEY_LENGTH) {
    return false;
  }
  if (!SAFE_STORAGE_KEY_PATTERN.test(key)) {
    return false;
  }
  const lower = key.toLowerCase();
  return (
    !FORBIDDEN_KEYS.includes(lower) &&
    !OBJECT_PROTO_KEYS_LOWER[lower] &&
    !(key in Object.prototype) &&
    !/^__.*__$/.test(key)
  );
}

export function isValidTrackableId(value: unknown): value is string {
  return typeof value === 'string' && isSafeStorageKey(value) && TRACKABLE_ID_SET.has(value);
}

function hasDisallowedKey(record: Record<string, unknown>): boolean {
  for (const forbidden of FORBIDDEN_KEYS) {
    if (Object.prototype.hasOwnProperty.call(record, forbidden)) {
      return true;
    }
  }
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_KEYS.includes(key.toLowerCase())) {
      return true;
    }
  }
  return false;
}

export function sanitizeCheckedMap(input: unknown): Record<string, true> {
  const result: Record<string, true> = {};
  let count = 0;
  if (Array.isArray(input)) {
    for (const item of input) {
      if (isValidTrackableId(item)) {
        if (!Object.prototype.hasOwnProperty.call(result, item)) {
          if (count >= MAX_CHECKED_KEYS) break;
          result[item] = true;
          count += 1;
        }
      }
    }
    return result;
  }
  if (!isPlainRecord(input)) return result;
  for (const [key, val] of Object.entries(input)) {
    if (!isValidTrackableId(key) || val !== true) continue;
    if (!Object.prototype.hasOwnProperty.call(result, key)) {
      if (count >= MAX_CHECKED_KEYS) break;
      result[key] = true;
      count += 1;
    }
  }
  return result;
}

export function sanitizeNotesMap(input: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  let count = 0;
  if (!isPlainRecord(input)) return result;
  for (const [key, val] of Object.entries(input)) {
    if (!isValidNoteKey(key) || typeof val !== 'string') continue;
    const cleaned = sanitizeNoteText(val);
    if (cleaned.trim().length > 0) {
      if (!Object.prototype.hasOwnProperty.call(result, key)) {
        if (count >= MAX_NOTE_KEYS) break;
        count += 1;
      }
      result[key] = cleaned;
    }
  }
  return result;
}

export function sanitizePreferences(input: unknown): GuidePreferences {
  if (!isPlainRecord(input)) {
    return {
      ...DEFAULT_PREFERENCES,
      reviewedWatchpoints: [],
      activeScopes: [...DEFAULT_PREFERENCES.activeScopes],
    };
  }
  const theme =
    input.theme === 'dark' || input.theme === 'light'
      ? input.theme
      : DEFAULT_PREFERENCES.theme;
  const spoilerSafe =
    typeof input.spoilerSafe === 'boolean'
      ? input.spoilerSafe
      : DEFAULT_PREFERENCES.spoilerSafe;
  const platform: GuidePlatform = isValidPlatform(input.platform)
    ? input.platform
    : DEFAULT_PREFERENCES.platform;
  const activeSaga: CampaignSagaId = isValidSaga(input.activeSaga)
    ? input.activeSaga
    : DEFAULT_PREFERENCES.activeSaga;
  const routeBookmark = isValidRouteBookmark(input.routeBookmark) ? input.routeBookmark : '';
  const hideCompleted =
    typeof input.hideCompleted === 'boolean'
      ? input.hideCompleted
      : DEFAULT_PREFERENCES.hideCompleted;

  let activeScopes = [...DEFAULT_PREFERENCES.activeScopes];
  if (Array.isArray(input.activeScopes)) {
    const filtered = input.activeScopes.filter((s): s is GuideScopeTag => isValidScope(s));
    if (filtered.length > 0) {
      activeScopes = Array.from(new Set(filtered));
    }
  }

  let reviewedWatchpoints: string[] = [];
  if (Array.isArray(input.reviewedWatchpoints)) {
    const clean = Array.from(
      new Set(
        input.reviewedWatchpoints.filter((id): id is ValidWatchpointId =>
          isValidWatchpointId(id),
        ),
      ),
    ).slice(-MAX_REVIEWED_WATCHPOINTS);
    reviewedWatchpoints = clean;
  }

  return {
    theme,
    spoilerSafe,
    platform,
    activeSaga,
    routeBookmark,
    hideCompleted,
    activeScopes,
    reviewedWatchpoints,
  };
}

export function toCloudPreferences(prefs: GuidePreferences): Record<string, unknown> {
  const sanitized = sanitizePreferences(prefs);
  const out: Record<string, unknown> = {
    theme: sanitized.theme,
    spoilerSafe: sanitized.spoilerSafe,
    platform: sanitized.platform,
    activeSaga: sanitized.activeSaga,
    hideCompleted: sanitized.hideCompleted,
    activeScopes: sanitized.activeScopes,
    reviewedWatchpoints: sanitized.reviewedWatchpoints,
  };
  if (sanitized.routeBookmark.length > 0) {
    out.routeBookmark = sanitized.routeBookmark;
  }
  return out;
}

export function parsePersistedState(raw: unknown): GuidePersistedState {
  if (!isPlainRecord(raw)) return createDefaultState();
  return {
    schemaVersion: SCHEMA_VERSION,
    checked: sanitizeCheckedMap(raw.checked),
    notes: sanitizeNotesMap(raw.notes),
    preferences: sanitizePreferences(raw.preferences),
  };
}

export function hasMeaningfulProgress(state: GuidePersistedState): boolean {
  return (
    Object.keys(state.checked).length > 0 ||
    Object.keys(state.notes).length > 0 ||
    state.preferences.reviewedWatchpoints.length > 0 ||
    state.preferences.routeBookmark.length > 0
  );
}

export function hashPersistedState(state: GuidePersistedState): string {
  const checkedKeys = Object.keys(state.checked).sort();
  const noteEntries = Object.keys(state.notes)
    .sort()
    .map((k) => [k, state.notes[k]]);
  const scopes = [...state.preferences.activeScopes].sort();
  return JSON.stringify({
    v: SCHEMA_VERSION,
    g: GUIDE_SLUG,
    c: checkedKeys,
    n: noteEntries,
    p: {
      theme: state.preferences.theme,
      spoilerSafe: state.preferences.spoilerSafe,
      platform: state.preferences.platform,
      activeSaga: state.preferences.activeSaga,
      routeBookmark: state.preferences.routeBookmark,
      hideCompleted: state.preferences.hideCompleted,
      activeScopes: scopes,
      reviewedWatchpoints: [...state.preferences.reviewedWatchpoints].sort(),
    },
  });
}

export function isSameProgress(a: GuidePersistedState, b: GuidePersistedState): boolean {
  const aChecked = Object.keys(a.checked).sort();
  const bChecked = Object.keys(b.checked).sort();
  if (aChecked.length !== bChecked.length) return false;
  for (let i = 0; i < aChecked.length; i += 1) {
    if (aChecked[i] !== bChecked[i]) return false;
  }
  const aNotes = Object.keys(a.notes).sort();
  const bNotes = Object.keys(b.notes).sort();
  if (aNotes.length !== bNotes.length) return false;
  for (let i = 0; i < aNotes.length; i += 1) {
    const key = aNotes[i]!;
    if (key !== bNotes[i] || a.notes[key] !== b.notes[key]) return false;
  }
  const aReviewed = new Set(a.preferences.reviewedWatchpoints);
  const bReviewed = new Set(b.preferences.reviewedWatchpoints);
  if (aReviewed.size !== bReviewed.size) return false;
  for (const id of aReviewed) {
    if (!bReviewed.has(id)) return false;
  }
  return true;
}

export function mergeStatesWithBase(
  local: GuidePersistedState,
  cloud: GuidePersistedState,
  base: GuidePersistedState | null = null,
): GuidePersistedState {
  const mergedChecked: Record<string, true> = {};
  const allCheckedKeys = new Set([
    ...Object.keys(local.checked),
    ...Object.keys(cloud.checked),
  ]);
  for (const key of allCheckedKeys) {
    const inLocal = Object.prototype.hasOwnProperty.call(local.checked, key);
    const inCloud = Object.prototype.hasOwnProperty.call(cloud.checked, key);
    if (inLocal && inCloud) {
      mergedChecked[key] = true;
    } else if (base) {
      const inBase = Object.prototype.hasOwnProperty.call(base.checked, key);
      if (!inBase) {
        mergedChecked[key] = true;
      }
    } else {
      mergedChecked[key] = true;
    }
  }

  const mergedNotes: Record<string, string> = {};
  const allNoteKeys = new Set([...Object.keys(local.notes), ...Object.keys(cloud.notes)]);
  const sep = '\n---\n[Cloud]: ';
  const budget = MAX_NOTE_LENGTH - sep.length;
  const maxHalf = Math.floor(budget / 2);

  for (const key of allNoteKeys) {
    const localVal = Object.prototype.hasOwnProperty.call(local.notes, key)
      ? local.notes[key]!
      : undefined;
    const cloudVal = Object.prototype.hasOwnProperty.call(cloud.notes, key)
      ? cloud.notes[key]!
      : undefined;
    const baseVal =
      base && Object.prototype.hasOwnProperty.call(base.notes, key)
        ? base.notes[key]!
        : undefined;

    if (localVal === undefined && cloudVal !== undefined) {
      if (!base || baseVal !== cloudVal) mergedNotes[key] = cloudVal;
    } else if (cloudVal === undefined && localVal !== undefined) {
      if (!base || baseVal !== localVal) mergedNotes[key] = localVal;
    } else if (localVal !== undefined && cloudVal !== undefined) {
      if (localVal.trim() === cloudVal.trim()) {
        mergedNotes[key] = localVal;
      } else if (base && localVal === baseVal) {
        mergedNotes[key] = cloudVal;
      } else if (base && cloudVal === baseVal) {
        mergedNotes[key] = localVal;
      } else {
        const lTrim = localVal.trim();
        const cTrim = cloudVal.trim();
        if (lTrim.length + cTrim.length <= budget) {
          mergedNotes[key] = `${lTrim}${sep}${cTrim}`;
        } else if (lTrim.length <= maxHalf) {
          mergedNotes[key] = `${lTrim}${sep}${safeSlice(cTrim, budget - lTrim.length)}`;
        } else if (cTrim.length <= maxHalf) {
          mergedNotes[key] = `${safeSlice(lTrim, budget - cTrim.length)}${sep}${cTrim}`;
        } else {
          mergedNotes[key] = `${safeSlice(lTrim, maxHalf)}${sep}${safeSlice(cTrim, budget - maxHalf)}`;
        }
      }
    }
  }

  const localReviewedSet = new Set(local.preferences.reviewedWatchpoints);
  const cloudReviewedSet = new Set(cloud.preferences.reviewedWatchpoints);
  const mergedReviewed = new Set([...localReviewedSet, ...cloudReviewedSet]);
  for (const id of base?.preferences.reviewedWatchpoints ?? []) {
    if (!localReviewedSet.has(id) || !cloudReviewedSet.has(id)) {
      mergedReviewed.delete(id);
    }
  }

  const pickPref = <T,>(localVal: T, cloudVal: T, baseVal: T | undefined): T =>
    base && localVal === baseVal && cloudVal !== baseVal ? cloudVal : localVal;

  const sameSet = (a: readonly string[], b: readonly string[]): boolean => {
    const setA = new Set(a);
    const setB = new Set(b);
    if (setA.size !== setB.size) return false;
    for (const item of setB) {
      if (!setA.has(item)) return false;
    }
    return true;
  };

  const mergedScopes =
    base &&
    sameSet(local.preferences.activeScopes, base.preferences.activeScopes) &&
    !sameSet(cloud.preferences.activeScopes, base.preferences.activeScopes)
      ? [...cloud.preferences.activeScopes]
      : [...local.preferences.activeScopes];

  const mergedBookmark = base
    ? local.preferences.routeBookmark === base.preferences.routeBookmark &&
      cloud.preferences.routeBookmark !== base.preferences.routeBookmark
      ? cloud.preferences.routeBookmark
      : local.preferences.routeBookmark
    : local.preferences.routeBookmark || cloud.preferences.routeBookmark;

  return {
    schemaVersion: SCHEMA_VERSION,
    checked: sanitizeCheckedMap(mergedChecked),
    notes: sanitizeNotesMap(mergedNotes),
    preferences: sanitizePreferences({
      ...local.preferences,
      theme: pickPref(local.preferences.theme, cloud.preferences.theme, base?.preferences.theme),
      spoilerSafe: pickPref(
        local.preferences.spoilerSafe,
        cloud.preferences.spoilerSafe,
        base?.preferences.spoilerSafe,
      ),
      platform: pickPref(
        local.preferences.platform,
        cloud.preferences.platform,
        base?.preferences.platform,
      ),
      activeSaga: pickPref(
        local.preferences.activeSaga,
        cloud.preferences.activeSaga,
        base?.preferences.activeSaga,
      ),
      hideCompleted: pickPref(
        local.preferences.hideCompleted,
        cloud.preferences.hideCompleted,
        base?.preferences.hideCompleted,
      ),
      activeScopes: mergedScopes,
      routeBookmark: mergedBookmark,
      reviewedWatchpoints: [...mergedReviewed].sort(),
    }),
  };
}

export const mergeStates = mergeStatesWithBase;

export function buildSyncConflict(
  localState: GuidePersistedState,
  cloudState: GuidePersistedState,
): SyncConflictInfo {
  const addedLocalIds = Object.keys(localState.checked)
    .filter((k) => !Object.prototype.hasOwnProperty.call(cloudState.checked, k))
    .sort();
  const addedCloudIds = Object.keys(cloudState.checked)
    .filter((k) => !Object.prototype.hasOwnProperty.call(localState.checked, k))
    .sort();
  const allNoteKeys = new Set([
    ...Object.keys(localState.notes),
    ...Object.keys(cloudState.notes),
  ]);
  const differingNoteKeys = Array.from(allNoteKeys)
    .filter((k) => {
      const lv = Object.prototype.hasOwnProperty.call(localState.notes, k)
        ? localState.notes[k]!
        : '';
      const cv = Object.prototype.hasOwnProperty.call(cloudState.notes, k)
        ? cloudState.notes[k]!
        : '';
      return lv !== cv;
    })
    .sort();
  const localWpSet = new Set(localState.preferences.reviewedWatchpoints);
  const cloudWpSet = new Set(cloudState.preferences.reviewedWatchpoints);
  const differingWatchpointIds = Array.from(new Set([...localWpSet, ...cloudWpSet]))
    .filter((id) => localWpSet.has(id) !== cloudWpSet.has(id))
    .sort();

  return {
    localState,
    cloudState,
    addedLocalIds,
    addedCloudIds,
    differingNoteKeys,
    differingWatchpointIds,
  };
}

export function serializeBackupJson(
  state: GuidePersistedState,
  guideSlug: string = GUIDE_SLUG,
): string {
  const sanitized = parsePersistedState(state);
  const payload = JSON.stringify({
    format: EXPORT_FORMAT_ID,
    guideSlug,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    checked: Object.keys(sanitized.checked).sort(),
    notes: sanitized.notes,
    preferences: sanitized.preferences,
  });
  if (new TextEncoder().encode(payload).byteLength > MAX_IMPORT_BYTES) {
    throw new Error('This save exceeds the 1 MB backup limit. Shorten notes before exporting.');
  }
  return payload;
}

export function parseAndValidateBackupJson(
  rawText: string,
  expectedGuideSlug: string = GUIDE_SLUG,
): GuidePersistedState {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new Error('Backup file is empty.');
  }
  if (rawText.length > MAX_IMPORT_BYTES) {
    throw new Error('Backup file exceeds the maximum allowed size (1 MB).');
  }
  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_IMPORT_BYTES) {
    throw new Error('Backup file exceeds the maximum allowed size (1 MB).');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Backup file could not be read. Please choose an unmodified backup file.');
  }
  if (!isPlainRecord(parsed)) {
    throw new Error('Backup file format is invalid.');
  }
  if (hasDisallowedKey(parsed)) {
    throw new Error('Backup file contains disallowed properties.');
  }
  if (parsed.format !== EXPORT_FORMAT_ID) {
    throw new Error('Unsupported backup file format.');
  }
  if (parsed.guideSlug !== expectedGuideSlug) {
    throw new Error('This backup belongs to a different guide and cannot be restored here.');
  }
  if (parsed.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Unsupported backup file version.');
  }
  if (!Array.isArray(parsed.checked) && !isPlainRecord(parsed.checked)) {
    throw new Error('Backup checklist data is invalid.');
  }
  if (Array.isArray(parsed.checked)) {
    if (parsed.checked.length > MAX_CHECKED_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`);
    }
    if (parsed.checked.some((entry) => typeof entry !== 'string' || !isSafeStorageKey(entry))) {
      throw new Error('Backup checklist contains invalid item entries.');
    }
  } else {
    if (hasDisallowedKey(parsed.checked)) {
      throw new Error('Backup checklist contains invalid item entries.');
    }
    const entries = Object.entries(parsed.checked);
    if (entries.length > MAX_CHECKED_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`);
    }
    for (const [k, v] of entries) {
      if (!isSafeStorageKey(k) || typeof v !== 'boolean') {
        throw new Error('Backup checklist contains invalid item entries.');
      }
    }
  }

  if (parsed.notes !== undefined) {
    if (!isPlainRecord(parsed.notes)) {
      throw new Error('Backup notes data is invalid.');
    }
    if (hasDisallowedKey(parsed.notes)) {
      throw new Error('Backup notes contain invalid entries.');
    }
    const noteKeys = Object.keys(parsed.notes);
    if (noteKeys.length > MAX_NOTE_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_NOTE_KEYS} notes.`);
    }
    for (const k of noteKeys) {
      const val = parsed.notes[k];
      if (!isSafeStorageKey(k) || typeof val !== 'string') {
        throw new Error('Backup notes contain invalid entries.');
      }
      if (val.length > MAX_NOTE_LENGTH) {
        throw new Error(
          `Backup contains a note exceeding the maximum length (${MAX_NOTE_LENGTH} characters).`,
        );
      }
    }
  }

  if (parsed.preferences !== undefined) {
    if (!isPlainRecord(parsed.preferences)) {
      throw new Error('Backup settings data is invalid.');
    }
    if (hasDisallowedKey(parsed.preferences)) {
      throw new Error('Backup settings contain disallowed properties.');
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    checked: sanitizeCheckedMap(parsed.checked),
    notes: sanitizeNotesMap(parsed.notes ?? {}),
    preferences: sanitizePreferences(parsed.preferences),
  };
}
