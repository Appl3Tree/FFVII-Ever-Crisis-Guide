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
  ChevronDown,
  Cloud,
  Download,
  Eye,
  EyeOff,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import {
  PLATINUM_STORY_CHAPTER_IDS,
  PLATINUM_TOWER_IDS,
  STORY_AC_IDS,
  STORY_BC_IDS,
  STORY_CC_IDS,
  STORY_DOC_IDS,
  STORY_FF7_IDS,
  STORY_FS1_IDS,
  STORY_FS2_IDS,
  countChecked,
  getPlaystyleProgressSummary,
  getProgressSummary,
} from './data/progressIds';
import { CompanionModeProvider, useCompanionMode } from './hooks/useCompanionMode';
import { useGuideProgress } from './hooks/useGuideProgress';
import type { SearchRecord } from './lib/search';
import type { ActiveView, CampaignSagaId, SyncStatus } from './types/guide';
import { GameEmblemMark } from './components/ui/GameEmblem';
import {
  ArchiveTrophyIcon,
  BattleTowerIcon,
  ChocoboFeatherIcon,
  HolocronShardIcon,
  OverboostArmoryIcon,
  SigilClusterIcon,
  StoryCampaignIcon,
} from './components/ui/GameIcons';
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
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const STATIONS: readonly StationItem[] = [
  { id: 'hub', label: 'Guide Home', shortLabel: 'Home', icon: HolocronShardIcon },
  { id: 'campaigns', label: 'Story Campaigns', shortLabel: 'Story', icon: StoryCampaignIcon },
  { id: 'endgame', label: 'Summons, Towers & Dungeons', shortLabel: 'Endgame', icon: BattleTowerIcon },
  { id: 'expeditions', label: 'Expeditions & Roster', shortLabel: 'Roster', icon: ChocoboFeatherIcon },
  { id: 'bestiary', label: 'Bestiary & Bosses', shortLabel: 'Bestiary', icon: SigilClusterIcon },
  { id: 'armory', label: 'Armory, Materia & Exchanges', shortLabel: 'Armory', icon: OverboostArmoryIcon },
  { id: 'achievements', label: 'Steam Achievements & Archive', shortLabel: 'Steam', icon: ArchiveTrophyIcon },
];

interface EraStripItem {
  readonly code: string;
  readonly title: string;
  readonly primarySaga: CampaignSagaId;
  readonly matchedSagas: readonly CampaignSagaId[];
  readonly ids: readonly string[];
}

const ERA_CAMPAIGNS: readonly EraStripItem[] = [
  {
    code: 'FFVII',
    title: 'Final Fantasy VII (13 Chapters)',
    primarySaga: 'ff7',
    matchedSagas: ['ff7'],
    ids: STORY_FF7_IDS,
  },
  {
    code: 'CC',
    title: 'Crisis Core -FFVII- (8 Chapters)',
    primarySaga: 'cc',
    matchedSagas: ['cc'],
    ids: STORY_CC_IDS,
  },
  {
    code: 'FS1',
    title: 'The First Soldier Ep. I (8 Chapters)',
    primarySaga: 'fs1',
    matchedSagas: ['fs1'],
    ids: STORY_FS1_IDS,
  },
  {
    code: 'FS2',
    title: 'The First Soldier Ep. II (6 Chapters)',
    primarySaga: 'fs2',
    matchedSagas: ['fs2'],
    ids: STORY_FS2_IDS,
  },
  {
    code: 'AC',
    title: 'Advent Children (1 Chapter)',
    primarySaga: 'ac',
    matchedSagas: ['ac'],
    ids: STORY_AC_IDS,
  },
  {
    code: 'DoC/BC',
    title: 'Dirge of Cerberus (3) & Before Crisis (3) — click again to alternate DoC / BC',
    primarySaga: 'doc',
    matchedSagas: ['doc', 'bc'],
    ids: [...STORY_DOC_IDS, ...STORY_BC_IDS],
  },
];

type OverlayKind = 'none' | 'search' | 'backup' | 'auth';

function getSyncButtonLabel(status: SyncStatus, signedIn: boolean): string {
  if (!signedIn && status === 'local-only') return 'Saved on This Device';
  if (status === 'synced') return 'Cloud Sync Active';
  if (status === 'syncing') return 'Saving to Cloud…';
  if (status === 'connecting') return 'Connecting…';
  if (status === 'conflict') return 'Resolve Sync Conflict';
  if (status === 'error') return 'Sync Needs Attention';
  return 'Cloud Sync';
}

export function App() {
  return (
    <CompanionModeProvider>
      <AppShell />
    </CompanionModeProvider>
  );
}

function AppShell() {
  const { state, user, syncStatus, conflict, setTheme, setSpoilerSafe, setActiveSaga } =
    useGuideProgress();
  const { playstyle } = useCompanionMode();
  const [activeView, setActiveView] = useState<ActiveView>('hub');
  const [overlay, setOverlay] = useState<OverlayKind>('none');
  const [pendingNav, setPendingNav] = useState<NavigationRequest | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const eraMenuRef = useRef<HTMLDetailsElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const skipTriggerRestoreRef = useRef(false);
  const prevModalOpenRef = useRef(false);

  const summary = useMemo(() => getProgressSummary(state.checked), [state.checked]);
  const playstyleSummary = useMemo(
    () => getPlaystyleProgressSummary(state.checked, playstyle, summary),
    [state.checked, playstyle, summary],
  );
  const platinumStoryDone = useMemo(
    () => countChecked(state.checked, PLATINUM_STORY_CHAPTER_IDS),
    [state.checked],
  );
  const platinumTowersDone = useMemo(
    () => countChecked(state.checked, PLATINUM_TOWER_IDS),
    [state.checked],
  );
  const eraProgress = useMemo(
    () =>
      ERA_CAMPAIGNS.map((era) => ({
        ...era,
        done: countChecked(state.checked, era.ids),
        total: era.ids.length,
      })),
    [state.checked],
  );
  const { theme, spoilerSafe, activeSaga } = state.preferences;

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
      if (anchorId || (view === 'campaigns' && saga)) {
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

  const stationBadge = (id: ActiveView): string | null => {
    switch (id) {
      case 'hub':
        return null;
      case 'campaigns':
        if (playstyle === 'platinum') {
          return `${platinumStoryDone}/${PLATINUM_STORY_CHAPTER_IDS.length}`;
        }
        return `${summary.storyDone + summary.charQuestsDone}/${summary.storyTotal + summary.charQuestsTotal}`;
      case 'endgame':
        if (playstyle === 'platinum') {
          return `${platinumTowersDone}/${PLATINUM_TOWER_IDS.length}`;
        }
        return `${summary.summonsDone + summary.towersDone + summary.dungeonsDone}/${summary.summonsTotal + summary.towersTotal + summary.dungeonsTotal}`;
      case 'expeditions':
        return `${summary.charactersDone + summary.highwindDone + summary.chocoboDone}/${summary.charactersTotal + summary.highwindTotal + summary.chocoboTotal}`;
      case 'bestiary':
        return null;
      case 'armory':
        return null;
      case 'achievements':
        return `${summary.achievementsDone}/${summary.achievementsTotal}`;
    }
  };

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      <div inert={isModalOpen}>
        <a
          href="#deck-main"
          className="deck-btn-primary sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:px-4 focus:py-2 focus:text-sm"
        >
          Skip to guide content
        </a>

        <header aria-label="Final Fantasy VII: Ever Crisis Guide Header" className="deck-topbar">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-5">
            <div className="flex min-w-0 flex-1 basis-[12rem] items-center gap-2.5">
              <span className="deck-brand-mark h-10 w-10 shrink-0">
                <GameEmblemMark className="h-9 w-9" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-deck text-base font-bold leading-tight tracking-wide sm:text-lg">
                  FFVII: EVER CRISIS
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                  <span>{playstyleSummary.shortLabel} · </span>
                  <span className="font-mono">{playstyleSummary.done}/{playstyleSummary.total} complete</span>
                </p>
              </div>
            </div>

            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="deck-hub-link inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-3 font-deck text-sm font-semibold"
            >
              <span aria-hidden="true">←</span> All Guides
            </a>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => openOverlay('search')}
                aria-label="Search guide (Ctrl+K)"
                className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-3 text-xs font-semibold"
              >
                <Search className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Search</span>
                <kbd className="deck-inset hidden px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)] md:inline">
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
                <span className="sr-only md:not-sr-only">Hide spoilers</span>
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
                  <Moon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden="true" />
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
                    ? 'deck-btn-active'
                    : syncStatus === 'error' || syncStatus === 'conflict'
                      ? 'deck-badge-amber'
                      : 'deck-btn-ghost'
                }`}
              >
                <Cloud className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">{getSyncButtonLabel(syncStatus, Boolean(user))}</span>
              </button>

              <details ref={eraMenuRef} className="group open:basis-full">
                <summary className="deck-btn-ghost deck-touch inline-flex cursor-pointer list-none items-center gap-1.5 px-3 text-xs font-semibold [&::-webkit-details-marker]:hidden">
                  <StoryCampaignIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  <span className="sr-only min-[360px]:not-sr-only">Sagas</span>
                  <ChevronDown
                    className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <nav
                  aria-label="Compilation Story Campaign Shortcuts"
                  className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2"
                >
                  {eraProgress.map((era) => {
                    const isEraActive = activeView === 'campaigns' && era.matchedSagas.includes(activeSaga);
                    const isComplete = era.done === era.total;
                    const nextSaga: CampaignSagaId =
                      era.matchedSagas.length > 1 && isEraActive && activeSaga === era.matchedSagas[0]
                        ? era.matchedSagas[1]!
                        : era.primarySaga;
                    return (
                      <button
                        key={era.code}
                        type="button"
                        title={era.title}
                        aria-current={isEraActive ? 'true' : undefined}
                        data-complete={isComplete ? 'true' : undefined}
                        onClick={() => {
                          if (eraMenuRef.current) eraMenuRef.current.open = false;
                          navigateTo('campaigns', undefined, nextSaga);
                        }}
                        className="ec-era-chip"
                      >
                        <span className="ec-era-dot" aria-hidden="true" />
                        <span className="font-deck text-xs font-bold tracking-wide">{era.code}</span>
                        {isComplete ? (
                          <span className="font-mono text-[11px] font-semibold text-[var(--accent-safe-strong)]">
                            Clear
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            {era.done}/{era.total}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </details>
            </div>
          </div>
        </header>

        <nav aria-label="Guide Sections" className="deck-sticky-nav sticky top-0 z-30">
          <div className="deck-station-strip mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 py-1 sm:px-5">
            {STATIONS.map((station) => {
              const Icon = station.icon;
              const isActive = activeView === station.id;
              const badge = stationBadge(station.id);
              return (
                <button
                  key={station.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  title={station.label}
                  onClick={() => navigateTo(station.id)}
                  className="deck-station deck-touch"
                >
                  <Icon className="deck-station-icon h-4 w-4" aria-hidden={true} />
                  <span className="font-deck text-sm font-semibold">{station.shortLabel}</span>
                  {badge && <span className="deck-station-readout font-mono text-xs">{badge}</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <main
          id="deck-main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:px-5 sm:py-6"
        >
          <Suspense
            fallback={
              <div className="deck-card p-6 text-sm text-[var(--text-secondary)]">
                Loading guide section…
              </div>
            }
          >
            {activeView === 'hub' && (
              <CommandHubView
                onNavigate={navigateTo}
                pendingNav={pendingNav}
                onConsumeNav={consumeNav}
              />
            )}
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
              Final Fantasy VII: Ever Crisis — Complete Player Archive (Final Update 4.0.10).
            </p>
            <p>
              Guide progress saves on this device. Cloud sync and backup files are optional.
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
