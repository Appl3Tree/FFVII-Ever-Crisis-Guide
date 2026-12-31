import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  ALL_ACHIEVEMENT_IDS,
  ALL_CHARACTER_IDS,
  ALL_CHARACTER_QUEST_IDS,
  ALL_CHOCOBO_REGION_IDS,
  ALL_CRISIS_DUNGEON_IDS,
  ALL_HIGHWIND_RELIC_IDS,
  ALL_STORY_CHAPTER_IDS,
  ALL_SUMMON_IDS,
  ALL_TOWER_IDS,
  ALL_TRACKABLE_IDS,
  getProgressSummary,
  TRACKABLE_ID_SET,
  VALID_NOTE_KEYS as PROGRESS_VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS as PROGRESS_VALID_WATCHPOINT_IDS,
} from '../src/data/progressIds';
import { firebaseEnabled, getFirebaseServices } from '../src/lib/firebase';
import { getValidFirebaseAuthOrigin } from '../src/lib/firebaseAuthDomain';
import { GUIDE_SLUG } from '../src/lib/guideIdentity';
import { cleanSpoilerText, redactSpoilers, safeTitle } from '../src/lib/spoiler';
import {
  ALL_SCOPES,
  AUTH_HINT_KEY,
  buildSyncConflict,
  createDefaultState,
  EXPORT_FORMAT_ID,
  getLocalStorageKey,
  getSyncMetaStorageKey,
  hashPersistedState,
  hasMeaningfulProgress,
  isSafeStorageKey,
  isSameProgress,
  isValidNoteKey,
  isValidPlatform,
  isValidRouteBookmark,
  isValidSaga,
  isValidTrackableId,
  LAST_SYNCED_BASE_KEY,
  MAX_CHECKED_KEYS,
  MAX_IMPORT_BYTES,
  MAX_KEY_LENGTH,
  MAX_NOTE_KEYS,
  MAX_NOTE_LENGTH,
  MAX_REVIEWED_WATCHPOINTS,
  MAX_ROUTE_BOOKMARK_LENGTH,
  mergeStatesWithBase,
  parseAndValidateBackupJson,
  parsePersistedState,
  parseRouteBookmark,
  SAFE_STORAGE_KEY_PATTERN,
  safeSlice,
  sanitizeCheckedMap,
  sanitizeNoteText,
  sanitizePreferences,
  SCHEMA_VERSION,
  serializeBackupJson,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
  toCloudPreferences,
  VALID_NOTE_KEYS,
  VALID_PLATFORMS,
  VALID_SAGAS,
  VALID_WATCHPOINT_IDS,
} from '../src/lib/storage';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../src/lib/textSearch';

const JARGON_PATTERN =
  /firebase|firestore|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b/i;

describe('FFVII Ever Crisis storage, progressIds, 3-way merge, backup validation, firestore.rules, and spoiler redaction', () => {
  it('uses ff7-ever-crisis storage keys and defaults to dark theme, Spoiler-Safe ON, Steam, and ff7 saga', () => {
    expect(GUIDE_SLUG).toBe('ff7-ever-crisis');
    expect(SCHEMA_VERSION).toBe(2);
    expect(MAX_IMPORT_BYTES).toBe(1_048_576);
    expect(MAX_CHECKED_KEYS).toBe(500);
    expect(VALID_NOTE_KEYS.length).toBe(7);
    expect(MAX_NOTE_KEYS).toBe(7);
    expect(STORAGE_KEY).toBe('ff7EverCrisisGuide.state.v2');
    expect(THEME_STORAGE_KEY).toBe('ff7EverCrisisGuide.theme');
    expect(LAST_SYNCED_BASE_KEY).toBe('ff7EverCrisisGuide.lastSyncedBase.v2');
    expect(AUTH_HINT_KEY).toBe('ff7EverCrisisGuide.authHint');
    expect(EXPORT_FORMAT_ID).toBe('ff7-ever-crisis-guide-backup');
    expect(getLocalStorageKey(null)).toBe('ff7EverCrisisGuide.state.v2:guest');
    expect(getLocalStorageKey('abc')).toBe('ff7EverCrisisGuide.state.v2:uid:abc');
    expect(getSyncMetaStorageKey('abc')).toBe('ff7EverCrisisGuide.lastSyncedBase.v2:uid:abc');

    const s = createDefaultState();
    expect(s.schemaVersion).toBe(2);
    expect(s.preferences).toEqual({
      theme: 'dark',
      spoilerSafe: true,
      platform: 'steam',
      activeSaga: 'ff7',
      routeBookmark: '',
      hideCompleted: false,
      activeScopes: [
        'story-campaign',
        'endgame-permanent',
        'expeditions-growth',
        'progression-warning',
        'steam-achievement',
        'archival-note',
      ],
      reviewedWatchpoints: [],
    });
  });

  it('keeps progressIds.ts free of runtime imports and validates all 223 trackable IDs and progress totals', () => {
    const progressSource = fs.readFileSync(
      new URL('../src/data/progressIds.ts', import.meta.url),
      'utf8',
    );
    expect(progressSource).not.toMatch(/^\s*import\s+(?!type\b)/m);

    expect(ALL_STORY_CHAPTER_IDS).toHaveLength(42);
    expect(ALL_CHARACTER_QUEST_IDS).toHaveLength(5);
    expect(ALL_CHARACTER_IDS).toHaveLength(16);
    expect(ALL_SUMMON_IDS).toHaveLength(10);
    expect(ALL_TOWER_IDS).toHaveLength(12);
    expect(ALL_CRISIS_DUNGEON_IDS).toHaveLength(21);
    expect(ALL_HIGHWIND_RELIC_IDS).toHaveLength(14);
    expect(ALL_CHOCOBO_REGION_IDS).toHaveLength(21);
    expect(ALL_ACHIEVEMENT_IDS).toHaveLength(82);

    expect([...VALID_NOTE_KEYS]).toEqual([...PROGRESS_VALID_NOTE_KEYS]);
    expect([...VALID_WATCHPOINT_IDS]).toEqual([...PROGRESS_VALID_WATCHPOINT_IDS]);

    expect(ALL_TRACKABLE_IDS).toHaveLength(223);
    expect(TRACKABLE_ID_SET.size).toBe(223);
    expect(ALL_TRACKABLE_IDS.length).toBeLessThanOrEqual(MAX_CHECKED_KEYS);
    expect(ALL_TRACKABLE_IDS.join(',').length).toBeLessThanOrEqual(16500);
    for (const id of ALL_TRACKABLE_IDS) {
      expect(isSafeStorageKey(id), `unsafe trackable id "${id}"`).toBe(true);
      expect(isValidTrackableId(id), `unrecognized trackable id "${id}"`).toBe(true);
    }

    const empty = getProgressSummary({});
    expect(empty.overallDone).toBe(0);
    expect(empty.overallTotal).toBe(223);
    expect(empty.overallPercent).toBe(0);

    const allChecked: Record<string, true> = {};
    for (const id of ALL_TRACKABLE_IDS) {
      allChecked[id] = true;
    }
    const full = getProgressSummary(allChecked);
    expect(full.overallDone).toBe(223);
    expect(full.overallPercent).toBe(100);
    expect(full.storyDone).toBe(42);
    expect(full.achievementsDone).toBe(82);

    const fullState = parsePersistedState({ checked: allChecked });
    expect(Object.keys(fullState.checked)).toHaveLength(223);
    expect(
      parseAndValidateBackupJson(serializeBackupJson(fullState, GUIDE_SLUG), GUIDE_SLUG),
    ).toEqual(fullState);
  });

  it('sanitizes sagas, platforms, themes, scopes, routeBookmark regex, and cloud preferences round-trip', () => {
    for (const saga of VALID_SAGAS) {
      expect(isValidSaga(saga)).toBe(true);
      expect(sanitizePreferences({ activeSaga: saga }).activeSaga).toBe(saga);
    }
    for (const badSaga of ['ff8', 'remake', 'rebirth', '', null, 1, '__proto__']) {
      expect(isValidSaga(badSaga)).toBe(false);
      expect(sanitizePreferences({ activeSaga: badSaga }).activeSaga).toBe('ff7');
    }

    for (const platform of VALID_PLATFORMS) {
      expect(isValidPlatform(platform)).toBe(true);
      expect(sanitizePreferences({ platform }).platform).toBe(platform);
    }
    for (const badPlatform of ['ps5', 'xbox', 'switch2', 'pc', '', null, 5]) {
      expect(isValidPlatform(badPlatform)).toBe(false);
      expect(sanitizePreferences({ platform: badPlatform }).platform).toBe('steam');
    }

    expect(sanitizePreferences({}).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'holocron' }).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'light' }).theme).toBe('light');

    for (const valid of [
      'ff7:story-ff7-01',
      'ff7:story-ff7-13',
      'cc:story-cc-08',
      'fs1:story-fs1-08',
      'fs2:story-fs2-06',
      'ac:story-ac-01',
      'doc:story-doc-03',
      'bc:story-bc-03',
      'character-quests:cq-01',
      'character-quests:cq-05',
    ]) {
      expect(isValidRouteBookmark(valid)).toBe(true);
      expect(parsePersistedState({ preferences: { routeBookmark: valid } }).preferences.routeBookmark).toBe(
        valid,
      );
      expect(parseRouteBookmark(valid)).not.toBeNull();
    }

    expect(parseRouteBookmark('ff7:story-ff7-13')).toEqual({
      saga: 'ff7',
      entryId: 'story-ff7-13',
    });
    expect(parseRouteBookmark('character-quests:cq-05')).toEqual({
      saga: 'character-quests',
      entryId: 'cq-05',
    });

    const tooLongBookmark = `ff7:story-${'a'.repeat(MAX_ROUTE_BOOKMARK_LENGTH)}`;
    for (const invalid of [
      '',
      'ch-1:step-01',
      'ff7:cq-1',
      'ff7:cq-100',
      'ff7:sum-01',
      'unknown:story-ff7-01',
      'ff7:story-UPPERCASE',
      'ff7:story-../traversal',
      tooLongBookmark,
    ]) {
      expect(isValidRouteBookmark(invalid)).toBe(false);
      expect(
        parsePersistedState({ preferences: { routeBookmark: invalid } }).preferences.routeBookmark,
      ).toBe('');
      expect(parseRouteBookmark(invalid)).toBeNull();
    }

    // Empty routeBookmark is omitted from cloud payload so Firestore rules regex never rejects ''
    const defaultState = createDefaultState();
    const cloudEmpty = toCloudPreferences(defaultState.preferences);
    expect(cloudEmpty).not.toHaveProperty('routeBookmark');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudEmpty }))).toBe(
      hashPersistedState(defaultState),
    );

    const bookmarkedState = parsePersistedState({
      preferences: { routeBookmark: 'fs2:story-fs2-06' },
    });
    const cloudBookmarked = toCloudPreferences(bookmarkedState.preferences);
    expect(cloudBookmarked.routeBookmark).toBe('fs2:story-fs2-06');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudBookmarked }))).toBe(
      hashPersistedState(bookmarkedState),
    );

    // hasMeaningfulProgress detects checked items, notes, watchpoints, AND routeBookmark
    expect(hasMeaningfulProgress(createDefaultState())).toBe(false);
    expect(hasMeaningfulProgress(bookmarkedState)).toBe(true);
    expect(
      hasMeaningfulProgress(
        parsePersistedState({ preferences: { reviewedWatchpoints: ['wp-eos-archive'] } }),
      ),
    ).toBe(true);
  });

  it('keeps all 7 allowlisted scratchpad keys, drops unknown keys, and strips BiDi/control chars cleanly', () => {
    for (const validKey of VALID_NOTE_KEYS) {
      expect(isValidNoteKey(validKey)).toBe(true);
    }
    for (const invalidKey of ['global', 'vr-loadouts', 'walkthrough-notes', 'unknown-notes']) {
      expect(isValidNoteKey(invalidKey)).toBe(false);
    }

    expect(
      sanitizeNoteText('Line 1\n\tLine 2\u202Espoof\u2066iso\u200E\x00\x07 Jenova・SYNTHESIS ✨'),
    ).toBe('Line 1\n\tLine 2spoofiso Jenova・SYNTHESIS ✨');

    const parsed = parsePersistedState({
      notes: {
        'campaign-notes': 'Bring Circle + Diamond sigils\u202E\x00 for EX trials',
        'armory-notes': 'OB6 Bahamut Greatsword + OB10 Murasame',
        'unknown-scratchpad': 'Should be dropped',
        global: 'Dropped non-allowlisted key',
      },
    });
    expect(parsed.notes).toEqual({
      'campaign-notes': 'Bring Circle + Diamond sigils for EX trials',
      'armory-notes': 'OB6 Bahamut Greatsword + OB10 Murasame',
    });

    const imported = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['story-ff7-01'],
        notes: {
          'endgame-notes': 'Tower B100\u202E cleared\x07',
          'legacy-unknown-key': 'Dropped safely on import',
        },
      }),
      GUIDE_SLUG,
    );
    expect(imported.notes).toEqual({ 'endgame-notes': 'Tower B100 cleared' });
  });

  it('performs 3-way mergeStatesWithBase preserving offline deletions and proportional surrogate-safe note merging', () => {
    const base = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true, 'twr-mf-50': true },
      notes: { 'hub-notes': 'Base hub note', 'endgame-notes': 'Delete offline on A' },
      preferences: {
        platform: 'steam',
        activeSaga: 'ff7',
        routeBookmark: 'ff7:story-ff7-05',
        activeScopes: ['story-campaign', 'endgame-permanent'],
        reviewedWatchpoints: ['wp-eos-archive', 'wp-bridge-link', 'wp-dungeon-keys'],
      },
    });
    // Device A unchecks sum-01, deletes endgame-notes, un-reviews wp-bridge-link, adds ach-01 & wp-weapon-parts
    const deviceA = parsePersistedState({
      checked: { 'story-ff7-01': true, 'twr-mf-50': true, 'ach-01': true },
      notes: { 'hub-notes': 'Base hub note' },
      preferences: {
        platform: 'steam',
        activeSaga: 'ff7',
        routeBookmark: 'ff7:story-ff7-05',
        activeScopes: ['story-campaign', 'endgame-permanent'],
        reviewedWatchpoints: ['wp-eos-archive', 'wp-dungeon-keys', 'wp-weapon-parts'],
      },
    });
    // Device B unchecks twr-mf-50, edits hub-notes, switches platform/saga/bookmark/scopes, un-reviews wp-dungeon-keys, adds cd-21 & wp-chocobo-75
    const deviceB = parsePersistedState({
      checked: { 'story-ff7-01': true, 'sum-01': true, 'cd-21': true },
      notes: { 'hub-notes': 'Updated on B', 'endgame-notes': 'Delete offline on A' },
      preferences: {
        platform: 'ios',
        activeSaga: 'fs2',
        routeBookmark: 'fs2:story-fs2-06',
        activeScopes: ['story-campaign', 'steam-achievement'],
        reviewedWatchpoints: ['wp-eos-archive', 'wp-bridge-link', 'wp-chocobo-75'],
      },
    });

    expect(isSameProgress(deviceA, deviceB)).toBe(false);
    const conflict = buildSyncConflict(deviceA, deviceB);
    expect(conflict.addedLocalIds).toEqual(['ach-01', 'twr-mf-50']);
    expect(conflict.addedCloudIds).toEqual(['cd-21', 'sum-01']);
    expect(conflict.differingNoteKeys).toEqual(['endgame-notes', 'hub-notes']);
    expect(conflict.differingWatchpointIds).toEqual([
      'wp-bridge-link',
      'wp-chocobo-75',
      'wp-dungeon-keys',
      'wp-weapon-parts',
    ]);

    const merged = mergeStatesWithBase(deviceA, deviceB, base);
    expect(Object.keys(merged.checked).sort()).toEqual(['ach-01', 'cd-21', 'story-ff7-01']);
    expect(merged.notes).toEqual({ 'hub-notes': 'Updated on B' });
    expect(merged.preferences.platform).toBe('ios');
    expect(merged.preferences.activeSaga).toBe('fs2');
    expect(merged.preferences.routeBookmark).toBe('fs2:story-fs2-06');
    expect(merged.preferences.activeScopes).toEqual(['story-campaign', 'steam-achievement']);
    expect(merged.preferences.reviewedWatchpoints).toEqual([
      'wp-chocobo-75',
      'wp-eos-archive',
      'wp-weapon-parts',
    ]);

    // Proportional long note merge without splitting surrogate pairs
    const longMerged = mergeStatesWithBase(
      parsePersistedState({ notes: { 'armory-notes': 'A'.repeat(MAX_NOTE_LENGTH) } }),
      parsePersistedState({ notes: { 'armory-notes': 'B'.repeat(MAX_NOTE_LENGTH) } }),
    );
    expect(longMerged.notes['armory-notes']!.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    expect(longMerged.notes['armory-notes']).toContain('AAA');
    expect(longMerged.notes['armory-notes']).toContain('[Cloud]: BBB');

    const emojiMerged = mergeStatesWithBase(
      parsePersistedState({ notes: { 'hub-notes': '✨'.repeat(1500) } }),
      parsePersistedState({ notes: { 'hub-notes': '💎'.repeat(1500) } }),
    );
    const val = emojiMerged.notes['hub-notes']!;
    expect(val.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    for (let i = 0; i < val.length; i += 1) {
      const code = val.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = val.charCodeAt(i + 1);
        expect(next >= 0xdc00 && next <= 0xdfff).toBe(true);
      }
    }
  });

  it('round-trips valid backups and enforces the 1 MB byte limit, slug, format, counts, and plain-English errors', () => {
    const state = parsePersistedState({
      checked: {
        'story-ff7-13': true,
        'cq-05': true,
        'sum-10': true,
        'twr-mf-100': true,
        'ach-82': true,
      },
      notes: { 'endgame-notes': 'Cleared Sealed Tower B100 and all 6 Weapon Colosseums' },
      preferences: {
        theme: 'light',
        spoilerSafe: false,
        platform: 'android',
        activeSaga: 'bc',
        routeBookmark: 'bc:story-bc-03',
        hideCompleted: true,
        activeScopes: ['story-campaign', 'endgame-permanent'],
        reviewedWatchpoints: ['wp-eos-archive', 'wp-chocobo-75'],
      },
    });
    const payload = serializeBackupJson(state, GUIDE_SLUG);
    expect(parseAndValidateBackupJson(payload, GUIDE_SLUG)).toEqual(state);

    const errorPayloads: readonly [string, string][] = [
      ['', 'empty'],
      ['x'.repeat(MAX_IMPORT_BYTES + 1), 'char fast-path oversize'],
      ['界'.repeat(400_000), 'utf-8 byte oversize'],
      ['{not-valid', 'malformed'],
      ['[]', 'non-object root'],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: 'ff7-rebirth',
          schemaVersion: 2,
          checked: [],
        }),
        'wrong slug',
      ],
      [
        JSON.stringify({
          format: 'unknown-format-xyz',
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
        }),
        'wrong format',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 99,
          checked: [],
        }),
        'wrong schema version',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: Array.from({ length: MAX_CHECKED_KEYS + 1 }, (_, i) => `item-${i}`),
        }),
        'too many checked items',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: Object.fromEntries(
            Array.from({ length: MAX_NOTE_KEYS + 1 }, (_, i) => [`note-${i}`, 'hi']),
          ),
        }),
        'too many notes',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: { 'secret-note-key-xyz': 'a'.repeat(MAX_NOTE_LENGTH + 1) },
        }),
        'oversize note',
      ],
    ];

    for (const [badInput, label] of errorPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(badInput, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught, `expected error for ${label}`).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
      expect(caught!.message).not.toContain('secret-note-key-xyz');
      expect(caught!.message).not.toContain('ff7-rebirth');
      expect(caught!.message).not.toContain('unknown-format-xyz');
    }
  });

  it('blocks prototype pollution, unsafe keys, non-allowlisted IDs, and stays in lockstep with firestore.rules', () => {
    expect(MAX_KEY_LENGTH).toBe(32);
    for (const protoKey of [
      '__proto__',
      '__PROTO__',
      'constructor',
      'Constructor',
      'prototype',
      'PROTOTYPE',
      'toString',
      'TOSTRING',
      'hasOwnProperty',
      '__custom__',
    ]) {
      expect(isSafeStorageKey(protoKey)).toBe(false);
    }

    for (const unsafeKey of [
      'A',
      'Story-ff7-01',
      'a'.repeat(33),
      'story-\u202E01',
      'story-01\x00',
      'story 01',
      '../traversal',
      '-leading-dash',
      '_leading_underscore',
    ]) {
      expect(isSafeStorageKey(unsafeKey)).toBe(false);
    }

    const key32 = 'k'.repeat(32);
    expect(isValidTrackableId('story-ff7-13')).toBe(true);
    expect(isValidTrackableId('ach-82')).toBe(true);
    expect(isValidTrackableId('ach-83')).toBe(false);
    expect(isValidTrackableId('story-ff7-14')).toBe(false);
    expect(isValidTrackableId(key32)).toBe(false);
    expect(
      sanitizeCheckedMap({
        'story-ff7-01': true,
        [key32]: true,
        'Story-ff7-01': true,
      }),
    ).toEqual({ 'story-ff7-01': true });

    // Unknown IDs cannot consume real progress slots on backup import
    const craftedBackup = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [
          'story-ff7-01',
          ...Array.from({ length: MAX_CHECKED_KEYS - 1 }, (_, i) => `bogus-${i + 1}`),
        ],
      }),
      GUIDE_SLUG,
    );
    expect(craftedBackup.checked).toEqual({ 'story-ff7-01': true });

    const pollutedPayloads = [
      `{"__proto__":{"polluted":1},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[]}`,
      `{"Constructor":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[]}`,
      `{"prototype":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[]}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":{"__proto__":true}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[],"notes":{"__proto__":"bad"}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[],"preferences":{"__proto__":{"polluted":true}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-ever-crisis","schemaVersion":2,"checked":[],"preferences":{"Constructor":{}}}`,
    ];

    for (const raw of pollutedPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(raw, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(/__proto__|constructor|prototype/i);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
    }

    // Static lockstep parity & bounds verification against firestore.rules
    const rulesText = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    const atom = SAFE_STORAGE_KEY_PATTERN.source.slice(1, -1);
    expect(rulesText).toMatch(/WARNING:\s+NEVER\s+deploy\s+or\s+paste/i);
    expect(rulesText).toContain('match /users/{userId}/guides/ff7-ever-crisis');
    expect(rulesText).toContain('allow get, delete: if owns(userId);');
    expect(rulesText).toContain('allow create, update: if owns(userId) && validFf7EverCrisisDoc();');
    expect(rulesText).toContain('allow read, write: if false;');
    expect(rulesText).toContain("data.guideSlug == 'ff7-ever-crisis'");
    expect(rulesText).toContain('data.schemaVersion == 2');
    expect(rulesText).toContain('data.updatedAt == request.time');
    expect(rulesText).toContain(`c.size() <= ${MAX_CHECKED_KEYS}`);
    expect(rulesText).toContain('joined.size() <= 16500');
    expect(rulesText).toContain(`joined.matches('^${atom}(,${atom})*$')`);
    expect(rulesText).toContain(`n.size() <= ${VALID_NOTE_KEYS.length}`);
    expect(rulesText).toContain(`p.routeBookmark.size() <= ${MAX_ROUTE_BOOKMARK_LENGTH}`);
    expect(rulesText).toContain(
      "p.routeBookmark.matches('^(?:ff7|cc|fs1|fs2|ac|doc|bc|character-quests):(?:story-[a-z0-9-]+|cq-[0-9]{2})$')",
    );
    expect(rulesText).toContain("p.platform in ['steam', 'ios', 'android']");
    for (const saga of VALID_SAGAS) {
      expect(rulesText).toContain(`'${saga}'`);
    }
    for (const scope of ALL_SCOPES) {
      expect(rulesText).toContain(`'${scope}'`);
    }
    for (const noteKey of VALID_NOTE_KEYS) {
      expect(rulesText).toContain(`'${noteKey}'`);
      expect(rulesText).toContain(`validNote(n, '${noteKey}')`);
    }
    for (const wpId of VALID_WATCHPOINT_IDS) {
      expect(rulesText).toContain(`'${wpId}'`);
    }
    expect(VALID_WATCHPOINT_IDS.length).toBe(MAX_REVIEWED_WATCHPOINTS);
  });

  it('redacts all 21 Compilation plot twists and spoiler bosses while keeping Young Sephiroth and warnings intact', () => {
    const sample =
      "After the Sector 7 Plate collapse and President Shinra's murder, survive Cait Sith's betrayal, Jenova-LIFE, Aerith's death, Jenova・DEATH, the true Nibelheim memory, Hojo's confession, Jenova・SYNTHESIS, Bizarro-Sephiroth, and Safer-Sephiroth. In Crisis Core, witness Angeal's death and Zack's last stand (Zack's death). In First Soldier, defeat Shadow Sephiroth and Revenant Mother Alissa, plus unlock Sephiroth (Original). In Dirge of Cerberus, face Weiss the Immaculate and Omega Weapon. In Before Crisis, uncover Rufus revealed as the traitor, Verdot's daughter, and Zirconiade. Safe terms: Young Sephiroth, Cloud, Zack, Glenn, Matt, Lucia, Command Stance, Dungeon Keys, Red Crystals.";

    const redacted = redactSpoilers(sample, true);
    expect(cleanSpoilerText(sample, true)).toBe(redacted);
    // Idempotency check
    expect(redactSpoilers(redacted, true)).toBe(redacted);

    expect(redacted).toContain('a major Sector 7 disaster');
    expect(redacted).toContain('the Shinra Building top-floor incident');
    expect(redacted).toContain('a mid-game party twist');
    expect(redacted).toContain('Forgotten Capital Boss');
    expect(redacted).toContain('a major Forgotten Capital tragedy');
    expect(redacted).toContain('Whirlwind Maze Boss');
    expect(redacted).toContain('the hidden Nibelheim truth');
    expect(redacted).toContain('a late-Midgar revelation');
    expect(redacted).toContain('Northern Cave Jenova Boss');
    expect(redacted).toContain('Northern Cave Penultimate Boss');
    expect(redacted).toContain('Final Northern Cave Boss');
    expect(redacted).toContain('the Modeoheim tragedy');
    expect(redacted).toContain('the final Crisis Core battle (the final Crisis Core battle)');
    expect(redacted).toContain('Igara Final Illusion');
    expect(redacted).toContain('Episode II Final Boss');
    expect(redacted).toContain('2nd Anniversary Secret Character');
    expect(redacted).toContain('Deepground Final Commander');
    expect(redacted).toContain('Dirge Final Boss');
    expect(redacted).toContain('a hidden Shinra betrayal');
    expect(redacted).toContain('a secret Avalanche connection');
    expect(redacted).toContain('Before Crisis Final Boss');

    // Safe terms preserved verbatim
    expect(redacted).toContain(
      'Safe terms: Young Sephiroth, Cloud, Zack, Glenn, Matt, Lucia, Command Stance, Dungeon Keys, Red Crystals.',
    );

    // Hyphen/middot/curly-apostrophe/possessive variants
    expect(
      redactSpoilers(
        "Jenova-SYNTHESIS's countdown, Jenova-DEATH, Jenova・LIFE, Aerith’s death, Sephiroth (Original)'s kit, and Sephiroth (Original)",
        true,
      ),
    ).toBe(
      "Northern Cave Jenova Boss's countdown, Whirlwind Maze Boss, Forgotten Capital Boss, a major Forgotten Capital tragedy, 2nd Anniversary Secret Character's kit, and 2nd Anniversary Secret Character",
    );

    expect(safeTitle('Safer-Sephiroth', undefined, true)).toBe('Final Northern Cave Boss');
    expect(safeTitle('Safer-Sephiroth', 'Northern Cave Final Encounter', true)).toBe(
      'Northern Cave Final Encounter',
    );
    expect(safeTitle('Safer-Sephiroth', 'Northern Cave Final Encounter', false)).toBe(
      'Safer-Sephiroth',
    );
    expect(
      redactSpoilers("Sephiroth Reborn's Flame Buildup and Safer Sephiroth's Super Nova", true),
    ).toBe("Northern Cave Penultimate Boss's Flame Buildup and Final Northern Cave Boss's Finale Ultimate Attack");
    expect(redactSpoilers(sample, false)).toBe(sample);
  });

  it('folds search queries with diacritics, quotes, and katakana middle dots cleanly', () => {
    const folded = foldSearch("Jenova・SYNTHESIS & Zack's Bizarro-Sephiroth");
    expect(folded).toBe('jenova synthesis & zacks bizarro sephiroth');
    const tokens = tokenizeQuery('  Jenova  SYNTHESIS  ');
    expect(tokens).toEqual(['jenova', 'synthesis']);
    expect(matchesFoldedTokens(folded, tokens)).toBe(true);
    expect(matchesFoldedTokens(folded, ['zircon'])).toBe(false);
    expect(matchesFoldedTokens(folded, [])).toBe(true);
  });

  it('truncates UTF-16 surrogate pairs cleanly in safeSlice and sanitizeNoteText', () => {
    const emoji = '😀';
    expect(safeSlice(emoji, 0)).toBe('');
    expect(safeSlice(emoji, 1)).toBe('');
    expect(safeSlice(emoji, 2)).toBe(emoji);

    const boundaryInput = `${'a'.repeat(MAX_NOTE_LENGTH - 1)}${emoji}`;
    const sliced = safeSlice(boundaryInput, MAX_NOTE_LENGTH);
    expect(sliced).toBe('a'.repeat(MAX_NOTE_LENGTH - 1));
    const sanitized = sanitizeNoteText(`\u0000\u202E${boundaryInput}`);
    expect(sanitized).toBe('a'.repeat(MAX_NOTE_LENGTH - 1));
  });

  it('validates Firebase auth domains and disables cloud sync without valid env config or matching guide slug', async () => {
    expect(getValidFirebaseAuthOrigin('ff-guides.firebaseapp.com')).toBe(
      'https://ff-guides.firebaseapp.com',
    );
    for (const bad of [
      '',
      'localhost',
      'https://ff-guides.firebaseapp.com',
      'ff-guides.firebaseapp.com/path',
      'ff-guides.firebaseapp.com:443',
      '-bad.firebaseapp.com',
    ]) {
      expect(getValidFirebaseAuthOrigin(bad)).toBeNull();
    }

    expect(firebaseEnabled).toBe(false);
    expect(await getFirebaseServices()).toBeNull();

    vi.stubEnv('VITE_FIREBASE_API_KEY', 'fixture');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'evercrisis.example');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'fixture');
    vi.stubEnv('VITE_FIREBASE_APP_ID', 'fixture');
    try {
      for (const [slug, expected] of [['ff7-rebirth', false], [' ff7-ever-crisis ', true]] as const) {
        vi.resetModules();
        vi.stubEnv('VITE_GUIDE_SLUG', slug);
        // Dynamic import intentionally exercises module-load env evaluation after vi.resetModules().
        expect((await import('../src/lib/firebase')).firebaseEnabled).toBe(expected);
      }
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
