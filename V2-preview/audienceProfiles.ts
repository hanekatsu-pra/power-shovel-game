import {
  type CharacterProfile,
  characterProfiles as originalProfiles,
  spectatorPlacements as originalPlacements,
  type SpectatorPlacement,
} from '../src/three/characterProfiles';

const previewProfiles = originalProfiles.map(profile => profile.id === 'spectator_13'
  ? {...profile, spectatorScale: profile.spectatorScale * 1.10}
  : profile);
export const characterProfiles = previewProfiles;
export const characterProfileById = Object.fromEntries(characterProfiles.map(profile=>[profile.id,profile])) as Record<string,CharacterProfile>;

// Foot positions in metres, in the same X/Y order as the floor markings (Three.js X/Z).
// Each seat owns both coordinates. A one-axis adjustment cannot reset the other axis.
const seats: Readonly<Record<string, readonly [number, number]>> = {
  // Front row (+Y, scoreboard). Keep the red stroller and friends in the centre.
  spectator_07: [-2.50, 4.87],
  spectator_104: [-0.90, 5.00],
  spectator_26: [0.95, 5.00],
  spectator_15: [2.40, 4.90],

  // Front row (+X, basket).
  spectator_21: [4.20, -2.30],
  spectator_16: [4.15, -0.60],
  spectator_23: [4.10, 1.43],
  spectator_14: [4.20, 3.35],

  // Front row (−Y). The green stroller needs an open sightline to the baby.
  spectator_03: [-2.35, -4.15],
  spectator_08: [-0.85, -4.16],
  spectator_105: [0.85, -4.70],
  spectator_13: [2.50, -4.20],

  // Front row (−X, escalators).
  spectator_20: [-4.15, -2.55],
  spectator_19: [-4.20, -1.00],
  spectator_04: [-4.20, 1.15],
  spectator_22: [-4.10, 3.35],

  // Staggered rear rows, starting at the scoreboard.
  spectator_01: [-2.80, 5.88],
  spectator_05: [2.70, 5.90],

  spectator_17: [5.42, -2.91],
  spectator_106: [6.05, -1.56],
  spectator_18: [6.05, -0.09],
  spectator_25: [5.25, 1.40],
  spectator_101: [5.18, 2.58],
  spectator_102: [5.15, 4.15],

  spectator_02: [-2.76, -5.32],
  spectator_11: [-1.38, -5.18],
  spectator_12: [2.84, -5.36],

  spectator_10: [-5.14, -5.31],
  spectator_09: [-5.68, -3.12],
  spectator_28: [-5.79, -1.86],
  spectator_24: [-5.40, -0.25],
  spectator_06: [-5.85, 1.20],
  spectator_27: [-5.50, 2.59],
  spectator_103: [-5.85, 4.25],
};

export const spectatorPlacements: Readonly<Record<string, SpectatorPlacement>> = Object.fromEntries(
  Object.entries(originalPlacements).map(([id, placement]) => {
    const seat = seats[id];
    return [id, seat ? { ...placement, x: seat[0], z: seat[1] } : placement];
  }),
);
