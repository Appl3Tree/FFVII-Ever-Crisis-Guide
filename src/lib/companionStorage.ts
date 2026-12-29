import { GUIDE_SLUG } from './guideIdentity';
import type { PlaystyleMode } from '../types/guide';

export const COMPANION_STORAGE_KEY = `ff-guides:companion:${GUIDE_SLUG}`;
export const VALID_PLAYSTYLES: readonly PlaystyleMode[] = ['story', 'platinum', '100%'];

const MAX_COMPANION_TEXT_LENGTH = 160;

export interface CompanionPersistedState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: number;
}

export function isValidPlaystyleMode(value: unknown): value is PlaystyleMode {
  return value === 'story' || value === 'platinum' || value === '100%';
}

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeCompanionLabel(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_RE, '').trim().slice(0, MAX_COMPANION_TEXT_LENGTH);
}

function getDefaultStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createDefaultCompanionState(): CompanionPersistedState {
  return {
    playstyle: '100%',
    focusMode: false,
    currentLabel: '',
    nextCutoff: '',
    updatedAt: 0,
  };
}

export function parseCompanionState(raw: unknown): CompanionPersistedState {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return createDefaultCompanionState();
  }
  const record = raw as Record<string, unknown>;
  const playstyle: PlaystyleMode = isValidPlaystyleMode(record.playstyle)
    ? record.playstyle
    : '100%';
  const focusMode = typeof record.focusMode === 'boolean' ? record.focusMode : false;
  const currentLabel = sanitizeCompanionLabel(record.currentLabel);
  const nextCutoff = sanitizeCompanionLabel(record.nextCutoff);
  const updatedAt =
    typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt) && record.updatedAt >= 0
      ? Math.trunc(record.updatedAt)
      : 0;

  return {
    playstyle,
    focusMode,
    currentLabel,
    nextCutoff,
    updatedAt,
  };
}

export function readStoredCompanionState(
  storage?: Pick<Storage, 'getItem'> | null,
): CompanionPersistedState | null {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) return null;
  try {
    const raw = target.getItem(COMPANION_STORAGE_KEY);
    if (!raw) return null;
    return parseCompanionState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function readCompanionState(
  storage?: Pick<Storage, 'getItem'> | null,
): CompanionPersistedState {
  return readStoredCompanionState(storage) ?? createDefaultCompanionState();
}

export function writeCompanionState(
  next: CompanionPersistedState,
  storage?: Pick<Storage, 'setItem'> | null,
): { state: CompanionPersistedState; persisted: boolean } {
  const normalized: CompanionPersistedState = {
    playstyle: isValidPlaystyleMode(next.playstyle) ? next.playstyle : '100%',
    focusMode: Boolean(next.focusMode),
    currentLabel: sanitizeCompanionLabel(next.currentLabel),
    nextCutoff: sanitizeCompanionLabel(next.nextCutoff),
    updatedAt:
      typeof next.updatedAt === 'number' && Number.isFinite(next.updatedAt) && next.updatedAt > 0
        ? Math.trunc(next.updatedAt)
        : Date.now(),
  };
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) return { state: normalized, persisted: false };
  try {
    target.setItem(COMPANION_STORAGE_KEY, JSON.stringify(normalized));
    return { state: normalized, persisted: true };
  } catch {
    return { state: normalized, persisted: false };
  }
}
