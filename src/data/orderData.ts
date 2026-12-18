import { GameState, OrderBranchType, SkillElement } from '../types/game';
import { hasTerravoraUnlocked } from './gameData';
import { isAbyssalMawErratic } from './actProgressionData';

export type OrderActTag = 'Act I' | 'Act II' | 'Act III' | 'Beyond';

export interface OrderNodeDef {
  id: string;
  branch: OrderBranchType;
  slotIndex: number;
  actTag: OrderActTag;
  alsoActTag?: OrderActTag;
  maskedName: string;
  revealedName: string;
  title: string;
  regionLabel: string;
  continentNum: number;
  element: SkillElement | 'Chaos';
  bossPortraitId?: string;
  parentGodId?: string;
  clusterIndex?: 1 | 2 | 3;
  playableInCh1: boolean;
  mapTargetId?: string;
  isStoryRevealed?: (state: GameState) => boolean;
  isSneakPeeked?: (state: GameState) => boolean;
  isEscaped?: (state: GameState) => boolean;
  huntActionKind?:
    | 'solstice'
    | 'harbinger_water'
    | 'malakor_envoy'
    | 'harbinger_earth'
    | 'nyxor_abyssal_ascent';
  loreMasked: string;
  loreSneakPeek?: string;
  loreRevealed: string;
  loreEscaped?: string;
  isDefeated: (state: GameState) => boolean;
}

const VEILED_LORE_POOL = [
  'A shrouded presence hidden within the Order’s upper ranks. Neither Valenport’s scouts nor Vesper’s lantern have pierced its veil yet.',
  'An unbroken seal humming in the dark above the sea. Its bearer has not yet crossed your path.',
  'A shadow veiled too high for any beacon to reach. Only future encounters will tear away this shroud.',
  'A silent sigil suspended in deep shadow. Its name, allegiance, and dominion remain completely hidden.',
];

export const CHAOS_GOD_NODES: OrderNodeDef[] = [
  {
    id: 'god_nyxor',
    branch: 'chaos_god',
    slotIndex: 1,
    actTag: 'Act II',
    alsoActTag: 'Act III',
    maskedName: 'Veiled',
    revealedName: 'Nyxor',
    title: 'Sovereign of the Abyssal Veil',
    regionLabel: 'Abyssal Maw · Light-Realm Breach (750K–1M)',
    continentNum: 2,
    element: 'Chaos',
    playableInCh1: true,
    huntActionKind: 'nyxor_abyssal_ascent',
    mapTargetId: 'central_ocean_portal',
    isSneakPeeked: (s) => s.currentContinentId === 'air' || s.terravoraUnlocked === true,
    isStoryRevealed: (s) =>
      isAbyssalMawErratic(s) ||
      s.reclaimedContinents.includes('air') ||
      (s.revealedOrderNodes ?? []).includes('god_nyxor'),
    loreMasked: VEILED_LORE_POOL[0],
    loreSneakPeek:
      'Cold violet pressure gathers beneath the eastern horizon and Abyssal Maw, hinting at an unseen sovereign pulling the strings.',
    loreRevealed:
      'First of the Three Chaos Gods. When Bramok fell and Terravora broke free, the Abyssal Maw erupted erratically—allowing Nyxor to tear straight upward into the Light Realm as an endgame 750K–1M Sovereign.',
    isDefeated: (s) =>
      (s.abyssalAscentClears ?? 0) > 0 ||
      (s.defeatedOrderNodes ?? []).includes('god_nyxor'),
  },
  {
    id: 'god_aetherion',
    branch: 'chaos_god',
    slotIndex: 2,
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Aetherion',
    title: 'Architect of Ruin',
    regionLabel: 'Outer Horizon',
    continentNum: 6,
    element: 'Chaos',
    playableInCh1: false,
    mapTargetId: 'chaos',
    isStoryRevealed: (s) =>
      s.reclaimedContinents.length >= 5 ||
      (s.revealedOrderNodes ?? []).includes('god_aetherion'),
    loreMasked: VEILED_LORE_POOL[2],
    loreRevealed:
      'Forged the obsidian shards binding Darkness forces across the outer realms.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('god_aetherion'),
  },
  {
    id: 'god_khaos_vorn',
    branch: 'chaos_god',
    slotIndex: 3,
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Khaos-Vorn',
    title: 'Maw of Entropy',
    regionLabel: 'Deep Abyss',
    continentNum: 6,
    element: 'Chaos',
    playableInCh1: false,
    mapTargetId: 'chaos',
    isStoryRevealed: (s) =>
      s.reclaimedContinents.length >= 6 ||
      (s.revealedOrderNodes ?? []).includes('god_khaos_vorn'),
    loreMasked: VEILED_LORE_POOL[3],
    loreRevealed:
      'Consumes fallen realms to feed the central ocean breach.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('god_khaos_vorn'),
  },
];

export const DEMON_KING_NODE: OrderNodeDef = {
  id: 'demon_king_sovereign',
  branch: 'demon_king',
  slotIndex: 1,
  actTag: 'Beyond',
  maskedName: 'Veiled',
  revealedName: 'The Demon King',
  title: 'Sovereign of Darkness',
  regionLabel: 'The Upside-Down Abyss (Act VII+)',
  continentNum: 6,
  element: 'Void',
  playableInCh1: false,
  mapTargetId: 'chaos',
  isStoryRevealed: (s) =>
    (s.seenStoryBeats ?? []).includes('act1_thalassa_pre') ||
    (s.seenStoryBeats ?? []).includes('act1_thalassa_post') ||
    s.reclaimedContinents.includes('water') ||
    (s.revealedOrderNodes ?? []).includes('demon_king_sovereign'),
  loreMasked: VEILED_LORE_POOL[1],
  loreRevealed:
    'Ruler of the Dark World beneath Astralis. Every general in Pelagos answered his standard, yet Solstice Bay proved another hand is moving behind his armies.',
  isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('demon_king_sovereign'),
};

export const DARKNESS_GENERAL_NODES: OrderNodeDef[] = [
  {
    id: 'gen_pyra',
    branch: 'darkness_general',
    slotIndex: 1,
    actTag: 'Act I',
    maskedName: 'Veiled',
    revealedName: 'Pyra',
    title: 'Cinder Warlord',
    regionLabel: 'Pelagos · Solstice Harbor',
    continentNum: 1,
    element: 'Ash',
    bossPortraitId: 'solstice_harbor',
    playableInCh1: true,
    mapTargetId: 'solstice_harbor',
    isStoryRevealed: (s) =>
      (s.highestStage ?? 1) >= 56 ||
      (s.seenStoryBeats ?? []).includes('act1_i13_pyra_pre') ||
      (s.seenStoryBeats ?? []).includes('act1_i13_pyra_post') ||
      s.liberatedNodes.includes('solstice_harbor') ||
      s.reclaimedContinents.includes('water') ||
      (s.revealedOrderNodes ?? []).includes('gen_pyra'),
    huntActionKind: 'solstice',
    loreMasked: VEILED_LORE_POOL[0],
    loreRevealed:
      'Barricaded Solstice Harbor behind a burning ash-iron furnace wall, trying to seal the eastern bay against whatever was waking beneath the water.',
    isDefeated: (s) =>
      s.liberatedNodes.includes('solstice_harbor') ||
      s.reclaimedContinents.includes('water') ||
      (s.defeatedOrderNodes ?? []).includes('gen_pyra'),
  },
  {
    id: 'gen_2',
    branch: 'darkness_general',
    slotIndex: 2,
    actTag: 'Act II',
    maskedName: 'Veiled',
    revealedName: 'Stone Marshal',
    title: 'Marshal of Iron Bastion',
    regionLabel: 'Terravora · Iron Bastion',
    continentNum: 2,
    element: 'Earth',
    playableInCh1: false,
    mapTargetId: 'ironroot_bastion',
    isStoryRevealed: (s) =>
      hasTerravoraUnlocked(s) &&
      (s.liberatedNodes.includes('ironroot_bastion') ||
        s.liberatedNodes.includes('ironroot_bastion_8') ||
        s.reclaimedContinents.includes('earth') ||
        (s.revealedOrderNodes ?? []).includes('gen_2')),
    loreMasked: VEILED_LORE_POOL[1],
    loreRevealed:
      'Held the triple-walled stone rings of Iron Bastion until your expedition broke the Royal Earth Palace.',
    isDefeated: (s) =>
      s.liberatedNodes.includes('ironroot_bastion') ||
      s.liberatedNodes.includes('ironroot_bastion_8') ||
      s.reclaimedContinents.includes('earth') ||
      (s.defeatedOrderNodes ?? []).includes('gen_2'),
  },
  {
    id: 'gen_3',
    branch: 'darkness_general',
    slotIndex: 3,
    actTag: 'Act III',
    maskedName: 'Veiled',
    revealedName: 'Gale-Warden',
    title: 'Keeper of Cloudspire',
    regionLabel: 'Sky Horizon',
    continentNum: 3,
    element: 'Air',
    playableInCh1: false,
    mapTargetId: 'air',
    isStoryRevealed: (s) =>
      s.reclaimedContinents.includes('air') ||
      (s.revealedOrderNodes ?? []).includes('gen_3'),
    loreMasked: VEILED_LORE_POOL[2],
    loreRevealed: 'Commands Cloudspire’s brass sky-locks above the Fallen Crown.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('gen_3'),
  },
  {
    id: 'gen_4',
    branch: 'darkness_general',
    slotIndex: 4,
    actTag: 'Act III',
    maskedName: 'Veiled',
    revealedName: 'Storm Arbitrator',
    title: 'Warden of Halcyon Crown',
    regionLabel: 'Sky Horizon',
    continentNum: 3,
    element: 'Void',
    playableInCh1: false,
    mapTargetId: 'air',
    isStoryRevealed: (s) =>
      s.reclaimedContinents.includes('air') ||
      (s.revealedOrderNodes ?? []).includes('gen_4'),
    loreMasked: VEILED_LORE_POOL[3],
    loreRevealed: 'Presides over the eastern aerial observatories.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('gen_4'),
  },
  {
    id: 'gen_5',
    branch: 'darkness_general',
    slotIndex: 5,
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Unknown Warlord',
    title: 'Uncharted Commander',
    regionLabel: 'Uncharted Reach',
    continentNum: 4,
    element: 'Shadow',
    playableInCh1: false,
    isStoryRevealed: (s) => (s.revealedOrderNodes ?? []).includes('gen_5'),
    loreMasked: VEILED_LORE_POOL[0],
    loreRevealed: 'Uncovered beyond the eastern seas.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('gen_5'),
  },
  {
    id: 'gen_6',
    branch: 'darkness_general',
    slotIndex: 6,
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Unknown Warlord',
    title: 'Uncharted Commander',
    regionLabel: 'Uncharted Reach',
    continentNum: 5,
    element: 'Shadow',
    playableInCh1: false,
    isStoryRevealed: (s) => (s.revealedOrderNodes ?? []).includes('gen_6'),
    loreMasked: VEILED_LORE_POOL[1],
    loreRevealed: 'Uncovered across the outer sea.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('gen_6'),
  },
  {
    id: 'gen_7',
    branch: 'darkness_general',
    slotIndex: 7,
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Unknown Warlord',
    title: 'Uncharted Commander',
    regionLabel: 'Uncharted Reach',
    continentNum: 6,
    element: 'Void',
    playableInCh1: false,
    isStoryRevealed: (s) => (s.revealedOrderNodes ?? []).includes('gen_7'),
    loreMasked: VEILED_LORE_POOL[2],
    loreRevealed: 'Uncovered in the outer reaches.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('gen_7'),
  },
  {
    id: 'gen_8',
    branch: 'darkness_general',
    slotIndex: 8,
    actTag: 'Act I',
    maskedName: 'Veiled',
    revealedName: 'Valkor',
    title: 'Marshal of the Rimeblight',
    regionLabel: 'Pelagos · Frostcrown & Eclipse Citadel',
    continentNum: 1,
    element: 'Void',
    bossPortraitId: 'frostcrown_spire',
    playableInCh1: true,
    mapTargetId: 'frostcrown_spire',
    isStoryRevealed: (s) =>
      Boolean(s.frostspireNormalCleared) ||
      s.liberatedNodes.includes('frostcrown_spire') ||
      s.liberatedNodes.includes('megacamp_eclipse') ||
      (s.seenStoryBeats ?? []).includes('act1_frostcrown_pre') ||
      (s.seenStoryBeats ?? []).includes('act1_frostcrown_post') ||
      s.reclaimedContinents.includes('water') ||
      (s.revealedOrderNodes ?? []).includes('gen_8'),
    loreMasked: VEILED_LORE_POOL[3],
    loreRevealed:
      'Commanded the northern Rimeblight occupation from Frostcrown Spire and Obsidian Eclipse Citadel. Died cursing unseen traitors sabotaging his own lines and warning Valenport not to break Pyra’s wall.',
    isDefeated: (s) =>
      Boolean(s.frostspireNormalCleared) ||
      s.liberatedNodes.includes('frostcrown_spire') ||
      s.reclaimedContinents.includes('water') ||
      (s.defeatedOrderNodes ?? []).includes('gen_8'),
  },
];

export const CHAOS_HARBINGER_NODES: OrderNodeDef[] = [
  {
    id: 'harb_thalassa',
    branch: 'chaos_harbinger',
    slotIndex: 1,
    clusterIndex: 1,
    parentGodId: 'god_nyxor',
    actTag: 'Act I',
    maskedName: 'Veiled',
    revealedName: 'Thalassa',
    title: 'The Drowned Choir',
    regionLabel: 'Pelagos · Black Bay',
    continentNum: 1,
    element: 'Water',
    bossPortraitId: 'water',
    playableInCh1: true,
    mapTargetId: 'water',
    isStoryRevealed: (s) =>
      (s.seenStoryBeats ?? []).includes('act1_i13_pyra_post') ||
      (s.seenStoryBeats ?? []).includes('act1_thalassa_pre') ||
      (s.seenStoryBeats ?? []).includes('act1_thalassa_post') ||
      s.reclaimedContinents.includes('water') ||
      (s.revealedOrderNodes ?? []).includes('harb_thalassa'),
    huntActionKind: 'harbinger_water',
    loreMasked: VEILED_LORE_POOL[1],
    loreRevealed:
      'Rose from Solstice Bay once Pyra’s furnace wall collapsed. Neither Blight nor Ash, her violet resonance proved an unnamed third power is operating behind the Demon War.',
    isDefeated: (s) =>
      s.reclaimedContinents.includes('water') ||
      (s.defeatedOrderNodes ?? []).includes('harb_thalassa'),
  },
  {
    id: 'harb_malakor',
    branch: 'chaos_harbinger',
    slotIndex: 2,
    clusterIndex: 1,
    parentGodId: 'god_nyxor',
    actTag: 'Act I',
    alsoActTag: 'Act II',
    maskedName: 'Veiled',
    revealedName: 'Malakor',
    title: 'Rift-Mask Envoy',
    regionLabel: 'Pelagos · Torn Seam',
    continentNum: 1,
    element: 'Chaos',
    playableInCh1: true,
    mapTargetId: 'megacamp_eclipse',
    isStoryRevealed: (s) =>
      (s.seenStoryBeats ?? []).includes('act1_i5_reef_post') ||
      (s.seenStoryBeats ?? []).includes('act1_malakor_escape') ||
      (s.revealedOrderNodes ?? []).includes('harb_malakor') ||
      (s.escapedOrderNodes ?? []).includes('harb_malakor') ||
      (s.defeatedOrderNodes ?? []).includes('harb_malakor'),
    isEscaped: (s) =>
      ((s.escapedOrderNodes ?? []).includes('harb_malakor') ||
        (s.reclaimedContinents.includes('water') &&
          !(s.defeatedOrderNodes ?? []).includes('harb_malakor'))) &&
      !(s.defeatedOrderNodes ?? []).includes('harb_malakor'),
    huntActionKind: 'malakor_envoy',
    loreMasked: VEILED_LORE_POOL[0],
    loreRevealed:
      'A polite, cold-eyed figure in a grey coat and cracked white half-mask who bribed Valenport traitors and stole Reef Trade City’s depth-charts.',
    loreEscaped:
      'Crushed a violet shard atop Solstice’s lighthouse, tore open the air itself, and vanished eastward toward Terravora.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes('harb_malakor'),
  },
  {
    id: 'harb_bramok',
    branch: 'chaos_harbinger',
    slotIndex: 3,
    clusterIndex: 1,
    parentGodId: 'god_nyxor',
    actTag: 'Act II',
    maskedName: 'Veiled',
    revealedName: 'Bramok',
    title: 'Titan of the Split Mesa',
    regionLabel: 'Terravora · Split Mesa Crag',
    continentNum: 2,
    element: 'Earth',
    bossPortraitId: 'earth',
    playableInCh1: false,
    mapTargetId: 'split_mesa_crag',
    isStoryRevealed: (s) =>
      hasTerravoraUnlocked(s) &&
      ((s.liberatedNodes ?? []).includes('split_mesa_crag') ||
        s.reclaimedContinents.includes('earth') ||
        (s.revealedOrderNodes ?? []).includes('harb_bramok')),
    loreMasked: VEILED_LORE_POOL[2],
    loreRevealed:
      'Cleaved the eastern sandstone crag beneath violet tethers until felled atop Split Mesa Crag.',
    isDefeated: (s) =>
      s.reclaimedContinents.includes('earth') ||
      (s.defeatedOrderNodes ?? []).includes('harb_bramok'),
  },
  {
    id: 'harb_zephyria',
    branch: 'chaos_harbinger',
    slotIndex: 4,
    clusterIndex: 1,
    parentGodId: 'god_nyxor',
    actTag: 'Act III',
    maskedName: 'Veiled',
    revealedName: 'Zephyria',
    title: 'Sovereign of the Gale',
    regionLabel: 'Sky Archipelago',
    continentNum: 3,
    element: 'Air',
    bossPortraitId: 'air',
    playableInCh1: false,
    mapTargetId: 'air',
    isStoryRevealed: (s) =>
      s.reclaimedContinents.includes('air') ||
      (s.revealedOrderNodes ?? []).includes('harb_zephyria'),
    loreMasked: VEILED_LORE_POOL[3],
    loreRevealed: 'Commands the storm rings of Aetheris.',
    isDefeated: (s) =>
      s.reclaimedContinents.includes('air') ||
      (s.defeatedOrderNodes ?? []).includes('harb_zephyria'),
  },
  ...[5, 6, 7, 8].map((num): OrderNodeDef => ({
    id: `harb_${num}`,
    branch: 'chaos_harbinger',
    slotIndex: num,
    clusterIndex: 2,
    parentGodId: 'god_aetherion',
    actTag: num <= 6 ? 'Act III' : 'Beyond',
    maskedName: 'Veiled',
    revealedName: num <= 6 ? 'Unseen Herald' : 'Unseen Agent',
    title: 'Veiled Agent',
    regionLabel: num <= 6 ? 'Uncharted Sky' : 'Uncharted Reach',
    continentNum: num <= 6 ? 3 : 4,
    element: 'Chaos',
    playableInCh1: false,
    mapTargetId: num <= 6 ? 'air' : undefined,
    isStoryRevealed: (s) => (s.revealedOrderNodes ?? []).includes(`harb_${num}`),
    loreMasked: VEILED_LORE_POOL[num % VEILED_LORE_POOL.length],
    loreRevealed: num <= 6 ? 'An agent revealed above the clouds.' : 'Uncovered beyond the central breach.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes(`harb_${num}`),
  })),
  ...[9, 10, 11, 12].map((num): OrderNodeDef => ({
    id: `harb_${num}`,
    branch: 'chaos_harbinger',
    slotIndex: num,
    clusterIndex: 3,
    parentGodId: 'god_khaos_vorn',
    actTag: 'Beyond',
    maskedName: 'Veiled',
    revealedName: 'Unseen Agent',
    title: 'Veiled Agent',
    regionLabel: 'Uncharted Reach',
    continentNum: 5,
    element: 'Chaos',
    playableInCh1: false,
    isStoryRevealed: (s) => (s.revealedOrderNodes ?? []).includes(`harb_${num}`),
    loreMasked: VEILED_LORE_POOL[num % VEILED_LORE_POOL.length],
    loreRevealed: 'Uncovered beyond the central breach.',
    isDefeated: (s) => (s.defeatedOrderNodes ?? []).includes(`harb_${num}`),
  })),
];

export const ALL_ORDER_NODES: OrderNodeDef[] = [
  ...CHAOS_GOD_NODES,
  DEMON_KING_NODE,
  ...DARKNESS_GENERAL_NODES,
  ...CHAOS_HARBINGER_NODES,
];

export type OrderRevealStatus =
  | 'veiled'
  | 'sneak_peek'
  | 'revealed'
  | 'escaped'
  | 'defeated';

export function getOrderNodeProgress(node: OrderNodeDef, state: GameState): {
  status: OrderRevealStatus;
  isUnmasked: boolean;
  isSneakPeek: boolean;
  isEscaped: boolean;
} {
  const defeated = node.isDefeated(state);
  const escaped = !defeated && Boolean(node.isEscaped?.(state));
  const storyRevealed = Boolean(node.isStoryRevealed?.(state));
  const isUnmasked = defeated || escaped || storyRevealed;
  const sneakPeek = !isUnmasked && Boolean(node.isSneakPeeked?.(state));

  const status: OrderRevealStatus = defeated
    ? 'defeated'
    : escaped
    ? 'escaped'
    : isUnmasked
    ? 'revealed'
    : sneakPeek
    ? 'sneak_peek'
    : 'veiled';

  return {
    status,
    isUnmasked,
    isSneakPeek: sneakPeek,
    isEscaped: escaped,
  };
}
