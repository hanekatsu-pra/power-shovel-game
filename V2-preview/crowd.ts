import { characterProfileById, spectatorPlacements } from '../src/three/characterProfiles';
import { MathUtils, Sprite, type Group, type Texture, type Vector3 } from 'three';

type Fence = { halfW: number; halfD: number; fenceCenterZ: number };
type Walker = { characterId: string; sprite: Sprite; poseTextures: Texture[]; route: Vector3[]; routeProgress: number };

// Same order as CharacterProfile.walkingAssets. The view's ground-plane axes
// stay well defined even in a steep overhead shot. Hold a pose for an extra
// ~6 degrees at a diagonal so small swipes don't toggle the illustration.
const FRONT = 0, RIGHT = 1, LEFT = 2, BACK = 3;
function direction(previous: number, x: number, z: number, rightX: number, rightZ: number) {
  const side = x * rightX + z * rightZ;
  const front = z * rightX - x * rightZ;
  const best = Math.max(Math.abs(front), Math.abs(side));
  const held = previous === FRONT ? front : previous === RIGHT ? side :
    previous === LEFT ? -side : previous === BACK ? -front : -Infinity;
  if (held >= best * 0.81) return previous;
  if (Math.abs(side) > Math.abs(front)) return side > 0 ? RIGHT : LEFT;
  return front >= 0 ? FRONT : BACK;
}

// Walking PNG dimensions and visible alpha bounds: width, height, left,
// top, right and bottom. Measured once from the four original cuts per person.
type ArtBounds = readonly [number, number, number, number, number, number];
const walkingBounds: Record<string, readonly ArtBounds[]> = {
  spectator_01: [[512,768,20,19,492,748],[714,768,12,19,700,747],[582,768,12,19,567,748],[524,768,12,19,510,748]],
  spectator_02: [[512,768,28,10,484,754],[513,768,14,30,508,738],[513,768,14,16,498,744],[512,768,32,4,466,752]],
  spectator_05: [[512,768,20,6,492,758],[512,768,8,24,506,718],[512,768,6,16,506,732],[512,768,34,8,484,746]],
  spectator_06: [[512,768,20,4,504,752],[512,768,10,6,510,740],[512,768,6,6,506,742],[512,768,40,10,492,736]],
  spectator_09: [[512,768,18,10,494,754],[512,768,8,6,504,734],[512,768,6,12,504,724],[512,768,32,4,494,748]],
  spectator_10: [[512,768,38,10,502,750],[512,768,10,22,510,714],[512,768,10,42,504,732],[512,768,30,8,500,746]],
  spectator_12: [[512,768,38,8,464,748],[512,768,8,8,506,752],[512,768,8,12,502,734],[512,768,36,8,464,742]],
  spectator_13: [[512,768,38,2,478,754],[582,768,6,6,574,754],[552,768,6,2,542,754],[512,768,18,2,494,754]],
  spectator_17: [[512,768,20,2,492,756],[512,768,10,6,506,730],[512,768,4,6,508,730],[512,768,22,6,502,756]],
  spectator_18: [[512,768,30,12,486,756],[770,768,8,10,762,758],[760,768,8,10,750,758],[512,768,30,10,482,758]],
  spectator_101: [[512,768,52,8,466,748],[512,768,16,16,510,740],[512,768,4,12,508,748],[512,768,36,14,460,748]],
  spectator_102: [[512,768,24,38,486,728],[630,768,26,32,602,734],[651,768,26,32,626,734],[556,768,26,32,530,734]],
  spectator_103: [[642,768,26,32,614,734],[668,768,26,32,642,734],[702,768,24,32,674,734],[648,768,26,32,622,734]],
  spectator_104: [[512,768,16,10,428,742],[828,768,8,10,820,742],[881,768,8,10,872,742],[599,768,8,10,592,742]],
  spectator_105: [[768,640,118,4,588,622],[768,640,94,4,672,622],[768,640,142,4,626,622],[768,640,140,4,626,622]],
  spectator_106: [[768,640,148,6,606,632],[768,640,120,6,674,626],[768,640,86,4,676,636],[768,637,156,4,636,620]],
  spectator_107: [[768,662,26,4,752,650],[913,662,8,4,904,648],[918,662,8,4,910,650],[877,662,8,4,868,648]],
  spectator_108: [[1374,1145,22,6,1366,1128],[1374,1145,28,44,1372,1096],[1374,1145,4,52,1368,1098],[1374,1145,50,48,1340,1106]],
};

const walkingHeights: Record<string, number> = {
  spectator_01: 1.79,
  spectator_02: 1.73,
  spectator_13: 1.46,
  spectator_101: 1.82,
  spectator_108: 1.63,
};

function fitWalkingArt(sprite: Sprite, id: string, pose: number, texture: Texture) {
  const image = texture.image as HTMLImageElement;
  const bounds = walkingBounds[id]?.[pose];
  const [width, height, left, top, right, bottom] =
    bounds?.[0] === image.width && bounds?.[1] === image.height
      ? bounds : [image.width, image.height, 0, 0, image.width - 1, image.height - 1];
  // Match the illustrated storefront scale, keeping each person's relative height.
  const scale = 1.416 * (walkingHeights[id] ?? 1.76) / (bottom - top + 1);
  sprite.center.set((left + right + 1) / (2 * width), 1 - (bottom + 1) / height);
  sprite.scale.set(width * scale, height * scale, 1);
  sprite.updateMatrixWorld();
}

// Guard the feet against the cone bases once, when the scene is built. The
// screen-facing rectangle includes invisible padding and changes orientation
// with the camera. Its corners must never control a whole group's opacity.
function keepFeetOutsideFence(sprite: Sprite, fence: Fence) {
  const p = sprite.parent!.position;
  const dz = p.z - fence.fenceCenterZ;
  const dxToRail = Math.abs(p.x) - fence.halfW;
  const dzToRail = Math.abs(dz) - fence.halfD;
  const clearance = 0.20; // 39.6 cm cone base
  if (Math.max(dxToRail, dzToRail) >= clearance) return;
  if (dxToRail > dzToRail) p.x = Math.sign(p.x) * (fence.halfW + clearance);
  else p.z = fence.fenceCenterZ + Math.sign(dz || 1) * (fence.halfD + clearance);
}

// Tallest child's head-to-sole height in each 768 px neutral viewing cut.
// Raised hands in reaction cuts do not count toward the reference height.
const childViewingHeights: Readonly<Partial<Record<string, number>>> = {
  spectator_03: 733, spectator_04: 733, spectator_07: 715, spectator_08: 727,
  spectator_14: 727, spectator_15: 685, spectator_16: 721, spectator_19: 697,
  spectator_20: 709, spectator_21: 721, spectator_22: 709, spectator_23: 721,
};
const childReferenceId = 'spectator_21';
const childReferenceHeight = spectatorPlacements[childReferenceId].baseHeight! *
  characterProfileById[childReferenceId].spectatorScale * 1.21;

// Visible head-to-sole fraction of the tallest adult in each neutral cut.
// For stroller groups this ends at the adult's shoes, above the wheels.
const adultViewingFractions: Readonly<Partial<Record<string, number>>> = {
  spectator_01: 733 / 768, spectator_02: 745 / 768, spectator_05: 751 / 768,
  spectator_06: 739 / 768, spectator_09: 727 / 768, spectator_10: 721 / 768,
  spectator_12: 739 / 768, spectator_17: 721 / 768, spectator_18: 751 / 768,
  spectator_24: 745 / 768, spectator_25: 727 / 768, spectator_27: 727 / 768,
  spectator_28: 739 / 768, spectator_102: 709 / 768, spectator_103: 703 / 768,
  spectator_104: 670 / 768, spectator_105: 615 / 640, spectator_106: 625 / 640,
};
const adultReferenceId = 'spectator_06';
const adultReferenceHeight = (spectatorPlacements[adultReferenceId].baseHeight ?? 2.25) *
  characterProfileById[adultReferenceId].spectatorScale * 1.21 * adultViewingFractions[adultReferenceId]!;

// Adult heights are independent of the children's reference. The taller
// children and the four flag corners need a little more headroom behind them.
const adultScale = 1.10;
const rearScale: Readonly<Partial<Record<string, number>>> = {
  spectator_09: 1.15, spectator_18: 1.15, spectator_25: 1.15, spectator_106: 1.15,
  spectator_17: 1.20, spectator_28: 1.20, spectator_102: 1.20, spectator_103: 1.20,
  spectator_10: 1.25, // Clear the red flag at the escalator corner.
};
const rearStudents = new Set(['spectator_11', 'spectator_101']);
const individualScales: Readonly<Partial<Record<string, number>>> = {
  spectator_01: 1.10, spectator_02: 1.10, spectator_05: 1.10, spectator_12: 1.10,
  spectator_13: 1.10, spectator_14: 1.10, spectator_21: 1.10, spectator_26: 1.10,
  spectator_23: 0.90, spectator_104: 0.90,
};

// A screen-facing sprite at the near edge can lie across the pool in a
// bird's-eye view. Foreshorten it uniformly about its feet, preserving the
// drawing's aspect ratio. Ordinary views and the far row keep their size.
function fitAudienceView(sprite: Sprite, fence: Fence) {
  const { x, z } = sprite.parent!.position;
  const dz = z - fence.fenceCenterZ;
  const radius = Math.hypot(x, dz);
  const fullHeight = sprite.scale.y;
  let fullWidth = sprite.scale.x;
  let lastReady: Texture | null = null;
  let pending: Texture | null = null;
  sprite.onBeforeRender = (_renderer, _scene, camera) => {
    // Some ambient cuts load on first use. Keep the previous drawing on
    // screen for this frame without losing the requested texture.
    const map = sprite.material.map;
    if (map?.image) {
      lastReady = map;
    } else if (map && lastReady) {
      pending = map;
      sprite.material.map = lastReady;
    }
    // Wide poses (especially 102 and 103 cheering) need their own aspect.
    const image = lastReady?.image as HTMLImageElement | undefined;
    if (image?.height) fullWidth = fullHeight * (image.width / image.height);
    const basis = camera.matrixWorld.elements;
    const overhead = MathUtils.smoothstep(basis[9], 0.62, 0.96);
    const towardField = -(x * basis[4] + dz * basis[6]) / radius;
    const amount = overhead * MathUtils.smoothstep(towardField, 0, 0.85);
    const factor = 1 - 0.57 * amount;
    const height = fullHeight * factor;
    const width = fullWidth * factor;
    if (sprite.scale.y !== height || sprite.scale.x !== width) {
      sprite.scale.set(width, height, 1);
      sprite.updateMatrixWorld();
    }
    sprite.material.rotation = -0.32 * amount * (x * basis[0] + dz * basis[2]) / radius;
  };
  sprite.onAfterRender = () => {
    if (pending) {
      sprite.material.map = pending;
      pending = null;
    }
    // Three.js checks the frustum before onBeforeRender. Never carry a
    // foreshortened bounding sphere over to the next camera angle.
    if (sprite.scale.y !== fullHeight) {
      sprite.scale.set(fullWidth, fullHeight, 1);
      sprite.updateMatrixWorld();
    }
  };
}

export function setupAudience(group: Group, fence: Fence) {
  group.traverse(sprite => {
    if (!(sprite instanceof Sprite) || !sprite.name.endsWith('__handdrawn_billboard')) return;
    const id: string = sprite.userData.ownerId;
    const childHeight = childViewingHeights[id];
    const adultFraction = adultViewingFractions[id];
    let height = sprite.scale.y * 1.10;
    if (childHeight) {
      height = childReferenceHeight * childViewingHeights[childReferenceId]! / childHeight;
    } else if (adultFraction) {
      height = adultReferenceHeight * (rearScale[id] ?? adultScale) / adultFraction;
    } else if (rearStudents.has(id)) {
      height *= 1.10;
    }
    sprite.scale.multiplyScalar(height * (individualScales[id] ?? 1) / sprite.scale.y);
    keepFeetOutsideFence(sprite, fence);
    // Garlands are drawn last. Only the opaque parts of the spectator
    // should block decorations behind them, never the transparent margins.
    sprite.material.alphaTest = 0.08;
    sprite.material.depthWrite = true;
    fitAudienceView(sprite, fence);
  });
}

export function setupWalkers(walkers: Walker[]) {
  for (const walker of walkers) {
    const { sprite, route } = walker;
    let current = -1;
    let fittedPose: Texture | undefined;
    sprite.onBeforeRender = (_renderer, _scene, camera) => {
      const n = route.length - 1;
      const i = Math.min(n - 1, Math.floor(walker.routeProgress * n));
      const a = route[i], b = route[i + 1];
      const basis = camera.matrixWorld.elements;
      current = direction(current, b.x - a.x, b.z - a.z, basis[0], basis[2]);
      const pose = walker.poseTextures[current];
      if (pose.image && fittedPose !== pose) {
        sprite.material.map = pose;
        fitWalkingArt(sprite, walker.characterId, current, pose);
        fittedPose = pose;
      }
    };
  }
}
