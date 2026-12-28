import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import {
  Archive,
  BookOpen,
  Cloud,
  Compass,
  Download,
  Eye,
  EyeOff,
  Flame,
  LayoutDashboard,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  Swords,
  Trophy,
} from 'lucide-react';
import { getProgressSummary } from './data/progressIds';
import { useGuideProgress } from './hooks/useGuideProgress';
import type { SearchRecord } from './lib/search';
import type { ActiveView, CampaignSagaId, SyncStatus } from './types/guide';
import type { NavigationRequest } from './components/ui/tabListNav';

const SyncConflictModal = lazy(() =>
  import('./components/ui/SyncConflictModal').then((m) => ({ default: m.SyncConflictModal })),
);
const CommandPalette = lazy(() =>
  import('./components/ui/CommandPalette').then((m) => ({ default: m.CommandPalette })),
);
const BackupModal = lazy(() =>
  import('./components/ui/BackupModal').then((m) => ({ default: m.BackupModal })),
);
const AuthSyncModal = lazy(() =>
  import('./components/ui/AuthSyncModal').then((m) => ({ default: m.AuthSyncModal })),
);

const CommandHubView = lazy(() =>
  import('./components/views/CommandHubView').then((m) => ({ default: m.CommandHubView })),
);
const StoryCampaignsView = lazy(() =>
  import('./components/views/StoryCampaignsView').then((m) => ({ default: m.StoryCampaignsView })),
);
const EndgameTrialsView = lazy(() =>
  import('./components/views/EndgameTrialsView').then((m) => ({ default: m.EndgameTrialsView })),
);
const ExpeditionsRosterView = lazy(() =>
  import('./components/views/ExpeditionsRosterView').then((m) => ({ default: m.ExpeditionsRosterView })),
);
const BestiaryView = lazy(() =>
  import('./components/views/BestiaryView').then((m) => ({ default: m.BestiaryView })),
);
const ArmoryMateriaView = lazy(() =>
  import('./components/views/ArmoryMateriaView').then((m) => ({ default: m.ArmoryMateriaView })),
);
const AchievementsArchiveView = lazy(() =>
  import('./components/views/AchievementsArchiveView').then((m) => ({ default: m.AchievementsArchiveView })),
);

interface StationItem {
  id: ActiveView;
  code: string;
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const STATIONS: readonly StationItem[] = [
  { id: 'hub', code: 'C0', label: 'Command Hub', shortLabel: 'Hub', icon: LayoutDashboard },
  { id: 'campaigns', code: 'C1', label: 'Story Campaigns', shortLabel: 'Story', icon: BookOpen },
  { id: 'endgame', code: 'C2', label: 'Summons, Towers & Dungeons', shortLabel: 'Endgame', icon: Flame },
  { id: 'expeditions', code: 'C3', label: 'Expeditions & Roster', shortLabel: 'Roster', icon: Compass },
  { id: 'bestiary', code: 'C4', label: 'Bestiary & Boss Matrix', shortLabel: 'Bestiary', icon: ShieldAlert },
  { id: 'armory', code: 'C5', label: 'Armory, Materia & Exchanges', shortLabel: 'Armory', icon: Swords },
  { id: 'achievements', code: 'C6', label: 'Steam Achievements & Archive', shortLabel: 'Steam', icon: Trophy },
];

type OverlayKind = 'none' | 'search' | 'backup' | 'auth';

function getSyncButtonLabel(status: SyncStatus, signedIn: boolean): string {
  if (!signedIn && status === 'local-only') return 'Sync: Local Only';
  if (status === 'synced') return 'Sync: Cloud Active';
  if (status === 'syncing') return 'Sync: Saving…';
  if (status === 'connecting') return 'Sync: Connecting…';
  if (status === 'conflict') return 'Sync: Resolve Conflict';
  if (status === 'error') return 'Sync: Attention Needed';
  return 'Sync: Save & Cloud Sync';
}

export function App() {
  const { state, user, syncStatus, conflict, setTheme, setSpoilerSafe, setActiveSaga } =
    useGuideProgress();
  const [activeView, setActiveView] = useState<ActiveView>('hub');
  const [overlay, setOverlay] = useState<OverlayKind>('none');
  const [pendingNav, setPendingNav] = useState<NavigationRequest | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const skipTriggerRestoreRef = useRef(false);
  const prevModalOpenRef = useRef(false);

  const summary = useMemo(() => getProgressSummary(state.checked), [state.checked]);
  const { theme, spoilerSafe } = state.preferences;

  const effectiveOverlay: OverlayKind = conflict ? 'none' : overlay;
  const isModalOpen = effectiveOverlay !== 'none' || Boolean(conflict);

  const openOverlay = useCallback(
    (kind: Exclude<OverlayKind, 'none'>) => {
      if (isModalOpen) return;
      if (document.activeElement instanceof HTMLElement) {
        lastTriggerRef.current = document.activeElement;
      }
      skipTriggerRestoreRef.current = false;
      setOverlay(kind);
    },
    [isModalOpen],
  );

  const closeOverlay = useCallback(() => {
    setOverlay('none');
  }, []);

  useEffect(() => {
    const prev = prevModalOpenRef.current;
    prevModalOpenRef.current = isModalOpen;
    if (prev && !isModalOpen) {
      if (skipTriggerRestoreRef.current) {
        skipTriggerRestoreRef.current = false;
        return;
      }
      const target = lastTriggerRef.current;
      if (target && document.contains(target)) {
        window.requestAnimationFrame(() => target.focus());
      }
    }
  }, [isModalOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openOverlay('search');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openOverlay]);

  const navigateTo = useCallback(
    (view: ActiveView, anchorId?: string, saga?: CampaignSagaId) => {
      const viewChanged = view !== activeView;
      if (saga) setActiveSaga(saga);
      setActiveView(view);
      if (anchorId) {
        setPendingNav({ view, anchorId, saga, nonce: Date.now() });
      } else {
        setPendingNav(null);
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (viewChanged) {
          window.requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }));
        }
      }
    },
    [activeView, setActiveSaga],
  );

  const handleSearchSelect = useCallback(
    (record: SearchRecord) => {
      skipTriggerRestoreRef.current = true;
      navigateTo(record.targetView, record.targetAnchorId, record.targetSaga);
    },
    [navigateTo],
  );

  const consumeNav = useCallback(() => setPendingNav(null), []);

  const stationBadge = (id: ActiveView): string => {
    switch (id) {
      case 'hub':
        return `${summary.overallPercent}%`;
      case 'campaigns':
        return `${summary.storyDone + summary.charQuestsDone}/${summary.storyTotal + summary.charQuestsTotal}`;
      case 'endgame':
        return `${summary.summonsDone + summary.towersDone + summary.dungeonsDone}/${summary.summonsTotal + summary.towersTotal + summary.dungeonsTotal}`;
      case 'expeditions':
        return `${summary.charactersDone + summary.highwindDone + summary.chocoboDone}/${summary.charactersTotal + summary.highwindTotal + summary.chocoboTotal}`;
      case 'bestiary':
        return 'Bosses';
      case 'armory':
        return 'Loadout';
      case 'achievements':
        return `${summary.achievementsDone}/${summary.achievementsTotal}`;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-deck)] text-[var(--text-primary)]">
      <div inert={isModalOpen}>
      <a
        href="#deck-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-teal)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white dark:focus:text-[#041f1e]"
      >
        Skip to Command Deck content
      </a>

      {/* Top Compact Command Bar + Horizontal Holocron Station Ribbon */}
      <header
        aria-label="Ever Crisis Command Deck Header"
        className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-ribbon)]"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] font-deck text-sm font-bold text-[var(--accent-teal-strong)]"
            >
              EC
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-deck text-base font-bold tracking-tight sm:text-lg">
                  FFVII: Ever Crisis Command Deck
                </span>
                <span className="deck-badge-amber inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                  <Archive className="h-3 w-3" aria-hidden="true" />
                  Ver. 4.0.10 Archive
                </span>
              </div>
              <p className="hidden text-xs text-[var(--text-muted)] sm:block">
                7 Compilation Sagas · {summary.overallDone}/{summary.overallTotal} Tracked ({summary.overallPercent}%)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openOverlay('search')}
              aria-label="Search Ctrl+K — Command Deck"
              className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-3 text-xs font-semibold"
            >
              <Search className="h-4 w-4 text-[var(--accent-defense-strong)]" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Search</span>
              <kbd className="hidden rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] md:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              aria-pressed={spoilerSafe}
              onClick={() => setSpoilerSafe(!spoilerSafe)}
              className={`deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold ${
                spoilerSafe ? 'deck-btn-active' : 'deck-btn-ghost'
              }`}
            >
              {spoilerSafe ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{spoilerSafe ? 'Spoiler-Safe ON' : 'Spoilers Shown'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="deck-btn-ghost deck-touch inline-flex items-center justify-center px-2.5"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent-amber-strong)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-defense-strong)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openOverlay('backup')}
              aria-label="Backup & Restore Progress"
              className="deck-btn-ghost deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => openOverlay('auth')}
              aria-label={getSyncButtonLabel(syncStatus, Boolean(user))}
              className={`deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold ${
                syncStatus === 'synced'
                  ? 'deck-badge-teal rounded-lg'
                  : syncStatus === 'error' || syncStatus === 'conflict'
                    ? 'deck-badge-attack rounded-lg'
                    : 'deck-btn-ghost'
              }`}
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">{getSyncButtonLabel(syncStatus, Boolean(user))}</span>
            </button>
          </div>
        </div>

        {/* Horizontal Segmented Holocron Command Ribbon */}
        <nav
          aria-label="Command Deck Stations"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-3 py-2 sm:px-5 lg:flex-wrap lg:overflow-x-visible">
            {STATIONS.map((station) => {
              const Icon = station.icon;
              const isActive = activeView === station.id;
              return (
                <button
                  key={station.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  title={station.label}
                  onClick={() => navigateTo(station.id)}
                  className={`deck-touch inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold ${
                    isActive ? 'deck-btn-active' : 'deck-btn-ghost'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                  <span className="font-mono text-[11px] opacity-80">{station.code}</span>
                  <span>{station.shortLabel}</span>
                  <span className="rounded bg-[var(--bg-deck)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {stationBadge(station.id)}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main
        id="deck-main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:px-5 sm:py-6"
      >
        <Suspense
          fallback={
            <div className="deck-card p-6 text-sm text-[var(--text-secondary)]">
              Loading Command Deck station…
            </div>
          }
        >
          {activeView === 'hub' && <CommandHubView onNavigate={navigateTo} />}
          {activeView === 'campaigns' && (
            <StoryCampaignsView pendingNav={pendingNav} onConsumeNav={consumeNav} />
          )}
          {activeView === 'endgame' && (
            <EndgameTrialsView pendingNav={pendingNav} onConsumeNav={consumeNav} />
          )}
          {activeView === 'expeditions' && (
            <ExpeditionsRosterView pendingNav={pendingNav} onConsumeNav={consumeNav} />
          )}
          {activeView === 'bestiary' && (
            <BestiaryView pendingNav={pendingNav} onConsumeNav={consumeNav} />
          )}
          {activeView === 'armory' && (
            <ArmoryMateriaView pendingNav={pendingNav} onConsumeNav={consumeNav} />
          )}
          {activeView === 'achievements' && (
            <AchievementsArchiveView
              pendingNav={pendingNav}
              onConsumeNav={consumeNav}
              onNavigate={navigateTo}
            />
          )}
        </Suspense>
      </main>

      <footer className="mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-5 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p>
            Final Fantasy VII: Ever Crisis — Ver. 4.0.10 Complete Archival Command Deck · Offline-first checklist with optional Cloud Sync.
          </p>
          <p className="font-mono">
            Live service closed Oct 6, 2026 (PDT) / Oct 7, 2026 (JST) · All 7 Compilation Sagas preserved.
          </p>
        </div>
      </footer>
      </div>

      <Suspense fallback={null}>
        {effectiveOverlay === 'search' && (
          <CommandPalette
            open
            onClose={closeOverlay}
            spoilerSafe={spoilerSafe}
            onSelectResult={handleSearchSelect}
          />
        )}
        {effectiveOverlay === 'backup' && <BackupModal open onClose={closeOverlay} />}
        {effectiveOverlay === 'auth' && <AuthSyncModal open onClose={closeOverlay} />}
        {conflict && <SyncConflictModal />}
      </Suspense>
    </div>
  );
}
