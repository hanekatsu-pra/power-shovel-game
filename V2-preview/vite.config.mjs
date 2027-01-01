import base from '../vite.config.ts';

function replaceSection(source, first, next, replacement) {
  const start = source.indexOf(first);
  const end = source.indexOf(next, start);
  if (start < 0 || end < 0) throw Error('Missing V2 section: ' + first);
  return source.slice(0,start) + replacement + '\n' + source.slice(end);
}

function excavator(source) {
  let code = replaceSection(source, '// Center Chassis Frame', 'this.upperStructureGroup =', 
    'tracks(this.undercarriageGroup); this.undercarriageGroup.rotation.y = Math.PI;');
  code = replaceSection(code, '// Main Cabin Body', 'this.boomJoint =', 'body(this.upperStructureGroup);');
  code = replaceSection(code, '// Boom Root Pivot Pin', 'this.armJoint =', '');
  code = replaceSection(code, 'const armPin =', 'this.bucketJoint =', '');
  code = code.replace('// Initial angles', 'this.updateGear = workingGear(this);')
    .replace('this.updateWorldPositions();', 'this.updateGear(); this.updateWorldPositions();');
  return [
    "import { tracks } from '../../V2-preview/art.mjs';",
    "import { body } from '../../V2-preview/body.mjs';",
    "import { workingGear } from '../../V2-preview/workingGear.mjs';",
    code
  ].join('\n');
}

// Only the preview entry uses this camera. Fail visibly if a Rev5 hook moves.
function insert(source, anchor, replacement) {
  if (!source.includes(anchor)) throw Error('Missing V2 camera hook: ' + anchor);
  return source.replaceAll(anchor, replacement);
}

function gameCamera(source) {
  source = "import { addFloorAxes } from '../V2-preview/floorAxes';\n" + source;
  let code = insert(source, "'leftRear' | 'centerRear' | 'cab'", "CameraMode");
  code = insert(code, 'scene.add(constructionScene.sceneGroup);', `$&
    if (DEBUG) addFloorAxes(constructionScene.sceneGroup);
    scene.onBeforeRender = (_renderer, _scene, view) => constructionScene.atrium.prepare(view);`);
  code = insert(code, "// Cycle camera angle", `
    const freeCamera = useFreeCamera(canvasRef,
      cameraMode === 'orbit' && !isGuideOpen && !stats.isGameOver && entryScreen === 'game');
  `);
  code = insert(code, "if (prev === 'centerRear') return 'cab';",
    "$&\n      if (prev === 'cab') return 'orbit';");
  code = insert(code, 'const currentCameraMode = cameraModeRef.current;', `$&
      if (currentCameraMode === 'orbit') {
        renderer.render(scene, freeCamera.view(camera.aspect));
        return;
      }`);
  code = insert(code, '<GameHUD', "{cameraMode === 'orbit' && <FreeViewHint />}\n      $&");
  code = insert(code, 'onCycleCamera={handleCycleCamera}', "$&\n        onResetView={() => setCameraMode('leftRear')}");
  return "import { type CameraMode, FreeViewHint, useFreeCamera } from '../V2-preview/FreeView';\n" + code;
}

function viewControls(source) {
  let code = insert(source, "cameraMode: 'leftRear' | 'centerRear' | 'cab';",
    "cameraMode: CameraMode;\n  onResetView: () => void;");
  code = insert(code, '  onCycleCamera,', '  onCycleCamera,\n  onResetView,');
  code = replaceSection(code.replaceAll('\r\n', '\n'), '<button\n                id="toggle-camera-view-btn"', '</div>',
    '<CameraSwitch mode={cameraMode} cycle={onCycleCamera} reset={onResetView} />');
  return "import { type CameraMode, CameraSwitch } from '../../V2-preview/FreeView';\n" + code;
}

// Shift the pool and its chute together in the preview; keep the conveyor and excavator in place.
const poolShiftZ = -0.34;
const poolWallHeight = 0.66;

function poolScene(source) {
  let code = insert(source, 'new THREE.Vector3(0, 0.15, 2.25)',
    `new THREE.Vector3(0, 0.15, 2.25 + (${poolShiftZ}))`);
  code = insert(code, 'const poolDepth = 0.38;', `const poolDepth = ${poolWallHeight};`);
  code = insert(code, 'chute.position.set(1.22, 1.00, 3.22);',
    `chute.position.set(1.22, 1.00, 3.22 + (${poolShiftZ}));`);
  return insert(code, 'guide.position.set(1.22, 1.03, 3.22 + gz);',
    'guide.position.set(1.22, 1.03, chute.position.z + gz);');
}

function poolPhysics(source) {
  let code = insert(source, 'wallY: 0.38,', `wallY: ${poolWallHeight},`);
  // Keep the existing fill level when raising the walls.
  code = insert(code, 'this.poolBounds.wallY - r - 0.008', 'this.ballSurfaceY + 0.05 - r - 0.008');
  return insert(code, 'this.spawnMassiveBalls(pitCenter);', `
    this.poolBounds.minZ = pitCenter.z - 1.16;
    this.poolBounds.maxZ = pitCenter.z + 1.16;
    this.spawnMassiveBalls(pitCenter);`);
}

function returnScene(source) {
  source = insert(source, 'const basketX = 1.85;', 'const basketX = 1.22 + basket.halfWidth + basket.wallThickness;');
  source = insert(source, 'const basketZ = 1.75;', 'const basketZ = this.poolBounds.minZ + 0.66;');
  let code = insert(source, 'public returnTrajectory?: ReturnUnitTrajectory;',
    '$&\n  public spinScrew = (_time: number) => {};');
  code = insert(code, 'this.buildDumpBasket(celGradient);', 'buildHopper(this.dumpTruckGroup);');
  for (const [old, next] of [
    ['basketX - 0.58', 'basketX - basket.halfWidth'],
    ['basketX + 0.58', 'basketX + basket.halfWidth'],
    ['basketZ - 0.72', 'basketZ - basket.halfLength'],
    ['basketZ + 0.72', 'basketZ + basket.halfLength'],
    ['floorY: 0.36', 'floorY: basket.floorCenter'],
    ['wallHeight: 0.65', 'wallHeight: basket.rim - basket.floorCenter'],
    ['new THREE.Vector3(basketX, 0.45, basketZ)', 'new THREE.Vector3(basketX, basket.floorCenter, basketZ)'],
  ]) code = insert(code, old, next);
  code = replaceSection(code, 'const returnUnitX =', "registerObjectId(this.returnUnitGroup",
    'const screw = buildScrew(this.returnUnitGroup, basketX, basketZ);\n    this.returnTrajectory = screw.trajectory;\n    this.spinScrew = screw.spin;');
  return "import { basket, buildHopper, buildScrew } from '../../V2-preview/ballReturn';\n" + code;
}

function returnPhysics(source) {
  let code = insert(source, 'private returnClock: number = 0;', '$&\n  public get screwTime() { return this.returnClock; }');
  code = insert(code, 'const laneOffset = this.getReturnLaneOffset(i);', 'const laneOffset = i % 2 ? 0.06 : -0.06;');
  code = replaceSection(code.replaceAll('\r\n', '\n'), 'b.x = THREE.MathUtils.lerp(\n            dumpBed.center.x', 'if (t >= 1) {',
    `const step = Math.min(1, dt / Math.max(dt, 0.975 - this.ballReturnTimers[i] + dt));
          b.x = THREE.MathUtils.lerp(b.x, this.returnTrajectory.conveyorBottom.x + laneOffset, step);
          b.z = THREE.MathUtils.lerp(b.z, this.returnTrajectory.conveyorBottom.z, step);
          b.y = THREE.MathUtils.lerp(b.y, this.returnTrajectory.conveyorBottom.y, step);`);
  code = insert(code, 'this.ballReturnTimers[i] / 3.6', 'this.ballReturnTimers[i] / transportTime');
  code = insert(code, 'b.z = this.returnTrajectory.conveyorBottom.z;',
    'b.z = THREE.MathUtils.lerp(this.returnTrajectory.conveyorBottom.z, this.returnTrajectory.conveyorTop.z, t);');
  code = insert(code, 'b.y <= dumpBed.floorY + dumpBed.wallHeight + 0.35',
    'b.y <= dumpBed.floorY + dumpBed.wallHeight + r && b.vy <= 0');
  code = insert(code, 'const [candidateX, candidateZ] = BASKET_LANDING_SLOTS[slot];', 'const [slotX, slotZ] = BASKET_LANDING_SLOTS[slot];\n            const candidateX = slotX * 0.86;\n            const candidateZ = slotZ * 0.86;');
  code = insert(code, 'b.x = dumpBed.center.x + localX;', 'b.x = dumpBed.center.x + localX * 0.86;');
  code = insert(code, 'b.z = dumpBed.center.z + localZ;', 'b.z = dumpBed.center.z + localZ * 0.86;');
  return "import { transportTime } from '../../V2-preview/ballReturn';\n" + code;
}

function basketCollision(source) {
  let code = replaceSection(source, 'const dumpSideWallMaxY =', 'for (const point of points) {',
    `const dumpSideWallMaxY = dumpBed.floorY + dumpBed.wallHeight;
          const dumpFrontWallMaxY = dumpSideWallMaxY;
          const dumpRearWallMaxY = dumpSideWallMaxY;
          const dumpMinX = dumpBed.minX - .02;
          const dumpMaxX = dumpBed.maxX + .02;
          const dumpMinZ = dumpBed.minZ - .02;
          const dumpMaxZ = dumpBed.maxZ + .02;`);
  code = insert(code, 'dumpBasket = Math.max(', `if (point.x >= dumpBed.minX && point.x <= dumpBed.maxX &&
                point.z >= dumpBed.minZ && point.z <= dumpBed.maxZ &&
                Math.abs(point.y - dumpBed.floorY) <= 0.03) {
              dumpBasket = Math.max(dumpBasket, 0.03 - Math.abs(point.y - dumpBed.floorY));
            }
            $&`);
  return insert(code, 'const scoopedNow = sim.getScoopedCount();',
    'constructionScene.spinScrew(sim.screwTime);\n      $&');
}

function crowd(source) {
  // Reuse the original preloaded reaction frames for the initial pose.
  let code = insert(source, "import { characterProfileById, characterProfiles, spectatorPlacements } from './characterProfiles';",
    "import { characterProfileById, characterProfiles, spectatorPlacements } from '../../V2-preview/audienceProfiles';");
  code = insert(code,
    '[-3.42, -3.42], [3.42, -3.42], [3.42, 4.12], [-3.42, 4.12],',
    '[-2.55, -2.60], [2.55, -2.60], [2.55, 3.30], [-2.55, 3.30],');
  code = insert(code, 'new THREE.TextureLoader().load(illustrationUrl)',
    'this.spectatorCutTextures[placement.viewingAsset ?? illustratedProfile.spectatorAsset] ?? $&');
  code = insert(code, 'new THREE.TextureLoader().load(viewingUrl)',
    'this.spectatorCutTextures[placement.viewingAsset ?? profile.spectatorAsset] ?? $&');
  // Share the actual pole positions with the preview's audience layout.
  code = insert(code, 'this.sceneGroup.add(fenceGroup);',
    '$&\n    return { halfW, halfD, fenceCenterZ };');
  code = insert(code, 'this.buildSafetyFence(celGradient);', 'const fence = $&');
  code = insert(code, 'this.buildSpectatorTestModels(celGradient);',
    'this.buildSpectatorTestModels(celGradient, fence);');
  code = insert(code, 'private buildSpectatorTestModels(celGradient: THREE.CanvasTexture)',
    'private buildSpectatorTestModels(celGradient: THREE.CanvasTexture, fence: Parameters<typeof setupAudience>[1])');
  code = insert(code, 'this.sceneGroup.add(spectators);',
    'setupAudience(spectators, fence);\n    $&');
  code = insert(code, 'this.sceneGroup.add(walkers);', 'setupWalkers(this.mallWalkers);\n    $&');
  code = insert(code, 'const safeRoute = this.ensureMallWalkerRouteAvoidsSofa(spec.route);', `const centralRoute = this.ensureMallWalkerRouteAvoidsSofa(spec.route);
      const extend = (p, index) => {
        const side = Math.sign(p.z);
        // Decorative walkers only traverse the nearer half of the long corridor.
        return [new THREE.Vector3(p.x, 0, side * (21.5 + (index % 3) * .8))];
      };
      const waypoints = [
        ...extend(centralRoute[0], index).reverse(),
        ...centralRoute,
        ...extend(centralRoute[centralRoute.length - 1], index),
      ];
      // Sample by distance because the animation gives each segment equal time.
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < waypoints.length; i++) {
        path.add(new THREE.LineCurve3(waypoints[i - 1], waypoints[i]));
      }
      const distance = path.getLength();
      const segments = Math.ceil(distance / 0.18);
      const safeRoute = Array.from({ length: segments + 1 }, (_, i) => path.getPoint(i / segments));
      const routeSpeed = (0.34 + (index % 6) * 0.012) / distance;`);
  code = insert(code, 'walkerSpecs.forEach((spec, index) => {', `
    const extraWalkers = [0, 3, 1, 5].map((lane, extra) => ({
      ...walkerSpecs[lane], id: 'mall_walker_' + String(walkerSpecs.length + extra + 1).padStart(2, '0'),
      characterPoolIndex: walkerSpecs.length + extra,
    }));
    walkerSpecs.push(...extraWalkers);
    $&`);
  code = insert(code, 'const startDelay = index * 5;', `
      const initialProgress = [0.48, 0.52, 0.39, 0.55, 0.37, 0.44, 0.63, 0.68, 0.33, 0.58][index];
      const startDelay = 0;
  `);
  code = insert(code, 'sprite.position.copy(safeRoute[0]);', 'sprite.position.copy(path.getPoint(initialProgress));');
  code = insert(code, 'routeProgress: 0, phase: index * 1.9', 'routeProgress: initialProgress, phase: index * 1.9');
  code = insert(code, 'baseRouteSpeed: spec.routeSpeed', 'baseRouteSpeed: routeSpeed');
  code = insert(code, 'route: safeRoute, sprite', 'route: safeRoute, routeSpeed, sprite');
  code = insert(code, 'this.updateMallWalkerScale(walker.sprite, walker.characterId, walker.sprite.position.z);', '');
  // The lane still controls position, speed and character changes. Select
  // poses at draw time using the camera that is actually rendering the scene.
  code = replaceSection(code, 'const walksTowardBack = walker.route', '    });', '');
  code = insert(code, 'decorationGroup.add(nobori);', '$&\n      addNoboriBase(decorationGroup, nobori);');
  return "import { setupAudience, setupWalkers } from '../../V2-preview/crowd';\n" +
    "import { addNoboriBase } from '../../V2-preview/noboriBase';\n" + code;
}

export default async function configure(env) {
  const config = await base(env);
  config.cacheDir = 'V2-preview/.vite';
  config.build = { outDir: 'V2-preview/dist' };
  config.plugins.unshift({
    name: 'v2-local-art',
    enforce: 'pre',
    transform(source, id) {
      if (id.endsWith('/src/App.tsx')) {
        // The first animation timestamp can predate scene initialization.
        // Local preview only. Both diagnostics follow this tab's URL on page load.
        const preview = insert(source, 'const DEBUG = import.meta.env.DEV;',
          "const DEBUG = import.meta.env.DEV && new URLSearchParams(window.location.search).get('debug') === '1';");
        return basketCollision(gameCamera(preview))
          .replace('className="mobile-debug-hidden"', 'className="v2-debug-panel"')
          .replace('Math.min((currentTime - lastTime) / 1000, 0.05)', 'Math.max(0, Math.min((currentTime - lastTime) / 1000, 0.05))')
          .replaceAll('1.95, 2.1, -2.15', '2.38, 2.16, -2.82')
          .replaceAll('-0.2, 0.65, 2.1', '-0.2, 0.49, 1.45');
      }
      if (id.endsWith('/components/DebugPanel.tsx')) {
        // Fit the original readouts above the left joystick, including at 720p.
        return source.replace('top: 96,', 'top: 76,')
          .replace('fontSize: 12,', "fontSize: 'clamp(8px, calc((100dvh - 250px) / 46), 12px)',")
          .replace('lineHeight: 1.6,', 'lineHeight: 1.4,');
      }
      if (id.endsWith('/components/GameHUD.tsx')) return viewControls(source);
      if (id.endsWith('/components/LeverGuideModal.tsx')) {
        return "import { FreeViewGuide } from '../../V2-preview/FreeView';\n" +
          insert(source, '{/* Game modes */}', '<FreeViewGuide />\n        $&');
      }
      if (id.endsWith('/three/excavatorModel.ts')) return excavator(source);
      if (id.endsWith('/three/physicsSim.ts')) return returnPhysics(poolPhysics(source));
      if (id.endsWith('/three/constructionScene.ts')) {
        let code = crowd(returnScene(poolScene(source)).replaceAll('\r\n', '\n'));
        code = insert(code, 'public sceneGroup: THREE.Group;', '$&\n  public atrium!: ReturnType<typeof mall>;');
        code = insert(code, 'rearBanner.rotation.y = Math.PI;', 'rearBanner.rotation.set(0, 0, 0);');
        code = insert(code, 'this.buildMallWalkers();',
          '$&\n      this.atrium.populate(this.mallWalkerPoseSets, this.mallWalkerCharacterPool, this.mallWalkers);');
        return "import { mall } from '../../V2-preview/atrium';\n" +
          insert(code, 'this.sceneGroup.add(background);', 'this.atrium = mall(background, leftShopBackdropTexture);\n    $&');
      }
    }
  });
  return config;
}
