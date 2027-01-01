export type CharacterProfile = {
  id: `spectator_${string}`;
  legacyIds?: string[];
  displayName: string;
  spectatorAsset: string;
  viewingAssets?: readonly string[];
  walkingAssets?: readonly [front: string, right: string, left: string, back: string];
  /** Select each character independently for fixed viewing and/or walking use. */
  walkerEligible?: boolean;
  walkerOnly?: boolean;
  rarity: 'common' | 'uncommon' | 'rare';
  useAsWalker: boolean;
  useAsSpectator: boolean;
  /** Fixed-viewing billboard multiplier. 1 is the character's base size. */
  spectatorScale: number;
  /** Corridor-walking sprite multiplier. 1 is the character's base size. */
  walkerScale: number;
  /** Single child characters may be placed in front of the main banner. */
  isSingleChild?: boolean;
  criticalEnabled?: boolean;
  disappointedEnabled?: boolean;
  notes?: string;
};
/** A fixed, visual-only location for a character used as a viewer. */
export type SpectatorPlacement = {
  x: number;
  z: number;
  sceneSlot?: number;
  baseHeight?: number;
  aspectRatio?: number;
  clearanceRadius?: number;
  audienceLayer?: 'child-front' | 'adult-rear' | 'general' | 'background';
  viewingAsset?: string;
};
/** Canonical registry: spectator_man_01 is intentionally folded into spectator_11. */
export const characterProfiles: readonly CharacterProfile[] = [
  { id: 'spectator_01', displayName: '\u767d\u3044\u30b7\u30e3\u30c4\u3092\u7740\u305f\u5927\u4eba\u306e\u7537\u6027', spectatorAsset: 'spectator-01/spectator-01-viewing-01-smile.png', viewingAssets: ['spectator-01/spectator-01-viewing-01-smile.png', 'spectator-01/spectator-01-viewing-02-wave.png', 'spectator-01/spectator-01-viewing-03-phone-portrait.png', 'spectator-01/spectator-01-viewing-04-phone-landscape.png', 'spectator-01/spectator-01-viewing-05-clap.png', 'spectator-01/spectator-01-viewing-06-cheer.png', 'spectator-01/spectator-01-viewing-07-banzai.png', 'spectator-01/spectator-01-viewing-08-disappointed.png'], walkingAssets: ['spectator-01/spectator-01-walking-01-front.png', 'spectator-01/spectator-01-walking-02-right.png', 'spectator-01/spectator-01-walking-03-left.png', 'spectator-01/spectator-01-walking-04-back.png'], walkerEligible: true, rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.1025, walkerScale: 1.05, notes: '\u89b3\u6226\u30fb\u6b69\u884c\u517c\u7528' },
  { id: 'spectator_02', displayName: '\u767d\u3044\u30d1\u30f3\u30c4\u59ff\u306e\u5927\u4eba\u306e\u5973\u6027', spectatorAsset: 'spectator-02/spectator-02-viewing-01-smile.png', viewingAssets: ['spectator-02/spectator-02-viewing-01-smile.png', 'spectator-02/spectator-02-viewing-02-wave.png', 'spectator-02/spectator-02-viewing-03-phone-portrait.png', 'spectator-02/spectator-02-viewing-04-phone-landscape.png', 'spectator-02/spectator-02-viewing-05-clap.png', 'spectator-02/spectator-02-viewing-06-cheer.png', 'spectator-02/spectator-02-viewing-07-banzai.png', 'spectator-02/spectator-02-viewing-08-disappointed.png'], walkingAssets: ['spectator-02/spectator-02-walking-01-front.png', 'spectator-02/spectator-02-walking-02-right.png', 'spectator-02/spectator-02-walking-03-left.png', 'spectator-02/spectator-02-walking-04-back.png'], rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.1025, walkerScale: 1.05, notes: '\u89b3\u6226\u30fb\u6b69\u884c\u517c\u7528' },
  { id: 'spectator_03', displayName: 'ピンクリボンの女子児童', spectatorAsset: 'spectator-03/spectator-03-viewing-01-smile.png', viewingAssets: ['spectator-03/spectator-03-viewing-01-smile.png','spectator-03/spectator-03-viewing-02-wave.png','spectator-03/spectator-03-viewing-03-phone-portrait.png','spectator-03/spectator-03-viewing-04-phone-landscape.png','spectator-03/spectator-03-viewing-05-clap.png','spectator-03/spectator-03-viewing-06-cheer.png','spectator-03/spectator-03-viewing-07-banzai.png','spectator-03/spectator-03-viewing-08-disappointed.png'], walkingAssets: ['spectator-03/spectator-03-walking-01-front.png','spectator-03/spectator-03-walking-02-right.png','spectator-03/spectator-03-walking-03-left.png','spectator-03/spectator-03-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, notes: '子ども：観戦専用' },
  { id: 'spectator_04', displayName: '小学生男児2人組', spectatorAsset: 'spectator-04/spectator-04-viewing-01-smile.png', viewingAssets: ['spectator-04/spectator-04-viewing-01-smile.png', 'spectator-04/spectator-04-viewing-02-wave.png', 'spectator-04/spectator-04-viewing-03-phone-portrait.png', 'spectator-04/spectator-04-viewing-04-phone-landscape.png', 'spectator-04/spectator-04-viewing-05-clap.png', 'spectator-04/spectator-04-viewing-06-cheer.png', 'spectator-04/spectator-04-viewing-07-banzai.png', 'spectator-04/spectator-04-viewing-08-disappointed.png'], walkingAssets: ['spectator-04/spectator-04-walking-01-front.png', 'spectator-04/spectator-04-walking-02-right.png', 'spectator-04/spectator-04-walking-03-left.png', 'spectator-04/spectator-04-walking-04-back.png'], walkerEligible: false, rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1, walkerScale: 1, notes: '子ども：観戦専用' },
  { id: 'spectator_05', displayName: '観戦者05', spectatorAsset: 'spectator-05/spectator-05-viewing-01-smile.png', walkingAssets: ['spectator-05/spectator-05-walking-01-front.png', 'spectator-05/spectator-05-walking-02-right.png', 'spectator-05/spectator-05-walking-03-left.png', 'spectator-05/spectator-05-walking-04-back.png'], walkerEligible: true, rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.05, walkerScale: 1, notes: '観戦・歩行兼用' },
  { id: 'spectator_06', displayName: '観戦者06', spectatorAsset: 'spectator-06/spectator-06-viewing-01-smile.png', walkingAssets: ['spectator-06/spectator-06-walking-01-front.png', 'spectator-06/spectator-06-walking-02-right.png', 'spectator-06/spectator-06-walking-03-left.png', 'spectator-06/spectator-06-walking-04-back.png'], walkerEligible: true, rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1, walkerScale: 1, notes: '観戦・歩行兼用' },
  { id: 'spectator_07', displayName: '小学生男児2人組', spectatorAsset: 'spectator-07/spectator-07-viewing-01-smile.png', viewingAssets: ['spectator-07/spectator-07-viewing-01-smile.png', 'spectator-07/spectator-07-viewing-02-wave.png', 'spectator-07/spectator-07-viewing-03-phone-portrait.png', 'spectator-07/spectator-07-viewing-04-phone-landscape.png', 'spectator-07/spectator-07-viewing-05-clap.png', 'spectator-07/spectator-07-viewing-06-cheer.png', 'spectator-07/spectator-07-viewing-07-banzai.png', 'spectator-07/spectator-07-viewing-08-disappointed.png', 'spectator-07/spectator-07-viewing-09-point.png', 'spectator-07/spectator-07-viewing-10-proud.png'], walkingAssets: ['spectator-07/spectator-07-walking-01-front.png', 'spectator-07/spectator-07-walking-02-right.png', 'spectator-07/spectator-07-walking-03-left.png', 'spectator-07/spectator-07-walking-04-back.png'], walkerEligible: false, rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.21550625, walkerScale: 1, notes: '子ども：観戦専用' },
  { id: 'spectator_08', displayName: '観戦者08', spectatorAsset: 'spectator-08/spectator-08-viewing-01-smile.png', viewingAssets: ['spectator-08/spectator-08-viewing-01-smile.png', 'spectator-08/spectator-08-viewing-02-wave.png', 'spectator-08/spectator-08-viewing-03-phone-portrait.png', 'spectator-08/spectator-08-viewing-04-phone-landscape.png', 'spectator-08/spectator-08-viewing-05-clap.png', 'spectator-08/spectator-08-viewing-06-cheer.png', 'spectator-08/spectator-08-viewing-07-banzai.png', 'spectator-08/spectator-08-viewing-08-disappointed.png', 'spectator-08/spectator-08-viewing-09-point.png', 'spectator-08/spectator-08-viewing-10-proud.png'], walkingAssets: ['spectator-08/spectator-08-walking-01-front.png', 'spectator-08/spectator-08-walking-02-right.png', 'spectator-08/spectator-08-walking-03-left.png', 'spectator-08/spectator-08-walking-04-back.png'], walkerEligible: false, rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, notes: '子ども：観戦専用' },
  {
    id: 'spectator_09',
    displayName: '来場者 09',
    spectatorAsset: 'spectator-09/spectator-09-viewing-01-smile.png',
    viewingAssets: [
      'spectator-09/spectator-09-viewing-01-smile.png',
      'spectator-09/spectator-09-viewing-02-wave.png',
      'spectator-09/spectator-09-viewing-03-phone-portrait.png',
      'spectator-09/spectator-09-viewing-04-phone-landscape.png',
      'spectator-09/spectator-09-viewing-05-clap.png',
      'spectator-09/spectator-09-viewing-06-cheer.png',
      'spectator-09/spectator-09-viewing-07-banzai.png',
      'spectator-09/spectator-09-viewing-08-disappointed.png',
      'spectator-09/spectator-09-viewing-09-spare-a.png',
      'spectator-09/spectator-09-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-09/spectator-09-walking-01-front.png',
      'spectator-09/spectator-09-walking-02-right.png',
      'spectator-09/spectator-09-walking-03-left.png',
      'spectator-09/spectator-09-walking-04-back.png',
    ],
    rarity: 'common',
    useAsWalker: true,
    useAsSpectator: true, spectatorScale: 1, walkerScale: 1,
    notes: '観戦用カット10点・歩行用カット4点生成済み',
  },
  { id: 'spectator_10', displayName: '来場者 10', spectatorAsset: 'spectator-10/spectator-10-viewing-01-smile.png', viewingAssets: ['spectator-10/spectator-10-viewing-01-smile.png', 'spectator-10/spectator-10-viewing-02-wave.png', 'spectator-10/spectator-10-viewing-03-phone-portrait.png', 'spectator-10/spectator-10-viewing-04-phone-landscape.png', 'spectator-10/spectator-10-viewing-05-clap.png', 'spectator-10/spectator-10-viewing-06-cheer.png', 'spectator-10/spectator-10-viewing-07-banzai.png', 'spectator-10/spectator-10-viewing-08-disappointed.png', 'spectator-10/spectator-10-viewing-09-point.png', 'spectator-10/spectator-10-viewing-10-proud.png'], walkingAssets: ['spectator-10/spectator-10-walking-01-front.png', 'spectator-10/spectator-10-walking-02-right.png', 'spectator-10/spectator-10-walking-03-left.png', 'spectator-10/spectator-10-walking-04-back.png'], rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1, walkerScale: 1 },
  { id: 'spectator_11', legacyIds: ['spectator_man_01'], displayName: '来場者 11', spectatorAsset: 'spectator-11/spectator-11-viewing-01-smile.png', viewingAssets: ['spectator-11/spectator-11-viewing-01-smile.png', 'spectator-11/spectator-11-viewing-02-wave.png', 'spectator-11/spectator-11-viewing-03-phone-portrait.png', 'spectator-11/spectator-11-viewing-04-phone-landscape.png', 'spectator-11/spectator-11-viewing-05-clap.png', 'spectator-11/spectator-11-viewing-06-cheer.png', 'spectator-11/spectator-11-viewing-07-banzai.png', 'spectator-11/spectator-11-viewing-08-disappointed.png', 'spectator-11/spectator-11-viewing-09-spare-a.png', 'spectator-11/spectator-11-viewing-10-spare-b.png'], walkingAssets: ['spectator-11/spectator-11-walking-01-front.png', 'spectator-11/spectator-11-walking-02-right.png', 'spectator-11/spectator-11-walking-03-left.png', 'spectator-11/spectator-11-walking-04-back.png'], rarity: 'rare', useAsWalker: false, useAsSpectator: true, spectatorScale: 1, walkerScale: 1 },
  { id: 'spectator_12', displayName: '来場者 12', spectatorAsset: 'spectator-12/spectator-12-viewing-01-smile.png', viewingAssets: ['spectator-12/spectator-12-viewing-01-smile.png'], walkingAssets: ['spectator-12/spectator-12-walking-01-front.png', 'spectator-12/spectator-12-walking-02-right.png', 'spectator-12/spectator-12-walking-03-left.png', 'spectator-12/spectator-12-walking-04-back.png'], rarity: 'rare', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.09974375, walkerScale: 1 },
  { id: 'spectator_13', displayName: 'Visitor 13 (schoolgirls)', spectatorAsset: 'spectator-13/spectator-13-viewing-01-smile.png', viewingAssets: ['spectator-13/spectator-13-viewing-01-smile.png', 'spectator-13/spectator-13-viewing-02-wave.png', 'spectator-13/spectator-13-viewing-03-phone-portrait.png', 'spectator-13/spectator-13-viewing-04-phone-landscape.png', 'spectator-13/spectator-13-viewing-05-clap.png', 'spectator-13/spectator-13-viewing-06-cheer.png', 'spectator-13/spectator-13-viewing-07-banzai.png', 'spectator-13/spectator-13-viewing-08-disappointed.png', 'spectator-13/spectator-13-viewing-09-point.png', 'spectator-13/spectator-13-viewing-10-proud.png'], walkingAssets: ['spectator-13/spectator-13-walking-01-front.png', 'spectator-13/spectator-13-walking-02-right.png', 'spectator-13/spectator-13-walking-03-left.png', 'spectator-13/spectator-13-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 0.855, walkerScale: 1, notes: 'upper elementary schoolgirl pair' },
  { id: 'spectator_16', displayName: 'Visitor 16 (elementary-school boys)', spectatorAsset: 'spectator-16/spectator-16-viewing-01-smile.png', viewingAssets: ['spectator-16/spectator-16-viewing-01-smile.png', 'spectator-16/spectator-16-viewing-02-wave.png', 'spectator-16/spectator-16-viewing-03-phone-portrait.png', 'spectator-16/spectator-16-viewing-04-phone-landscape.png', 'spectator-16/spectator-16-viewing-05-clap.png', 'spectator-16/spectator-16-viewing-06-cheer.png', 'spectator-16/spectator-16-viewing-07-banzai.png', 'spectator-16/spectator-16-viewing-08-disappointed.png', 'spectator-16/spectator-16-viewing-09-call.png', 'spectator-16/spectator-16-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-16/spectator-16-walking-01-front.png', 'spectator-16/spectator-16-walking-02-right.png', 'spectator-16/spectator-16-walking-03-left.png', 'spectator-16/spectator-16-walking-04-back.png'], walkerEligible: false, rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.35, walkerScale: 1, isSingleChild: true, notes: 'elementary-school boys; spectator only' },  { id: 'spectator_14', displayName: '蟆丞ｭｦ菴主ｭｦ蟷ｴ縺ｮ逕ｷ縺ｮ蟄・14', spectatorAsset: 'spectator-14/spectator-14-viewing-01-smile.png', viewingAssets: ['spectator-14/spectator-14-viewing-01-smile.png', 'spectator-14/spectator-14-viewing-02-wave.png', 'spectator-14/spectator-14-viewing-03-phone-portrait.png', 'spectator-14/spectator-14-viewing-04-phone-landscape.png', 'spectator-14/spectator-14-viewing-05-clap.png', 'spectator-14/spectator-14-viewing-06-cheer.png', 'spectator-14/spectator-14-viewing-07-banzai.png', 'spectator-14/spectator-14-viewing-08-disappointed.png', 'spectator-14/spectator-14-viewing-09-call.png', 'spectator-14/spectator-14-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-14/spectator-14-walking-01-front.png', 'spectator-14/spectator-14-walking-02-right.png', 'spectator-14/spectator-14-walking-03-left.png', 'spectator-14/spectator-14-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.5, walkerScale: 1, isSingleChild: true, notes: '' },
  { id: 'spectator_15', displayName: '蟆丞ｭｦ菴主ｭｦ蟷ｴ縺ｮ逕ｷ縺ｮ蟄・15', spectatorAsset: 'spectator-15/spectator-15-viewing-01-smile.png', viewingAssets: ['spectator-15/spectator-15-viewing-01-smile.png', 'spectator-15/spectator-15-viewing-02-wave.png', 'spectator-15/spectator-15-viewing-03-phone-portrait.png', 'spectator-15/spectator-15-viewing-04-phone-landscape.png', 'spectator-15/spectator-15-viewing-05-clap.png', 'spectator-15/spectator-15-viewing-06-cheer.png', 'spectator-15/spectator-15-viewing-07-banzai.png', 'spectator-15/spectator-15-viewing-08-disappointed.png', 'spectator-15/spectator-15-viewing-09-call.png', 'spectator-15/spectator-15-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-15/spectator-15-walking-01-front.png', 'spectator-15/spectator-15-walking-02-right.png', 'spectator-15/spectator-15-walking-03-left.png', 'spectator-15/spectator-15-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.425, walkerScale: 1, isSingleChild: true, notes: '' },
  { id: 'spectator_17', displayName: '30莉｣縺ｮ螟ｫ蟀ｦ 17', spectatorAsset: 'spectator-17/spectator-17-viewing-01-smile.png', viewingAssets: ['spectator-17/spectator-17-viewing-01-smile.png', 'spectator-17/spectator-17-viewing-02-wave.png', 'spectator-17/spectator-17-viewing-03-phone-portrait.png', 'spectator-17/spectator-17-viewing-04-phone-landscape.png', 'spectator-17/spectator-17-viewing-05-clap.png', 'spectator-17/spectator-17-viewing-06-cheer.png', 'spectator-17/spectator-17-viewing-07-banzai.png', 'spectator-17/spectator-17-viewing-08-disappointed.png', 'spectator-17/spectator-17-viewing-09-call.png', 'spectator-17/spectator-17-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-17/spectator-17-walking-01-front.png', 'spectator-17/spectator-17-walking-02-right.png', 'spectator-17/spectator-17-walking-03-left.png', 'spectator-17/spectator-17-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.65375, walkerScale: 1, notes: '' },
  { id: 'spectator_18', displayName: '30莉｣縺ｮ螟ｫ蟀ｦ 18', spectatorAsset: 'spectator-18/spectator-18-viewing-01-smile.png', viewingAssets: ['spectator-18/spectator-18-viewing-01-smile.png', 'spectator-18/spectator-18-viewing-02-wave.png', 'spectator-18/spectator-18-viewing-03-phone-portrait.png', 'spectator-18/spectator-18-viewing-04-phone-landscape.png', 'spectator-18/spectator-18-viewing-05-clap.png', 'spectator-18/spectator-18-viewing-06-cheer.png', 'spectator-18/spectator-18-viewing-07-banzai.png', 'spectator-18/spectator-18-viewing-08-disappointed.png', 'spectator-18/spectator-18-viewing-09-call.png', 'spectator-18/spectator-18-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-18/spectator-18-walking-01-front.png', 'spectator-18/spectator-18-walking-02-right.png', 'spectator-18/spectator-18-walking-03-left.png', 'spectator-18/spectator-18-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 1.670625, walkerScale: 1, notes: '' },
  { id: 'spectator_19', displayName: 'Visitor 19 (elementary-school boys)', spectatorAsset: 'spectator-19/spectator-19-viewing-01-smile.png', viewingAssets: ['spectator-19/spectator-19-viewing-01-smile.png', 'spectator-19/spectator-19-viewing-02-wave.png', 'spectator-19/spectator-19-viewing-03-phone-portrait.png', 'spectator-19/spectator-19-viewing-04-phone-landscape.png', 'spectator-19/spectator-19-viewing-05-clap.png', 'spectator-19/spectator-19-viewing-06-cheer.png', 'spectator-19/spectator-19-viewing-07-banzai.png', 'spectator-19/spectator-19-viewing-08-disappointed.png', 'spectator-19/spectator-19-viewing-09-call.png', 'spectator-19/spectator-19-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-19/spectator-19-walking-01-front.png', 'spectator-19/spectator-19-walking-02-right.png', 'spectator-19/spectator-19-walking-03-left.png', 'spectator-19/spectator-19-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.3, walkerScale: 1.3, notes: 'lower elementary-school boys pair' },
  { id: 'spectator_20', displayName: 'Visitor 20 (elementary-school siblings)', spectatorAsset: 'spectator-20/spectator-20-viewing-01-smile.png', viewingAssets: ['spectator-20/spectator-20-viewing-01-smile.png', 'spectator-20/spectator-20-viewing-02-wave.png', 'spectator-20/spectator-20-viewing-03-phone-portrait.png', 'spectator-20/spectator-20-viewing-04-phone-landscape.png', 'spectator-20/spectator-20-viewing-05-clap.png', 'spectator-20/spectator-20-viewing-06-cheer.png', 'spectator-20/spectator-20-viewing-07-banzai.png', 'spectator-20/spectator-20-viewing-08-disappointed.png', 'spectator-20/spectator-20-viewing-09-call.png', 'spectator-20/spectator-20-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-20/spectator-20-walking-01-front.png', 'spectator-20/spectator-20-walking-02-right.png', 'spectator-20/spectator-20-walking-03-left.png', 'spectator-20/spectator-20-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.3, walkerScale: 1.3, notes: 'elementary-school sister and brother' },
  { id: 'spectator_21', displayName: 'Visitor 21 (elementary-school brothers)', spectatorAsset: 'spectator-21/spectator-21-viewing-01-smile.png', viewingAssets: ['spectator-21/spectator-21-viewing-01-smile.png', 'spectator-21/spectator-21-viewing-02-wave.png', 'spectator-21/spectator-21-viewing-03-phone-portrait.png', 'spectator-21/spectator-21-viewing-04-phone-landscape.png', 'spectator-21/spectator-21-viewing-05-clap.png', 'spectator-21/spectator-21-viewing-06-cheer.png', 'spectator-21/spectator-21-viewing-07-banzai.png', 'spectator-21/spectator-21-viewing-08-disappointed.png', 'spectator-21/spectator-21-viewing-09-call.png', 'spectator-21/spectator-21-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-21/spectator-21-walking-01-front.png', 'spectator-21/spectator-21-walking-02-right.png', 'spectator-21/spectator-21-walking-03-left.png', 'spectator-21/spectator-21-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.56, walkerScale: 1.56, notes: 'elementary-school brothers pair' },
  { id: 'spectator_22', displayName: 'Visitor 22 (grandchildren)', spectatorAsset: 'spectator-22/spectator-22-viewing-01-smile.png', viewingAssets: ['spectator-22/spectator-22-viewing-01-smile.png', 'spectator-22/spectator-22-viewing-02-wave.png', 'spectator-22/spectator-22-viewing-03-phone-portrait.png', 'spectator-22/spectator-22-viewing-04-phone-landscape.png', 'spectator-22/spectator-22-viewing-05-clap.png', 'spectator-22/spectator-22-viewing-06-cheer.png', 'spectator-22/spectator-22-viewing-07-banzai.png', 'spectator-22/spectator-22-viewing-08-disappointed.png', 'spectator-22/spectator-22-viewing-09-call.png', 'spectator-22/spectator-22-viewing-10-thumbs-up.png'], walkingAssets: ['spectator-22/spectator-22-walking-01-front.png','spectator-22/spectator-22-walking-02-right.png','spectator-22/spectator-22-walking-03-left.png','spectator-22/spectator-22-walking-04-back.png'], rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.35, walkerScale: 1.35 },
  { id:'spectator_23', displayName:'Visitor 23', spectatorAsset:'spectator-23/spectator-23-viewing-01-smile.png', viewingAssets:['spectator-23/spectator-23-viewing-01-smile.png','spectator-23/spectator-23-viewing-02-wave.png','spectator-23/spectator-23-viewing-03-phone-portrait.png','spectator-23/spectator-23-viewing-04-phone-landscape.png','spectator-23/spectator-23-viewing-05-clap.png','spectator-23/spectator-23-viewing-06-cheer.png','spectator-23/spectator-23-viewing-07-banzai.png','spectator-23/spectator-23-viewing-08-disappointed.png','spectator-23/spectator-23-viewing-09-call.png','spectator-23/spectator-23-viewing-10-thumbs-up.png'], walkingAssets:['spectator-23/spectator-23-walking-01-front.png','spectator-23/spectator-23-walking-02-right.png','spectator-23/spectator-23-walking-03-left.png','spectator-23/spectator-23-walking-04-back.png'], rarity:'common', useAsWalker:false, useAsSpectator:true, spectatorScale:1.3, walkerScale:1.3 },
  { id: 'spectator_101', displayName: '来場者 101', spectatorAsset: 'spectator-101/spectator-101-viewing-01-smile.png', walkingAssets: ['spectator-101/spectator-101-walking-01-front.png', 'spectator-101/spectator-101-walking-02-right.png', 'spectator-101/spectator-101-walking-03-left.png', 'spectator-101/spectator-101-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 1, walkerScale: 1.08 },
  { id: 'spectator_102', displayName: '来場者 102', spectatorAsset: 'spectator-102/spectator-102-viewing-01-smile.png', walkingAssets: ['spectator-102/spectator-102-walking-01-front.png', 'spectator-102/spectator-102-walking-02-right.png', 'spectator-102/spectator-102-walking-03-left.png', 'spectator-102/spectator-102-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 0.9025, walkerScale: 1 },
  { id: 'spectator_103', displayName: '来場者 103', spectatorAsset: 'spectator-103/spectator-103-viewing-01-smile.png', walkingAssets: ['spectator-103/spectator-103-walking-01-front.png', 'spectator-103/spectator-103-walking-02-right.png', 'spectator-103/spectator-103-walking-03-left.png', 'spectator-103/spectator-103-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 1, walkerScale: 1 },
  { id: 'spectator_104', displayName: '来場者 104', spectatorAsset: 'spectator-104/spectator-104-viewing-01-smile.png', viewingAssets: ['spectator-104/spectator-104-viewing-01-smile.png', 'spectator-104/spectator-104-viewing-02-wave.png', 'spectator-104/spectator-104-viewing-03-phone-portrait.png', 'spectator-104/spectator-104-viewing-04-phone-landscape.png', 'spectator-104/spectator-104-viewing-05-clap.png', 'spectator-104/spectator-104-viewing-06-cheer.png', 'spectator-104/spectator-104-viewing-07-banzai.png', 'spectator-104/spectator-104-viewing-08-disappointed.png'], walkingAssets: ['spectator-104/spectator-104-walking-01-front.png', 'spectator-104/spectator-104-walking-02-right.png', 'spectator-104/spectator-104-walking-03-left.png', 'spectator-104/spectator-104-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 1, walkerScale: 1 },
  { id: 'spectator_105', displayName: '来場者 105', spectatorAsset: 'spectator-105/spectator-105-viewing-01-smile.png', viewingAssets: ['spectator-105/spectator-105-viewing-01-smile.png', 'spectator-105/spectator-105-viewing-02-wave.png', 'spectator-105/spectator-105-viewing-03-phone-portrait.png', 'spectator-105/spectator-105-viewing-04-phone-landscape.png', 'spectator-105/spectator-105-viewing-05-clap.png', 'spectator-105/spectator-105-viewing-06-cheer.png', 'spectator-105/spectator-105-viewing-07-banzai.png', 'spectator-105/spectator-105-viewing-08-disappointed.png'], walkingAssets: ['spectator-105/spectator-105-walking-01-front.png', 'spectator-105/spectator-105-walking-02-right.png', 'spectator-105/spectator-105-walking-03-left.png', 'spectator-105/spectator-105-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 0.945, walkerScale: 0.9882 },
  { id: 'spectator_106', displayName: '来場者 106（若いカップル）', spectatorAsset: 'spectator-106/spectator-106-viewing-01-smile.png', viewingAssets: ['spectator-106/spectator-106-viewing-01-smile.png', 'spectator-106/spectator-106-viewing-02-wave.png', 'spectator-106/spectator-106-viewing-03-phone-portrait.png', 'spectator-106/spectator-106-viewing-04-phone-landscape.png', 'spectator-106/spectator-106-viewing-05-clap.png', 'spectator-106/spectator-106-viewing-06-cheer.png', 'spectator-106/spectator-106-viewing-07-banzai.png', 'spectator-106/spectator-106-viewing-08-disappointed.png', 'spectator-106/spectator-106-viewing-09-spare-a.png', 'spectator-106/spectator-106-viewing-10-spare-b.png'], walkingAssets: ['spectator-106/spectator-106-walking-01-front.png', 'spectator-106/spectator-106-walking-02-right.png', 'spectator-106/spectator-106-walking-03-left.png', 'spectator-106/spectator-106-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: true, spectatorScale: 0.95, walkerScale: 1 },
  { id: 'spectator_107', displayName: '\u6765\u5834\u8005 107\uff08\u5bb6\u65cf\uff09', spectatorAsset: 'spectator-107/spectator-107-viewing-01-smile.png', viewingAssets: ['spectator-107/spectator-107-viewing-01-smile.png'], walkingAssets: ['spectator-107/spectator-107-walking-01-front.png', 'spectator-107/spectator-107-walking-02-right.png', 'spectator-107/spectator-107-walking-03-left.png', 'spectator-107/spectator-107-walking-04-back.png'], rarity: 'common', useAsWalker: true, useAsSpectator: false, spectatorScale: 1.21, walkerScale: 1 },
  { id: 'spectator_108', displayName: '来場者 108（女子高校生4人組）', spectatorAsset: "spectator-108/spectator-108-viewing-01-smile.png", viewingAssets: ["spectator-108/spectator-108-viewing-01-smile.png","spectator-108/spectator-108-viewing-02-wave.png","spectator-108/spectator-108-viewing-03-phone-portrait.png","spectator-108/spectator-108-viewing-04-phone-landscape.png","spectator-108/spectator-108-viewing-05-clap.png","spectator-108/spectator-108-viewing-06-cheer.png","spectator-108/spectator-108-viewing-07-banzai.png","spectator-108/spectator-108-viewing-08-disappointed.png","spectator-108/spectator-108-viewing-09-spare-a.png","spectator-108/spectator-108-viewing-10-spare-b.png"], walkingAssets: ["spectator-108/spectator-108-walking-01-front.png","spectator-108/spectator-108-walking-02-right.png","spectator-108/spectator-108-walking-03-left.png","spectator-108/spectator-108-walking-04-back.png"], rarity: 'common', useAsWalker: true, useAsSpectator: false, spectatorScale: 1, walkerScale: 1, notes: '女子高校生4人組・楽器ケースを持つ歩行専用キャラクター。Git履歴から画像14枚を復旧' },
  { id: 'spectator_24', displayName: '父と娘', spectatorAsset: 'spectator-24/spectator-24-viewing-01-smile.png',
    viewingAssets: [
      'spectator-24/spectator-24-viewing-01-smile.png',
      'spectator-24/spectator-24-viewing-02-wave.png',
      'spectator-24/spectator-24-viewing-03-phone-portrait.png',
      'spectator-24/spectator-24-viewing-04-phone-landscape.png',
      'spectator-24/spectator-24-viewing-05-clap.png',
      'spectator-24/spectator-24-viewing-06-cheer.png',
      'spectator-24/spectator-24-viewing-07-banzai.png',
      'spectator-24/spectator-24-viewing-08-disappointed.png',
      'spectator-24/spectator-24-viewing-09-spare-a.png',
      'spectator-24/spectator-24-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-24/spectator-24-walking-01-front.png',
      'spectator-24/spectator-24-walking-02-right.png',
      'spectator-24/spectator-24-walking-03-left.png',
      'spectator-24/spectator-24-walking-04-back.png',
    ],
    rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, criticalEnabled: true, disappointedEnabled: false },
  { id: 'spectator_25', displayName: '母と息子', spectatorAsset: 'spectator-25/spectator-25-viewing-01-smile.png',
    viewingAssets: [
      'spectator-25/spectator-25-viewing-01-smile.png',
      'spectator-25/spectator-25-viewing-02-wave.png',
      'spectator-25/spectator-25-viewing-03-phone-portrait.png',
      'spectator-25/spectator-25-viewing-04-phone-landscape.png',
      'spectator-25/spectator-25-viewing-05-clap.png',
      'spectator-25/spectator-25-viewing-06-cheer.png',
      'spectator-25/spectator-25-viewing-07-banzai.png',
      'spectator-25/spectator-25-viewing-08-disappointed.png',
      'spectator-25/spectator-25-viewing-09-spare-a.png',
      'spectator-25/spectator-25-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-25/spectator-25-walking-01-front.png',
      'spectator-25/spectator-25-walking-02-right.png',
      'spectator-25/spectator-25-walking-03-left.png',
      'spectator-25/spectator-25-walking-04-back.png',
    ],
    rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, criticalEnabled: true, disappointedEnabled: false },
  { id: 'spectator_26', displayName: '10代の友人', spectatorAsset: 'spectator-26/spectator-26-viewing-01-smile.png',
    viewingAssets: [
      'spectator-26/spectator-26-viewing-01-smile.png',
      'spectator-26/spectator-26-viewing-02-wave.png',
      'spectator-26/spectator-26-viewing-03-phone-portrait.png',
      'spectator-26/spectator-26-viewing-04-phone-landscape.png',
      'spectator-26/spectator-26-viewing-05-clap.png',
      'spectator-26/spectator-26-viewing-06-cheer.png',
      'spectator-26/spectator-26-viewing-07-banzai.png',
      'spectator-26/spectator-26-viewing-08-disappointed.png',
      'spectator-26/spectator-26-viewing-09-spare-a.png',
      'spectator-26/spectator-26-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-26/spectator-26-walking-01-front.png',
      'spectator-26/spectator-26-walking-02-right.png',
      'spectator-26/spectator-26-walking-03-left.png',
      'spectator-26/spectator-26-walking-04-back.png',
    ],
    rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, criticalEnabled: true, disappointedEnabled: false },
  { id: 'spectator_27', displayName: '祖母と孫', spectatorAsset: 'spectator-27/spectator-27-viewing-01-smile.png',
    viewingAssets: [
      'spectator-27/spectator-27-viewing-01-smile.png',
      'spectator-27/spectator-27-viewing-02-wave.png',
      'spectator-27/spectator-27-viewing-03-phone-portrait.png',
      'spectator-27/spectator-27-viewing-04-phone-landscape.png',
      'spectator-27/spectator-27-viewing-05-clap.png',
      'spectator-27/spectator-27-viewing-06-cheer.png',
      'spectator-27/spectator-27-viewing-07-banzai.png',
      'spectator-27/spectator-27-viewing-08-disappointed.png',
      'spectator-27/spectator-27-viewing-09-spare-a.png',
      'spectator-27/spectator-27-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-27/spectator-27-walking-01-front.png',
      'spectator-27/spectator-27-walking-02-right.png',
      'spectator-27/spectator-27-walking-03-left.png',
      'spectator-27/spectator-27-walking-04-back.png',
    ],
    rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, criticalEnabled: true, disappointedEnabled: false },
  { id: 'spectator_28', displayName: '大人の友人', spectatorAsset: 'spectator-28/spectator-28-viewing-01-smile.png',
    viewingAssets: [
      'spectator-28/spectator-28-viewing-01-smile.png',
      'spectator-28/spectator-28-viewing-02-wave.png',
      'spectator-28/spectator-28-viewing-03-phone-portrait.png',
      'spectator-28/spectator-28-viewing-04-phone-landscape.png',
      'spectator-28/spectator-28-viewing-05-clap.png',
      'spectator-28/spectator-28-viewing-06-cheer.png',
      'spectator-28/spectator-28-viewing-07-banzai.png',
      'spectator-28/spectator-28-viewing-08-disappointed.png',
      'spectator-28/spectator-28-viewing-09-spare-a.png',
      'spectator-28/spectator-28-viewing-10-spare-b.png',
    ],
    walkingAssets: [
      'spectator-28/spectator-28-walking-01-front.png',
      'spectator-28/spectator-28-walking-02-right.png',
      'spectator-28/spectator-28-walking-03-left.png',
      'spectator-28/spectator-28-walking-04-back.png',
    ],
    rarity: 'common', useAsWalker: false, useAsSpectator: true, spectatorScale: 1.1, walkerScale: 1, criticalEnabled: true, disappointedEnabled: false },
] as const;
export const characterProfileById = Object.fromEntries(characterProfiles.map((profile) => [profile.id, profile])) as Record<string, CharacterProfile>;
/** Fixed visual-only locations for viewer characters. */
export const spectatorPlacements: Readonly<Record<string, SpectatorPlacement>> = {
  spectator_01: { x: -2.35, z: 4.45, sceneSlot: 0 },
  spectator_05: { x: 2.35, z: 4.40, sceneSlot: 1 },
  spectator_02: { x: -2.80, z: -4.65, sceneSlot: 6, baseHeight: 2.3625 },
  spectator_06: { x: -3.60, z: 1.48, sceneSlot: 7 },
  spectator_09: { x: -3.74, z: -0.84, sceneSlot: 8 },
  spectator_03: { x: -2.5, z: -3.23, sceneSlot: 12, baseHeight: 1.45 },
  spectator_07: { x: -2.0, z: 3.90, sceneSlot: 13, baseHeight: 1.45, viewingAsset: 'spectator-07/spectator-07-viewing-07-banzai.png' },
  spectator_10: { x: -4.55, z: -2.40, sceneSlot: 14 },
  spectator_04: { x: -3.25, z: 1.0, sceneSlot: 16, baseHeight: 1.595 },
  spectator_08: { x: -1.5, z: -3.25, sceneSlot: 17, baseHeight: 1.45 },
  spectator_11: { x: -1.0, z: -4.0, clearanceRadius: 0.60, audienceLayer: 'adult-rear' },
  spectator_12: { x: 3.0, z: -4.0, clearanceRadius: 0.60, audienceLayer: 'adult-rear' },
  spectator_13: { x: 2.0, z: -3.2, clearanceRadius: 0.60, audienceLayer: 'general' },
  spectator_16: { x: 3.2, z: -1.0, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_14: { x: 0, z: 3.95, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_15: { x: 2.5, z: 3.95, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_17: { x: 4.0, z: -2.5, baseHeight: 1.45, clearanceRadius: 1.0, audienceLayer: 'general' },
  spectator_18: { x: 4.25, z: 2.0, baseHeight: 1.45, clearanceRadius: 1.0, audienceLayer: 'adult-rear' },
  spectator_19: { x: -3.25, z: -1.0, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_20: { x: -3.25, z: -2.0, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_21: { x: 3.25, z: -2.0, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_22: { x: -3.2, z: 2.5, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_23: { x: 3.5, z: 1.0, baseHeight: 1.22, clearanceRadius: 0.35, audienceLayer: 'child-front' },
  spectator_101: { x: -4.15, z: 0.40 },
  spectator_102: { x: 4.0, z: 1.0 },
  spectator_103: { x: -3.85, z: 3.35 },
  spectator_104: { x: 3.85, z: 3.355 },
  spectator_105: { x: 1.0, z: -4.0, aspectRatio: 1374 / 1145, clearanceRadius: 0.95, audienceLayer: 'adult-rear' },
  spectator_106: { x: 4.0, z: -0.55, aspectRatio: 1374 / 1145 },
  spectator_24: { x: -4.85, z: 0.45, baseHeight: 2.09, aspectRatio: 2 / 3, clearanceRadius: 0.68, audienceLayer: 'adult-rear' },
  spectator_25: { x: 4.84, z: 1.95, baseHeight: 2.05, aspectRatio: 640 / 768, clearanceRadius: 0.68, audienceLayer: 'adult-rear' },
  spectator_26: { x: 4.81, z: -2.38, baseHeight: 1.97, aspectRatio: 640 / 768, clearanceRadius: 0.68, audienceLayer: 'adult-rear' },
  spectator_27: { x: -4.98, z: 3.15, baseHeight: 1.97, aspectRatio: 640 / 768, clearanceRadius: 0.68, audienceLayer: 'adult-rear' },
  spectator_28: { x: 0.85, z: -4.73, baseHeight: 2.1, aspectRatio: 2 / 3, clearanceRadius: 0.68, audienceLayer: 'adult-rear' },
};

/** Profiles marked useAsWalker are eligible for corridor walking. */
export const walkerCharacterProfiles = characterProfiles.filter((profile) => profile.useAsWalker);
