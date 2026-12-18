/**
 * ASTRALIS: MASTER SAGA CANON & FUTURE-AI NARRATIVE BIBLE
 *
 * This module stores the complete narrative architecture for the entire Light and Dark Saga
 * so future AI and developers extending Acts II through VII+ share one unified canon.
 *
 * Core Narrative Rules:
 * 1. Dual-Sided World: Astralis has two mirrored planes. The Light Continents sit on top
 *    (Water, Earth, Air, Fire, plus sovereign Vaelor and Solis-Aurelia). Directly beneath
 *    lies the inverted Dark World (Blight, Decay, Void, Ash).
 * 2. Chaos Stays Hidden Early: In Prologue and Act I, characters only witness the surface
 *    crack (an unnamed third party using unfamiliar violet energy behind the Demon War).
 *    Never casually name the 3 Gods of Chaos or 12 Harbingers during Act I dialogue.
 * 3. Gear-Agnostic Protagonist: The Vanguard's dialogue never hardcodes specific weapons
 *    or armor pieces because player gear changes dynamically.
 */

export interface ElementMirrorPair {
  lightElement: 'Water' | 'Earth' | 'Air' | 'Fire';
  darkCounterpart: 'Blight' | 'Decay' | 'Void' | 'Ash';
  lightContinent: string;
  thematicContrast: string;
}

export const ELEMENT_MIRRORS: ElementMirrorPair[] = [
  {
    lightElement: 'Water',
    darkCounterpart: 'Blight',
    lightContinent: 'Pelagos',
    thematicContrast: 'Living flow and clean tides vs. stagnant rot and toxic rime.',
  },
  {
    lightElement: 'Earth',
    darkCounterpart: 'Decay',
    lightContinent: 'Terravora',
    thematicContrast: 'Enduring stone and forged masonry vs. crumbling bedrock and rust.',
  },
  {
    lightElement: 'Air',
    darkCounterpart: 'Void',
    lightContinent: 'Aetheris',
    thematicContrast: 'Open breath and sky currents vs. suffocating vacuum and silence.',
  },
  {
    lightElement: 'Fire',
    darkCounterpart: 'Ash',
    lightContinent: 'Pyrothar',
    thematicContrast: 'Warmth and crucible flame vs. spent cinder and scorched ruin.',
  },
];

export interface SagaActPlan {
  id: string;
  actNumber: number;
  sagaHalf: 'light_world' | 'dark_world';
  continent: string;
  title: string;
  chaosRevealStage: string;
  demonGeneralsPresent: string[];
  harbingersPresent: string[];
  summary: string;
}

export const FULL_SAGA_ROADMAP: SagaActPlan[] = [
  {
    id: 'prologue',
    actNumber: 0,
    sagaHalf: 'light_world',
    continent: 'Valenport (Pelagos)',
    title: 'The Last Bastion',
    chaosRevealStage:
      'Zero Chaos knowledge. Looks purely like a Demon siege, except a human guild factor is bribed in clean silver by an unknown courier in a grey coat and cracked white mask.',
    demonGeneralsPresent: ['None directly (Vanguard fleet led by The Siegebreaker)'],
    harbingersPresent: ['Malakor (mentioned in passing via Orlov, identity unknown)'],
    summary:
      'Repel the Blight-Fleet at Valenport Port, expose internal market betrayal, ring the Courtyard bell, and launch the counter-expedition across Pelagos.',
  },
  {
    id: 'act_1',
    actNumber: 1,
    sagaHalf: 'light_world',
    continent: 'Pelagos (Water & Ice)',
    title: 'Enemy At The Gates',
    chaosRevealStage:
      'Surface crack only. Two Demon Generals fail to coordinate, Pyra tries to barricade Solstice Bay against something beneath the waves, Vesper sees her lantern turn violet, Thalassa is slain, and Malakor flees east to Terravora.',
    demonGeneralsPresent: ['Valkor, Marshal of the Rimeblight', 'Pyra, Cinder Warlord'],
    harbingersPresent: ['Thalassa (Slain)', 'Malakor (Escapes east to Terravora)'],
    summary:
      'Liberate Mistwatch, Reef Trade City, Glass-Tide Cathedral, Frostcrown/Obsidian Eclipse Citadel, Redhand Fortress, and Solstice Harbor before defeating Thalassa at the Black Bay.',
  },
  {
    id: 'act_2',
    actNumber: 2,
    sagaHalf: 'light_world',
    continent: 'Terravora (Earth)',
    title: 'Shattered Sunforge',
    chaosRevealStage:
      'Named shadow circle. Tracking Malakor through Terravora proves masked agents form an organized network ("Harbingers") draining elemental pillars beneath both warring armies.',
    demonGeneralsPresent: ['Stone Marshal (Iron Bastion)', 'Terravoran Decay Commander'],
    harbingersPresent: ['Malakor (Pursued)', 'Bramok, Titan of the Split Mesa'],
    summary:
      'Cross the Amberfin Strait into Terravora, navigate canyons, the triple-walled Iron Bastion, and the Deep Mines while uncovering how Chaos undermines the Demon King from within.',
  },
  {
    id: 'act_3',
    actNumber: 3,
    sagaHalf: 'light_world',
    continent: 'Aetheris (Air)',
    title: 'Crown of the Tempest',
    chaosRevealStage:
      'The myth breaks. Above the clouds of Aetheris, Nyxor reveals itself directly. The Light World is forced to confront that the ancient Chaos myths are real.',
    demonGeneralsPresent: ['Gale-Warden', 'Storm Arbitrator'],
    harbingersPresent: ['Zephyria, Sovereign of the Gale', 'Sky Horizon Heralds'],
    summary:
      'Ascend the shattered sky-archipelago above the Fallen Crown, confront Zephyria, and witness the first direct intervention of Chaos God Nyxor.',
  },
  {
    id: 'act_4',
    actNumber: 4,
    sagaHalf: 'light_world',
    continent: 'Vaelor (Land of the Free)',
    title: 'Bastion of the Free',
    chaosRevealStage:
      'Strategic trap revealed. Chaos deliberately destabilizes elemental balance so Fire grows monstrously strong and invades non-elemental Vaelor.',
    demonGeneralsPresent: ['Auxiliary raiding commanders'],
    harbingersPresent: ['Unseen Harbingers stoking the Fire surge'],
    summary:
      'Rally a sovereign mortal nation that answers to neither Light nor Darkness as Pyrothar marches on Vaelor after the upheaval in Aetheris.',
  },
  {
    id: 'act_5',
    actNumber: 5,
    sagaHalf: 'light_world',
    continent: 'Pyrothar (Fire)',
    title: 'Crucible of Embers',
    chaosRevealStage:
      'Aetherion exposed. Assaulting the giant volcanic crescent reveals how Chaos fed the Demon King weapons and drove the Fire Generals into desperation.',
    demonGeneralsPresent: ['Pyrothar Volcanic Generals'],
    harbingersPresent: ['Upper Ring Harbingers under Aetherion'],
    summary:
      'Cross the western sea onto the 2.5x volcanic crescent wrapping Pelagos’s horizon, break Pyrothar’s warlords, and uncover the second Chaos God, Aetherion.',
  },
  {
    id: 'act_6',
    actNumber: 6,
    sagaHalf: 'light_world',
    continent: 'Solis-Aurelia (Center of the Light)',
    title: 'Dawn of the Light (End of Part 1)',
    chaosRevealStage:
      'Half-saga turning point. Securing the Center of the Light proves the Abyssal Maw cannot be sealed from the topside of Astralis.',
    demonGeneralsPresent: ['Final Surface Vanguard'],
    harbingersPresent: ['Khaos-Vorn’s outer agents'],
    summary:
      'Reach the radiant eastern sanctum and stabilize the Light Continents, concluding the first half of the Light and Dark Saga before descending through the Abyssal Maw.',
  },
  {
    id: 'act_7_plus',
    actNumber: 7,
    sagaHalf: 'dark_world',
    continent: 'The Inverted Dark World & Abyssal Chaos Spire',
    title: 'Part 2: The Upside-Down Saga',
    chaosRevealStage:
      'Full truth. Stepping through the Abyssal Maw reveals the Dark World is not a mindless monster hive; Blight, Decay, Void, and Ash form a living mirrored world also bleeding under Khaos-Vorn, Aetherion, and Nyxor.',
    demonGeneralsPresent: ['Remaining Dark Realm Generals & The Demon King'],
    harbingersPresent: ['Final Harbingers guarding the Abyssal Chaos Spire'],
    summary:
      'Traverse the inverted Dark World beneath Astralis, confront the Demon King (who was baited into breaking the world floor as a battering ram), and destroy Nyxor, Aetherion, and Khaos-Vorn to save both halves of Astralis.',
  },
];

export interface CastBio {
  id: string;
  name: string;
  role: string;
  homeRegion: string;
  voiceNotes: string;
}

export const SAGA_CAST_BIBLES: CastBio[] = [
  {
    id: 'hero',
    name: 'The Vanguard (You)',
    role: 'Surviving Militia Officer of Valenport',
    homeRegion: 'Valenport, Pelagos',
    voiceNotes:
      'Grounded, direct, adaptable. Always gear-agnostic in dialogue so any equipped weapon or armor works cleanly.',
  },
  {
    id: 'vesper',
    name: 'Vesper',
    role: 'Lantern-Warden',
    homeRegion: 'Pelagos Boundary Watch',
    voiceNotes:
      'Dry, guarded, carries guilt over her lost order. Her brass storm-lantern shifts amber (Light), cyan (Darkness), and violet (unknown Chaos trace).',
  },
  {
    id: 'vance',
    name: 'Lord-Admiral Cassian Vance',
    role: 'Commander of Valenport',
    homeRegion: 'Valenport, Pelagos',
    voiceNotes:
      'Exhausted veteran officer who speaks in rations, ships, and walls held. Injured holding the harbor chain in the Prologue.',
  },
  {
    id: 'rowan',
    name: 'Rowan Hale',
    role: 'Smuggler & Coastal Scout',
    homeRegion: 'Smuggler’s Cove / Shellcove',
    voiceNotes:
      'Pragmatic, bitter toward wealthy merchants, fiercely protective of ordinary coastal townsfolk.',
  },
  {
    id: 'lyra',
    name: 'Sister Lyra Thorne',
    role: 'Tide-Seer',
    homeRegion: 'Glass-Tide Cathedral',
    voiceNotes:
      'Quiet, empathetic, wrestles with broken faith as sacred waters freeze into Blight and ancient cathedral bells are misused.',
  },
  {
    id: 'garrik',
    name: 'Garrik Stonebrow',
    role: 'Stranded Master Mason',
    homeRegion: 'Terravora',
    voiceNotes:
      'Blunt, earthy, complains about damp coastal stone, serves as the party’s living link and guide toward Act II Terravora.',
  },
];
