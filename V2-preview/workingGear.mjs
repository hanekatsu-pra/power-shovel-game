import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const axis = new T.Vector3(0, 1, 0);
const point = (y, z, x = 0) => new T.Vector3(x, y, z);

export function workingGear(model) {
  const { upperStructureGroup: base, boomJoint: boom, armJoint: arm, bucketJoint: wrist, bucketMesh: scoop } = model;
  const paint = new T.MeshStandardMaterial({ color: 0xffbb00, roughness: .29, metalness: .13 });
  const edge = new T.MeshStandardMaterial({ color: 0xffd32b, roughness: .34, metalness: .16 });
  const rod = new T.MeshStandardMaterial({ color: 0xe4edfa, roughness: .19, metalness: .48 });
  const zinc = new T.MeshStandardMaterial({ color: 0x87939b, roughness: .33, metalness: .43 });
  const black = new T.MeshStandardMaterial({ color: 0x202124, roughness: .64 });
  const staticParts = new Map();

  // Combine the fixed hardware on each independently moving part.
  function solid(parent, geometry, material, position, rotateX = 0, rotateZ = 0) {
    geometry.rotateZ(rotateZ).rotateX(rotateX).translate(position.x, position.y, position.z);
    if (!staticParts.has(parent)) staticParts.set(parent, new Map());
    const groups = staticParts.get(parent);
    if (!groups.has(material)) groups.set(material, []);
    groups.get(material).push(geometry.index ? geometry.toNonIndexed() : geometry);
    if (geometry.index) geometry.dispose();
  }

  function plate(parent, shape, width, material, x = 0, bevel = .008) {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: width - 2 * bevel, bevelSegments: 3, curveSegments: 8,
      bevelSize: bevel, bevelThickness: bevel
    });
    geometry.rotateY(-Math.PI / 2);
    solid(parent, geometry, material, point(0, 0, x + width / 2 - bevel));
  }

  function profile(coords) {
    return new T.Shape(coords.map(([z, y]) => new T.Vector2(z, y)));
  }

  function disk(parent, at, radius, width, material, segments = 20) {
    solid(parent, new T.CylinderGeometry(radius, radius, width, segments), material, at, 0, Math.PI / 2);
  }

  function pin(parent, at, radius, width) {
    disk(parent, at, radius, width, paint);
    for (const side of [-1, 1]) {
      const cap = offset => point(at.y, at.z, side * (width / 2 + offset));
      disk(parent, cap(.002), radius * .71, .006, black);
      disk(parent, cap(.006), radius * .64, .01, zinc);
      disk(parent, cap(.013), radius * .42, .008, rod, 6);
      disk(parent, cap(.018), radius * .19, .003, zinc, 6);
    }
  }

  function hose(parent, points, radius, material = black) {
    const path = new T.CatmullRomCurve3(points);
    solid(parent, new T.TubeGeometry(path, points.length * 5, radius, 8, false), material, point(0, 0));
  }

  const bracket = profile([[.415,.16],[.625,.17],[.635,.411],[.60,.472],[.536,.483],[.45,.36]]);
  for (const side of [-1,1]) plate(base, bracket, .034, paint, side * .099);
  pin(boom, point(0,0), .071, .244);
  const spine = new T.Shape();
  spine.moveTo(-.042,.029);
  spine.lineTo(.314,.559);
  spine.bezierCurveTo(.40,.695,.455,.722,.61,.711);
  spine.lineTo(.941,.654);
  spine.quadraticCurveTo(1.007,.608,.95,.549);
  spine.lineTo(.641,.556);
  spine.quadraticCurveTo(.488,.57,.424,.461);
  spine.lineTo(.048,-.032);
  spine.closePath();
  plate(boom, spine, .126, paint, 0, .012);
  const weld = [point(.045,-.036),point(.541,.312),point(.66,.419),point(.699,.523),point(.694,.61),point(.644,.92)];
  for (const side of [-1,1]) {
    hose(boom, weld.map(p => point(p.y,p.z,side*.056)), .005, edge);
  }
  plate(boom,profile([[.435,.55],[.517,.453],[.584,.477],[.65,.56]]),.088,paint);
  pin(boom,point(.502,.547),.039,.113);
  pin(boom,point(.6,.94),.058,.183);
  plate(arm,profile([[-.054,.013],[-.038,.167],[.013,.18],[.096,.067],[.819,.063],[.88,.031],[.847,-.026],[.075,-.072],[-.041,-.037]]),.108,paint);
  pin(arm,point(.153,-.008),.034,.145);
  pin(arm,point(.134,.085),.031,.127);
  plate(arm,profile([[.028,.067],[.078,.149],[.111,.142],[.157,.041]]),.074,paint);
  pin(arm,point(.02,.86),.047,.186);

  // Keep the original physics markers and cutting lip. The curved steel
  // back runs outside the ball volume near the heel of the scoop.
  for (const mesh of scoop.children) {
    if (mesh.isMesh) mesh.visible = false;
  }
  for (const part of wrist.children) if (part.isMesh) part.material = zinc;
  const lug = profile([[-.059,-.108],[-.043,.008],[.012,.035],[.064,-.058],[.076,-.133],[.003,-.193],[-.038,-.166]]);
  const cheek = new T.Shape();
  cheek.moveTo(-.033,-.105);
  cheek.lineTo(.092,-.105);
  cheek.bezierCurveTo(.213,-.11,.32,-.288,.415,-.307);
  cheek.lineTo(.415,-.337);
  cheek.lineTo(.12,-.337);
  cheek.bezierCurveTo(-.046,-.337,-.075,-.22,-.033,-.105);
  const shell = new T.Shape();
  shell.moveTo(-.035,-.105);
  shell.bezierCurveTo(-.079,-.25,-.017,-.338,.128,-.338);
  shell.lineTo(.42,-.338);
  shell.lineTo(.42,-.32);
  shell.lineTo(.128,-.32);
  shell.bezierCurveTo(.002,-.32,-.058,-.241,-.016,-.105);
  shell.closePath();
  plate(scoop,shell,.414,paint,0,.003);
  for (const side of [-1,1]) {
    plate(wrist,lug,.028,paint,side*.05);
    plate(scoop,cheek,.02,paint,side*.2,.004);
    hose(scoop,[point(-.11,-.031,side*.207),point(-.116,.102,side*.207),
      point(-.192,.249,side*.207),point(-.31,.413,side*.207)],.006,edge);
  }
  solid(scoop,new T.BoxGeometry(.429,.024,.042),edge,point(-.331,.404));
  for (const x of [-.13,0,.13]) {
    plate(scoop,profile([[.36,-.311],[.413,-.303],[.493,-.319],[.488,-.334],[.369,-.351]]),.051,paint,x,.003);
  }
  const bucketEye = point(-.105,.05);
  pin(wrist,bucketEye,.029,.192);
  const rocker = point(.022,.737);
  pin(arm,rocker,.032,.19);

  // Hydraulic pipes, crimp sleeves, crossover loops and clamps.
  for (const x of [-.042,-.014,.014,.042]) {
    const spread = x * .22;
    hose(boom,[point(-.012,-.092,x),point(.141,-.011,x),point(.51,.244,x),
      point(.701+spread,.403,x),point(.742+spread,.519,x),point(.73,.60,x)],.009);
    solid(boom,new T.CylinderGeometry(.013,.013,.035,10),zinc,point(.73,.596,x),Math.PI/2);
  }
  for(const x of [-.089,.089]) {
    hose(boom,[point(.17,.082,x),point(.35,.143,x),point(.417,.248,x),
      point(.346,.371,x),point(.227,.275,x)],.007);
    hose(arm,[point(.014,-.022,x),point(-.019,.044,x),point(.058,.142,x),
      point(.116,.17,x),point(.125,.24,x*.48)],.007);
  }
  solid(boom,new T.BoxGeometry(.129,.029,.033),zinc,point(.326,.112),-.954);
  solid(boom,new T.BoxGeometry(.117,.025,.183),black,point(.055,-.059),-1.07);
  plate(boom,profile([[.45,.692],[.507,.779],[.565,.777],[.618,.693]]),.055,paint);
  pin(boom,point(.759,.538),.032,.105);

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#162a78';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 88px Arial, sans-serif';
    ctx.fillText('KOMATSU',256,51,506);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const decal = new T.MeshBasicMaterial({map, transparent:true, depthWrite:false});
    for (const side of [-1,1]) {
      const mark = new T.Mesh(new T.PlaneGeometry(.277,.052),decal);
      mark.rotation.order = 'XYZ';
      mark.rotation.y = side * Math.PI/2;
      mark.rotation.x = .069;
      mark.position.set(side*.0637,.615,.752);
      boom.add(mark);
    }
  }

  for (const [parent, groups] of staticParts) {
    for (const [material, parts] of groups) {
      const part = new T.Mesh(mergeGeometries(parts),material);
      part.castShadow = true;
      part.receiveShadow = true;
      parent.add(part);
      parts.forEach(geometry => geometry.dispose());
    }
  }

  // Coordinates are always in the fixed eye's joint space, even during a swing.
  function ram(parent, start, radius, barrelLength) {
    const housing = new T.Group();
    housing.position.copy(start);
    parent.add(housing);
    function ring(y, r, h, material) {
      const sleeve = new T.Mesh(new T.CylinderGeometry(r,r,h,16),material);
      sleeve.position.y = y;
      housing.add(sleeve);
      return sleeve;
    }
    ring(barrelLength/2,radius,barrelLength,paint);
    ring(.026,radius*1.08,.018,edge);
    ring(barrelLength-.014,radius*1.08,.021,edge);
    ring(barrelLength,radius*.86,.009,black);
    const piston = ring(0,radius*.57,1,rod);
    const direction = new T.Vector3();
    return end => {
      direction.subVectors(end,start);
      const length = direction.length();
      housing.quaternion.setFromUnitVectors(axis,direction.normalize());
      piston.scale.y = Math.max(.001,length-barrelLength);
      piston.position.y = (barrelLength+length)/2;
    };
  }

  const mainRam = ram(base,point(.245,.645),.041,.355);
  const stickRam = ram(boom,point(.759,.538),.031,.241);
  const scoopRam = ram(arm,point(.134,.085),.028,.39);
  const shortPin = new T.Mesh(new T.CylinderGeometry(.024,.024,.208,16),zinc);
  shortPin.rotation.z = Math.PI / 2;
  arm.add(shortPin);
  const links = [];
  for (const side of [-1,1]) {
    for (const outer of [true,false]) {
      const link = new T.Mesh(new T.BoxGeometry(.017,.152,.034),outer ? zinc : edge);
      arm.add(link);
      links.push({ link, outer, x: side * (outer ? .089 : .069) });
    }
  }

  const tip = new T.Vector3();
  const eye = new T.Vector3();
  const direction = new T.Vector3();
  const midpoint = shortPin.position;
  return function updateWorkingGear() {
    mainRam(tip.set(0,.502,.547).applyQuaternion(boom.quaternion).add(boom.position));
    stickRam(tip.set(0,.153,-.008).applyQuaternion(arm.quaternion).add(arm.position));
    eye.copy(bucketEye).applyQuaternion(wrist.quaternion).add(wrist.position);
    direction.subVectors(eye,rocker);
    const span = direction.length();
    const lift = Math.sqrt(Math.max(0,.145**2-span**2/4));
    midpoint.lerpVectors(rocker,eye,.5);
    midpoint.y += lift * direction.z/span;
    midpoint.z -= lift * direction.y/span;
    scoopRam(midpoint);
    for(const {link,outer,x} of links) {
      const anchor = outer ? eye : rocker;
      link.position.lerpVectors(anchor,midpoint,.5);
      link.position.x = x;
      link.quaternion.setFromUnitVectors(axis,direction.subVectors(midpoint,anchor).normalize());
    }
  };
}


