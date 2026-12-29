import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  COMPANION_STORAGE_KEY,
  createDefaultCompanionState,
  isValidPlaystyleMode,
  parseCompanionState,
  readCompanionState,
  readStoredCompanionState,
  sanitizeCompanionLabel,
  writeCompanionState,
  type CompanionPersistedState,
} from '../lib/companionStorage';
import type { PlaystyleMode } from '../types/guide';

export interface CompanionModeContextValue {
  readonly companion: CompanionPersistedState;
  readonly playstyle: PlaystyleMode;
  readonly focusMode: boolean;
  readonly setPlaystyle: (mode: PlaystyleMode) => void;
  readonly setFocusMode: (enabled: boolean) => void;
  readonly toggleFocusMode: () => void;
  readonly syncCompanionContext: (currentLabel: string, nextCutoff: string) => void;
}

const CompanionModeContext = createContext<CompanionModeContextValue | null>(null);

function sameCompanionValues(
  a: CompanionPersistedState,
  b: CompanionPersistedState,
): boolean {
  return (
    a.playstyle === b.playstyle &&
    a.focusMode === b.focusMode &&
    a.currentLabel === b.currentLabel &&
    a.nextCutoff === b.nextCutoff
  );
}

export function CompanionModeProvider({ children }: { children: ReactNode }) {
  const [companion, setCompanion] = useState<CompanionPersistedState>(() => readCompanionState());
  const latestRef = useRef<CompanionPersistedState>(companion);
  const lastWriteSucceededRef = useRef<boolean>(true);

  const commitPatch = useCallback(
    (
      updater: (base: CompanionPersistedState) => CompanionPersistedState | null,
      mergeFreshStorage = false,
    ) => {
      const fresh =
        mergeFreshStorage && lastWriteSucceededRef.current
          ? readStoredCompanionState()
          : null;
      const base = fresh ?? latestRef.current;
      const candidate = updater(base);
      if (!candidate) return;
      const { state: normalized, persisted } = writeCompanionState(candidate);
      lastWriteSucceededRef.current = persisted;
      latestRef.current = normalized;
      setCompanion(normalized);
    },
    [],
  );

  const setPlaystyle = useCallback(
    (mode: PlaystyleMode) => {
      if (!isValidPlaystyleMode(mode)) return;
      commitPatch((prev) =>
        prev.playstyle === mode ? null : { ...prev, playstyle: mode, updatedAt: Date.now() },
      );
    },
    [commitPatch],
  );

  const setFocusMode = useCallback(
    (enabled: boolean) => {
      const nextVal = Boolean(enabled);
      commitPatch((prev) =>
        prev.focusMode === nextVal ? null : { ...prev, focusMode: nextVal, updatedAt: Date.now() },
      );
    },
    [commitPatch],
  );

  const toggleFocusMode = useCallback(() => {
    commitPatch((prev) => ({
      ...prev,
      focusMode: !prev.focusMode,
      updatedAt: Date.now(),
    }));
  }, [commitPatch]);

  const syncCompanionContext = useCallback(
    (currentLabel: string, nextCutoff: string) => {
      const trimmedLabel = sanitizeCompanionLabel(currentLabel);
      const trimmedCutoff = sanitizeCompanionLabel(nextCutoff);
      commitPatch((prev) => {
        if (prev.currentLabel === trimmedLabel && prev.nextCutoff === trimmedCutoff) {
          return null;
        }
        return {
          ...prev,
          currentLabel: trimmedLabel,
          nextCutoff: trimmedCutoff,
          updatedAt: Date.now(),
        };
      }, true);
    },
    [commitPatch],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (e: StorageEvent) => {
      let local: Storage | null = null;
      try {
        local = window.localStorage;
      } catch {
        local = null;
      }
      if (e.storageArea && local && e.storageArea !== local) return;
      if (e.key !== COMPANION_STORAGE_KEY && e.key !== null) return;
      if (!e.newValue) {
        const reset = createDefaultCompanionState();
        latestRef.current = reset;
        setCompanion(reset);
        return;
      }
      try {
        const parsed = parseCompanionState(JSON.parse(e.newValue));
        if (!sameCompanionValues(latestRef.current, parsed)) {
          latestRef.current = parsed;
          setCompanion(parsed);
        }
      } catch {
        // Ignore malformed cross-tab companion storage payloads
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<CompanionModeContextValue>(
    () => ({
      companion,
      playstyle: companion.playstyle,
      focusMode: companion.focusMode,
      setPlaystyle,
      setFocusMode,
      toggleFocusMode,
      syncCompanionContext,
    }),
    [companion, setPlaystyle, setFocusMode, toggleFocusMode, syncCompanionContext],
  );

  return (
    <CompanionModeContext.Provider value={value}>
      {children}
    </CompanionModeContext.Provider>
  );
}

const FALLBACK_COMPANION = createDefaultCompanionState();
const FALLBACK_CONTEXT: CompanionModeContextValue = {
  companion: FALLBACK_COMPANION,
  playstyle: '100%',
  focusMode: false,
  setPlaystyle: () => {},
  setFocusMode: () => {},
  toggleFocusMode: () => {},
  syncCompanionContext: () => {},
};

// eslint-disable-next-line react-refresh/only-export-components
export function useCompanionMode(): CompanionModeContextValue {
  return useContext(CompanionModeContext) ?? FALLBACK_CONTEXT;
}
