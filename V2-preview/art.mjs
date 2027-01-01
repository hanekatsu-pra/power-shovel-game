import * as T from 'three';

// Batch repeating parts by geometry; each instance has its own finish.
function batch(parent) {
  const groups = new Map();
  const shape = new T.Object3D();
  function part(type, color, x,y,z, w,h,d, rx=0,ry=0,rz=0) {
    shape.position.set(x,y,z);
    shape.rotation.set(rx,ry,rz);
    shape.scale.set(w,h,d);
    shape.updateMatrix();
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push([shape.matrix.clone(), new T.Color(color)]);
  }
  return {
    box: (...args) => part('box', ...args),
    ball: (...args) => part('ball', ...args),
    wheel: (...args) => part('wheel', ...args),
    finish() {
      for (const [type, parts] of groups) {
        const geometry = type === 'box' ? new T.BoxGeometry() :
          type === 'ball' ? new T.SphereGeometry(.5, 14, 10) : new T.CylinderGeometry(.5,.5,1,32);
        const mesh = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({roughness:.68}), parts.length);
        parts.forEach(([matrix,color], i) => {
          mesh.setMatrixAt(i,matrix);
          mesh.setColorAt(i,color);
        });
        mesh.receiveShadow = true;
        parent.add(mesh);
      }
    }
  };
}

// Profiles are drawn in the side elevation, in forward (Z) and height (Y).
// Extrude across the machine so the lip, tyre and frame have true thickness.
function sideSection(parent, profile, width, centers, color, bevel, roughness = .46) {
  const geometry = new T.ExtrudeGeometry(profile, {
    depth: width - 2 * bevel, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, curveSegments: 16
  });
  geometry.translate(0, 0, -width / 2 + bevel);
  geometry.rotateY(-Math.PI / 2);
  const material = new T.MeshStandardMaterial({color, roughness, metalness: .15});
  for (const center of centers) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.x = center;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
}

export function tracks(parent) {
  const chassis = new T.Group();
  chassis.name = 'PC01 running gear';
  parent.add(chassis);
  const b = batch(chassis);
  const rail = .32;
  const axle = .425;
  const hubY = .18;
  const rubber = 0x17191d;
  const gunmetal = 0x292e33;
  const steel = 0x444c53;
  const pivot = 0x6a7378;

  // Closed rubber carcass. Its inner surface bears on the two large wheels.
  function beltOutline(path, radius) {
    path.moveTo(-axle, hubY + radius);
    path.lineTo(axle, hubY + radius);
    path.absarc(axle, hubY, radius, Math.PI / 2, -Math.PI / 2, true);
    path.lineTo(-axle, hubY - radius);
    path.absarc(-axle, hubY, radius, -Math.PI / 2, -Math.PI * 1.5, true);
    path.closePath();
    return path;
  }
  const belt = beltOutline(new T.Shape(), .159);
  belt.holes.push(beltOutline(new T.Path(), .139));
  sideSection(chassis, belt, .171, [-rail,rail], rubber, .0025, .72);

  // The two halves of the loop each consist of a straight and a semicircle.
  const bend = .163;
  const straight = axle * 2;
  const halfLength = straight + Math.PI * bend;
  const treadCount = 20;
  for (const side of [-1, 1]) {
    const x = rail * side;
    for (let i = 0; i < 2 * treadCount; i++) {
      const distance = (i % treadCount + .5) * halfLength / treadCount;
      const turn = Math.max(0, distance - straight) / bend;
      const direction = i < treadCount ? 1 : -1;
      const base = direction * (Math.min(straight, distance) - axle);
      const angle = turn + (direction < 0 ? Math.PI : 0);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      function tread(color, offset, radius, width, height, length, along = 0) {
        b.box(color, x + offset, hubY + radius*cos - along*sin,
          base + radius*sin + along*cos, width, height, length, angle);
      }
      tread(0x232529, 0, .164, .18, .012, .051);
      for (const edge of [-1,1]) {
        tread(0x2b2d31, edge * .047, .174, .081, .011, .033, .006*edge);
        tread(0x222529, edge * .063, .131, .026, .017, .034);
      }
    }

    function wheel(z, y, diameter, thickness, offset, color) {
      b.wheel(color, x + side * offset, y, z, diameter, thickness, diameter, 0, 0, Math.PI/2);
    }
    for (const z of [-axle, axle]) {
      wheel(z, hubY, .273, .101, 0, rubber);
      wheel(z, hubY, .256, .019, .059, steel);
      wheel(z, hubY, .232, .012, .071, gunmetal);
      wheel(z, hubY, .072, .017, .081, rubber);
      wheel(z, hubY, .057, .014, .09, steel);
      wheel(z, hubY, .026, .007, .099, pivot);
      if (z < 0) {
        for (let tooth = 0; tooth < 12; tooth++) {
          const a = tooth * Math.PI / 6;
          b.box(gunmetal, x + side*.053, hubY + .131*Math.cos(a),
            z + .131*Math.sin(a), .023, .017, .023, a);
        }
      }
    }
    for (const z of [-.212,0,.212]) {
      wheel(z,.1,.133,.084,0,rubber);
      wheel(z,.1,.112,.023,.05,gunmetal);
      wheel(z,.1,.042,.016,.066,pivot);
    }
    b.box(gunmetal, x, .192, 0, .092, .117, .693);
    b.box(steel, x + side*.062, .195, 0, .046, .081, .691);
    b.box(0x596068, x + side*.068, .235, 0, .044, .009, .674);
    b.box(0x1c2126, x + side*.069, .155, 0, .042, .012, .685);
    b.box(gunmetal, side*.197, .204, 0, .158, .124, .505);
    b.box(0x1d2226, side*.209, .178, -.425, .105, .173, .178);
  }

  // Compact slewing bearing and lower crossmember.
  b.box(gunmetal, 0, .25, 0, .451, .178, .66);
  b.wheel(0x171b20, 0, .34, 0, .513, .058, .513);
  b.wheel(steel, 0, .374, 0, .488, .024, .488);
  b.wheel(rubber, 0, .397, 0, .466, .026, .466);
  b.wheel(gunmetal, 0, .414, 0, .509, .018, .509);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    b.wheel(pivot, .242*Math.cos(a), .371, .242*Math.sin(a), .015,.012,.015);
  }

  const arm = new T.Shape();
  arm.moveTo(.168,.251);
  arm.lineTo(.327,.253);
  arm.bezierCurveTo(.478,.257, .49,.14, .675,.117);
  arm.lineTo(.675,.06);
  arm.lineTo(.176,.151);
  arm.closePath();
  sideSection(chassis, arm, .047, [-.174,.174], gunmetal, .005);
  const blade = new T.Shape();
  blade.moveTo(.716,.008);
  blade.quadraticCurveTo(.627,.129,.665,.239);
  blade.lineTo(.693,.239);
  blade.quadraticCurveTo(.666,.139,.735,.008);
  blade.closePath();
  sideSection(chassis, blade, .838, [0], steel, .005);
  b.box(gunmetal,0,.241,.676,.84,.023,.039);
  b.box(0x5c6367,0,.019,.721,.842,.031,.018,-.42);
  b.box(gunmetal,0,.111,.631,.423,.048,.064);
  for (const s of [-1,1]) {
    b.wheel(pivot,s*.197,.196,.27,.051,.02,.051,0,0,Math.PI/2);
    b.box(gunmetal,s*.193,.221,.633,.019,.197,.026);
    b.box(gunmetal,s*.193,.312,.659,.019,.023,.079);
    b.box(gunmetal,s*.193,.276,.692,.019,.077,.022);
  }
  b.wheel(gunmetal,0,.233,.368,.07,.234,.07,Math.PI/2+.32);
  b.wheel(0xb2b7b9,0,.158,.594,.032,.256,.032,Math.PI/2+.32);
  b.finish();
}

