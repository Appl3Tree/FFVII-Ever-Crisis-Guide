// Final Fantasy VII: Ever Crisis spoiler redaction rules.
// Protects late-game Compilation plot twists, secret characters, and finale bosses across
// all 7 Story Campaigns when spoilerSafe === true, while preserving core playable roster
// (including Young Sephiroth), permanent progression warnings, and account-trap alerts.
const SPOILER_REPLACEMENTS: readonly [RegExp, string][] = [
  [
    /\bElfe\s+is\s+uncovered\s+as\s+Verdot['’]s\s+daughter\s+carrying\s+embedded\s+Summon\s+Materia\b/gi,
    'a hidden Avalanche Materia secret surfaces',
  ],
  [
    /\bAwakening\s+from\s+a\s+three-year\s+coma,\s+Aphromia\s+and\s+the\s+Turks\s+defy\s+Shinra\s+to\s+save\s+Verdot\s+and\s+Elfe\b/gi,
    'Returning after a long hiatus, Aphromia and the Turks launch their final stand',
  ],
  [
    /\bFour\s+years\s+after\s+Nibelheim,\s+Zack\s+breaks\s+free\s+from\s+Hojo['’]s\s+tubes\s+with\s+a\s+mako-poisoned\s+Cloud\b/gi,
    'Following the Nibelheim incident, Zack escapes confinement with an injured comrade',
  ],
  [
    /\bplunging\s+Cloud\s+and\s+Tifa\s+into\s+the\s+Lifestream\s+where\s+Tifa\s+reconstructs\s+Cloud['’]s\s+real\s+past\b/gi,
    'triggering a pivotal Mideel crisis and hidden-past sequence',
  ],
  [
    /\bshatters\s+Cloud['’]s\s+mind,\s+the\s+Weapons\s+awaken,\s+and\s+Meteor\s+is\s+summoned\b/gi,
    'triggers a catastrophic Northern Crater turning point',
  ],
  [
    /\bsharing\s+Hojo['’]s\s+treasured\s+photograph\s+of\s+["“]Jenova["”]\s*\(actually\s+Lucrecia\)/gi,
    'sharing a treasured personal photograph tied to his origins',
  ],
  [
    /\bculminating\s+in\s+Sephiroth\s+burning\s+the\s+village\s+and\s+the\s+reactor\s+duel\b/gi,
    'culminating in the Nibelheim incident and reactor showdown',
  ],
  [
    /\bRestore\s+Cloud['’]s\s+identity\s+in\s+the\s+Lifestream\s+sequence\b/gi,
    'Complete the Mideel crisis sequence',
  ],
  [
    /\bthe\s+tribunal\s+and\s+defection\s+of\s+Glenn,\s+Matt,\s+and\s+Lucia\b/gi,
    "a haunting memory of Team Glenn's crisis",
  ],
  [
    /\bbreaks\s+Glenn['’]s\s+trust\s+in\s+Young\s+Sephiroth\s+forever\b/gi,
    "permanently fractures Team Glenn's trust",
  ],
  [
    /\band\s+the\s+inheritance\s+of\s+the\s+Buster\s+Sword\b/gi,
    'and a pivotal Modeoheim turning point',
  ],
  [
    /\bHollander['’]s\s+Angeal\s+Copy\s+form\b/gi,
    'a mutated Gongaga opponent',
  ],
  [
    /\bZack['’]s\s+last\s+stand\s+and\s+Zack['’]s\s+death\b/gi,
    'the final Crisis Core battle',
  ],
  [
    /\bCannot\s+share\s+exclusive\s+weapons\s+or\s+gear\s+with\s+Young\s+Sephiroth\b/gi,
    'Cannot share exclusive weapons or gear with a paired First Soldier Attacker',
  ],
  [
    /\bcannot\s+share\s+weapons,\s+gear,\s+or\s+party\s+slots\s+with\s+Young\s+Sephiroth\b/gi,
    'cannot share weapons, gear, or Solo party slots with a paired First Soldier Attacker',
  ],
  [
    /\bcannot\s+share\s+exclusive\s+weapons\s+or\s+gear\s+with\s+Young\s+Sephiroth\b/gi,
    'cannot share exclusive weapons or gear with a paired First Soldier Attacker',
  ],
  [/\bRufus\s+(?:is\s+)?revealed\s+as\s+the\s+traitor\b/gi, 'a hidden Shinra betrayal'],
  [/\bPresident\s+Shinra['’]s\s+murder\b/gi, 'the Shinra Building top-floor incident'],
  [/\bthe\s+Sector\s+7\s+Plate\s+collapse\b/gi, 'a major Sector 7 disaster'],
  [/\bSector\s+7\s+Plate\s+collapse\b/gi, 'a major Sector 7 disaster'],
  [/\bRevenant\s+Mother\s+Alissa['’]s\b/gi, "Episode II Final Boss's"],
  [/\bRevenant\s+Mother\s+Alissa\b/gi, 'Episode II Final Boss'],
  [/\bSephiroth\s*\(\s*Original\s*\)['’]s\b/gi, "2nd Anniversary Secret Character's"],
  [/\bSephiroth\s*\(\s*Original\s*\)/gi, '2nd Anniversary Secret Character'],
  [/\btrue\s+Nibelheim\s+memory\b/gi, 'the hidden Nibelheim truth'],
  [/\bWeiss\s+the\s+Immaculate['’]s\b/gi, "Deepground Final Commander's"],
  [/\bWeiss\s+the\s+Immaculate\b/gi, 'Deepground Final Commander'],
  [/\bCait\s+Sith['’]s\s+betrayal\b/gi, 'a mid-game party twist'],
  [/\bBizarro[-\s–—·•・]+Sephiroth['’]s\b/gi, "Northern Cave Penultimate Boss's"],
  [/\bBizarro[-\s–—·•・]+Sephiroth\b/gi, 'Northern Cave Penultimate Boss'],
  [/\bSephiroth\s+Reborn['’]s\b/gi, "Northern Cave Penultimate Boss's"],
  [/\bSephiroth\s+Reborn\b/gi, 'Northern Cave Penultimate Boss'],
  [/\bZack['’]s\s+last\s+stand\b/gi, 'the final Crisis Core battle'],
  [/\bVerdot['’]s\s+daughter\b/gi, 'a secret Avalanche connection'],
  [/\bHojo['’]s\s+confession\b/gi, 'a late-Midgar revelation'],
  [/\bJenova[-\s–—·•・]+SYNTHESIS['’]s\b/gi, "Northern Cave Jenova Boss's"],
  [/\bJenova[-\s–—·•・]+SYNTHESIS\b/gi, 'Northern Cave Jenova Boss'],
  [/\bShadow\s+Sephiroth\s*&\s*Shadow\s+Angeal\b/gi, 'Igara Final Illusion'],
  [/\bShadow\s+Sephiroth['’]s\b/gi, "Igara Final Illusion's"],
  [/\bShadow\s+Sephiroth\b/gi, 'Igara Final Illusion'],
  [/\bShadow\s+Angeal\b/gi, 'paired Igara illusion'],
  [/\billusory\s+Angeal\b/gi, 'paired Igara illusion'],
  [/\bSafer[-\s–—·•・]+Sephiroth['’]s\b/gi, "Final Northern Cave Boss's"],
  [/\bSafer[-\s–—·•・]+Sephiroth\b/gi, 'Final Northern Cave Boss'],
  [/\bAngeal\s+Penance['’]s\b/gi, "Modeoheim Finale Boss's"],
  [/\bAngeal\s+Penance\b/gi, 'Modeoheim Finale Boss'],
  [/\bGenesis\s+Avatar['’]s\b/gi, "Banora Underground Boss's"],
  [/\bGenesis\s+Avatar\b/gi, 'Banora Underground Boss'],
  [/\bHeretic\s+Hojo['’]s\b/gi, "Sister Ray Boss's"],
  [/\bHeretic\s+Hojo\b/gi, 'Sister Ray Boss'],
  [/\bNero\s+the\s+Sable['’]s\b/gi, "Deepground Sable Commander's"],
  [/\bNero\s+the\s+Sable\b/gi, 'Deepground Sable Commander'],
  [/\bHeartless\s+Angel\s*(?:->|→)\s*Supernova\b/gi, 'finale HP-drop into ultimate burst'],
  [/\bHeartless\s+Angel\b/gi, '1-HP Finale Burst'],
  [/\bSafer\s+Flare\b/gi, 'Finale Flare'],
  [/\bSuper\s*Nova\b/gi, 'Finale Ultimate Attack'],
  [/\brematch\s+against\s+Sephiroth\b/gi, 'climactic finale duel'],
  [/\bshowdown\s+against\s+Sephiroth\b/gi, 'climactic finale duel'],
  [/\bVincent\s+unleashes\s+Chaos\b/gi, 'Vincent unleashes his ultimate power'],
  [/\bMasamune\s*&\s*Kotetsu\b/gi, 'signature 5-star launch gifts'],
  [/\bOctaslash\b/gi, 'Signature Finale Slash'],
  [/\bOmnislash\b/gi, 'FFVII Finale Limit Break'],
  [/\bAngeal['’]s\s+death\b/gi, 'the Modeoheim tragedy'],
  [/\bAerith['’]s\s+death\b/gi, 'a major Forgotten Capital tragedy'],
  [/\bJenova[-\s–—·•・]+DEATH['’]s\b/gi, "Whirlwind Maze Boss's"],
  [/\bJenova[-\s–—·•・]+DEATH\b/gi, 'Whirlwind Maze Boss'],
  [/\bOmega\s+Weapon['’]s\b/gi, "Dirge Final Boss's"],
  [/\bOmega\s+Weapon\b/gi, 'Dirge Final Boss'],
  [/\bZack['’]s\s+death\b/gi, 'the final Crisis Core battle'],
  [/\bJenova[-\s–—·•・]+LIFE['’]s\b/gi, "Forgotten Capital Boss's"],
  [/\bJenova[-\s–—·•・]+LIFE\b/gi, 'Forgotten Capital Boss'],
  [/\bZirconiade['’]s\b/gi, "Before Crisis Final Boss's"],
  [/\bZirconiade\b/gi, 'Before Crisis Final Boss'],
];

export function redactSpoilers(text: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return text;
  let out = text;
  for (const [pattern, replacement] of SPOILER_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function cleanSpoilerText(text: string, spoilerSafe: boolean): string {
  return redactSpoilers(text, spoilerSafe);
}

export function safeTitle(
  realTitle: string,
  spoilerSafeTitle: string | undefined,
  spoilerSafe: boolean,
): string {
  if (!spoilerSafe) return realTitle;
  return spoilerSafeTitle ? redactSpoilers(spoilerSafeTitle, true) : redactSpoilers(realTitle, true);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollElementIntoView(el: HTMLElement | null): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

export function scrollAndFocusElement(id: string): void {
  if (typeof document === 'undefined' || !id) return;
  scrollElementIntoView(document.getElementById(id));
}
