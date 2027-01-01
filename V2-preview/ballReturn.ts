import * as THREE from 'three';

export const basket = {
  halfWidth: 0.5,
  halfLength: 0.6,
  floorCenter: 0.37,
  rim: 0.722,
  wallThickness: 0.04,
};

const screwTurns = 4;
export const transportTime = 3.6;
const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const metal = new THREE.MeshStandardMaterial({ color: 0x617880, metalness: .45, roughness: .37 });
const yellow = new THREE.MeshStandardMaterial({ color: 0xe9b53b, roughness: .53, side: THREE.DoubleSide });
const liner = new THREE.MeshStandardMaterial({ color: 0x38515c, roughness: .58, side: THREE.DoubleSide });
const flight = new THREE.MeshStandardMaterial({ color: 0xe6ac24, metalness: .36, roughness: .37, side: THREE.DoubleSide });

function box(parent: THREE.Group, material: THREE.Material, size: number[], at: THREE.Vector3) {
  const part = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  part.position.copy(at);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

export function buildHopper(group: THREE.Group) {
  const { halfWidth: w, halfLength: l, floorCenter, rim, wallThickness: t } = basket;
  const base = floorCenter + .03;
  box(group, yellow, [2*w, .06, 2*l], vector(0, floorCenter, 0));
  for (const side of [-1, 1]) {
    box(group, yellow, [t, rim-base, 2*l+2*t], vector(side*(w+t/2), (rim+base)/2, 0));
    box(group, metal, [t+.012, .026, 2*l+2*t], vector(side*(w+t/2), rim-.013, 0));
    for (const end of [-1, 1]) {
      const x = side*(w-.028);
      const z = end*(l-.05);
      box(group, metal, [.035, .34, .035], vector(x,.17,z));
      box(group, metal, [.068, .018, .068], vector(x,.009,z));
    }
    // The far end has an opening at the screw intake.
    box(group, yellow, [w-.11, rim-base, t], vector(side*(w+.11)/2,(rim+base)/2,l+t/2));
  }
  box(group, yellow, [2*w, rim-base, t], vector(0,(rim+base)/2,-l-t/2));
  box(group, metal, [2*w, .028, .038], vector(0,.155,0));
}

function beam(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, width: number) {
  const p = box(group, metal, [width,a.distanceTo(b),width], a.clone().lerp(b,.5));
  p.quaternion.setFromUnitVectors(vector(0,1,0), b.clone().sub(a).normalize());
}

export function buildScrew(group: THREE.Group, basketX: number, basketZ: number) {
  // Keep the chute outlet within the pool, clear of its tall rim.
  const conveyorBottom = vector(basketX,.435,basketZ+basket.halfLength-.094);
  const conveyorTop = vector(basketX,.985,conveyorBottom.z+.78);
  const chuteEntry = vector(basketX,.974,conveyorTop.z);
  const chuteExit = vector(.94,.79,conveyorTop.z);
  const axis = conveyorTop.clone().sub(conveyorBottom);
  const length = axis.length();
  const housing = new THREE.Group();
  housing.position.copy(conveyorBottom);
  housing.quaternion.setFromUnitVectors(vector(0,1,0),axis.normalize());
  group.add(housing);

  const radius = .126;
  // Lower half of the casing cradles the balls and exposes the helix from above.
  const trough = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 30, 1, true,
    -Math.PI/2, Math.PI),liner);
  trough.position.y = length/2;
  housing.add(trough);
  const auger = new THREE.Group();
  housing.add(auger);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,length+.05,18),metal);
  shaft.position.y = length/2;
  auger.add(shaft);
  const vertices: number[] = [];
  const faces: number[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i/160;
    const a = t * Math.PI * 2 * screwTurns;
    for (const r of [.022,.116]) vertices.push(Math.sin(a)*r,t*length,Math.cos(a)*r);
    const j = i*2;
    if (i) faces.push(j-2,j-1,j,j,j-1,j+1);
  }
  const helix = new THREE.BufferGeometry();
  helix.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  helix.setIndex(faces);
  helix.computeVertexNormals();
  auger.add(new THREE.Mesh(helix,flight));

  const end = conveyorTop.clone().addScaledVector(axis,.025);
  const motor = box(group,metal,[.22,.20,.22],end.clone().addScaledVector(axis,.095));
  motor.quaternion.copy(housing.quaternion);
  beam(group,vector(end.x,0,end.z),end,.052);
  beam(group,vector(end.x,0,conveyorBottom.z),vector(end.x,0,end.z),.048);
  const rampAxis = chuteExit.clone().sub(chuteEntry);
  const ramp = new THREE.Group();
  ramp.position.copy(chuteEntry.clone().lerp(chuteExit,.5));
  // Local +X points uphill, so local +Y stays above the chute floor.
  ramp.rotation.z = Math.atan2(-rampAxis.y, -rampAxis.x);
  group.add(ramp);
  box(ramp,metal,[rampAxis.length(),.025,.21],vector(0,-.045,0));
  for (const side of [-1,1]) {
    box(ramp,metal,[rampAxis.length(),.038,.02],vector(0,-.016,side*.10));
  }
  const spin = (time: number) => { auger.rotation.y = -time/transportTime * screwTurns * 2*Math.PI; };
  return { trajectory: { conveyorBottom, conveyorTop, chuteEntry, chuteExit }, spin };
}

