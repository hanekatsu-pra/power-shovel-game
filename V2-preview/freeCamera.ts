import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

const RAD = Math.PI / 180;
const HOME = { yaw: -110 * RAD, elevation: 39 * RAD, distance: 5.05 };
const EYE_LEVEL = 11 * RAD;
const MIN_ANGLE = -43 * RAD;
// At a perfectly vertical view the hand-drawn spectators intersect the floor.
const MAX_ANGLE = 80 * RAD;
const MIN_RADIUS = 2.85;
const MIN_DISTANCE = 1.85;
const MAX_DISTANCE = 6.25;

// Keep low viewpoints inside the safety barriers. Higher ones can clear
// the spectators, but must still stay inside the mall's overhead trim.
function roomFor(angle: number) {
  return MathUtils.clamp(MIN_RADIUS + (angle / RAD - 13) * 0.095, MIN_RADIUS, MAX_DISTANCE);
}

type Point = { x: number; y: number };

export class FreeCamera {
  private readonly pose = { ...HOME };
  private readonly camera = new PerspectiveCamera(48, 1, 0.1, 60);
  private readonly target = new Vector3();

  // This camera belongs to the floor, independent of the slewing upper body.
  // Never write into the application's three tracking presets or joint state.
  view(aspect: number) {
    const { yaw, elevation, distance } = this.pose;
    const camera = this.camera;
    // Use the lens at the limits of the safe orbit. This keeps zoom independent
    // of tilt and restores the selected distance after looking up or down.
    const radius = MathUtils.clamp(distance, MIN_RADIUS, roomFor(elevation));
    const baseZoom = radius < distance ? Math.pow(radius / distance, 0.65) : radius / distance;
    const zoom = baseZoom * (1 - 0.09 * MathUtils.smoothstep(EYE_LEVEL - elevation, 0, 18 * RAD));
    if (camera.aspect !== aspect || camera.zoom !== zoom) {
      camera.aspect = aspect;
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    this.target.set(0, 0.74, 0.34 * MathUtils.smoothstep(radius, MIN_RADIUS, HOME.distance));
    // Once at eye level, tilt the lens instead of orbiting through the floor.
    // This never moves the camera into the audience or the balcony above it.
    camera.position.setFromSphericalCoords(radius, Math.PI / 2 - Math.max(elevation, EYE_LEVEL), yaw).add(this.target);
    if (elevation < EYE_LEVEL) {
      this.target.y = camera.position.y - radius * Math.cos(EYE_LEVEL) * Math.tan(elevation);
    }
    camera.lookAt(this.target);
    return camera;
  }

  private rotate(dx: number, dy: number, height: number) {
    const pose = this.pose;
    const speed = Math.PI / Math.max(320, height);
    pose.yaw -= dx * speed * 1.35;
    pose.elevation = MathUtils.clamp(pose.elevation + dy * speed * 0.7, MIN_ANGLE, MAX_ANGLE);
  }

  private dolly(factor: number) {
    const pose = this.pose;
    pose.distance = MathUtils.clamp(pose.distance * factor, MIN_DISTANCE, MAX_DISTANCE);
  }

  bind(canvas: HTMLCanvasElement) {
    const fingers = new Map<number, Point>();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const originalCursor = canvas.style.cursor;
    canvas.style.cursor = 'grab';

    const release = (id: number) => {
      if (!fingers.delete(id)) return;
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      if (!fingers.size) canvas.style.cursor = 'grab';
    };
    const cancel = () => {
      for (const id of fingers.keys()) release(id);
    };
    const end = (event: PointerEvent) => release(event.pointerId);

    // Only pointers that began on the 3D canvas participate. A second finger
    // on either joystick must never turn an orbit gesture into a pinch.
    canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || fingers.size >= 2) return;
      canvas.setPointerCapture(event.pointerId);
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.style.cursor = 'grabbing';
    }, options);

    canvas.addEventListener('pointermove', (event) => {
      const point = fingers.get(event.pointerId);
      if (!point) return;
      const x = event.clientX;
      const y = event.clientY;
      if (fingers.size === 1) {
        this.rotate(x - point.x, y - point.y, canvas.clientHeight);
      } else {
        for (const other of fingers.values()) {
          if (other === point) continue;
          const before = Math.hypot(point.x - other.x, point.y - other.y);
          const after = Math.hypot(x - other.x, y - other.y);
          if (Math.min(before, after) >= 12) this.dolly(before / after);
        }
      }
      point.x = x;
      point.y = y;
    }, options);
    canvas.addEventListener('pointerup', end, options);
    canvas.addEventListener('pointercancel', end, options);
    canvas.addEventListener('lostpointercapture', end, options);
    window.addEventListener('blur', cancel, options);
    window.addEventListener('resize', cancel, options);
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
      const amount = event.deltaY * units * (event.ctrlKey ? 0.008 : 0.00125);
      this.dolly(Math.exp(MathUtils.clamp(amount, -0.45, 0.45)));
    }, { ...options, passive: false });

    return () => {
      controller.abort();
      cancel();
      canvas.style.cursor = originalCursor;
    };
  }
}
