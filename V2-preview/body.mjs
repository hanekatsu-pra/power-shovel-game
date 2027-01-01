import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A section is [distance along Z, half width, bottom, top]. The exponent
// controls how quickly the curved shoulders meet each nearly flat panel.
function shell(sections, exponent = .42) {
  const positions = [], triangles = [];
  const count = 48;
  const signedPower = n => Math.sign(n) * Math.abs(n) ** exponent;
  sections.forEach(([z, width, bottom, top], row) => {
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count;
      const x = width * signedPower(Math.cos(angle));
      const y = (bottom + top + (top - bottom) * signedPower(Math.sin(angle))) / 2;
      positions.push(x, y, z);
      if (!row) continue;
      const a = (row - 1) * count + i;
      const b = (row - 1) * count + (i + 1) % count;
      triangles.push(a,b,b+count, a,b+count,a+count);
    }
  });
  const last = (sections.length - 1) * count;
  for (let i = 1; i < count-1; i++) triangles.push(0,i+1,i, last,last+i,last+i+1);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function decal(width,height,paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return new T.MeshBasicMaterial({map:texture, transparent:true, depthWrite:false, toneMapped:false});
}

export function body(parent) {
  const paint = (color,roughness,metalness=0) => new T.MeshStandardMaterial({color,roughness,metalness});
  const yellow = paint(0xffbd00,.29,.16);
  const rim = paint(0xf59f00,.38,.15);
  const rubber = paint(0x15161a,.68);
  const vinyl = paint(0x24242a,.51,.04);
  const trim = paint(0x080c11,.35,.24);
  const chrome = paint(0xadb5ba,.27,.52);
  const red = paint(0xd52b22,.32);
  const chassis = new T.Group();
  chassis.name = 'PC01E body';
  parent.add(chassis);
  const groups = new Map();
  function place(geometry, material, x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    if (!groups.has(material)) groups.set(material,[]);
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    part.deleteAttribute('uv');
    part.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    groups.get(material).push(part);
  }
  function block(material,w,h,d,r,...pose) {
    place(new RoundedBoxGeometry(w,h,d,2,r), material,...pose);
  }
  function rod(material,start,end,radius,top=radius) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end);
    const dir = b.clone().sub(a);
    const geo = new T.CylinderGeometry(top,radius,dir.length(),16);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    place(geo,material,...a.lerp(b,.5).toArray());
  }
  function tube(material,radius,points) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    place(new T.TubeGeometry(path,32,radius,10,false),material);
  }
  function label(mat,w,h,x,y,z,angle=0,tilt=0) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.set(x,y,z);
    mesh.rotation.set(tilt,angle,0,'YXZ');
    mesh.renderOrder = 2;
    chassis.add(mesh);
  }
  // Rounded sill, wraparound rear access panel and recessed parting line.
  place(shell([
    [-.867,.298,.108,.148],[-.853,.347,.074,.168],[-.81,.381,.034,.18],
    [-.74,.394,.008,.185],[-.55,.4,0,.188],[.19,.398,0,.188],
    [.302,.384,.009,.188],[.373,.35,.027,.182],[.409,.283,.067,.165],
    [.417,.22,.105,.15]
  ],.34),yellow);
  place(shell([[-.865,.322,.143,.488],[-.85,.36,.12,.54],[-.814,.374,.117,.545]],.38),trim);
  place(shell([
    [-.889,.279,.185,.48],[-.886,.323,.166,.502],[-.877,.348,.151,.523],
    [-.863,.363,.143,.54],[-.843,.377,.14,.55],[-.814,.385,.136,.56],
    [-.793,.387,.136,.563]
  ],.38),yellow);
  place(shell([[-.795,.383,.139,.56],[-.782,.389,.139,.56]],.37),rubber);
  place(shell([
    [-.784,.389,.138,.562],[-.75,.397,.136,.568],[-.67,.402,.135,.568],
    [-.55,.403,.134,.553],[-.41,.403,.133,.524],[-.30,.402,.132,.496],
    [-.216,.401,.132,.461],[-.16,.4,.132,.41],[-.122,.395,.134,.344],
    [-.088,.386,.135,.243],[-.068,.36,.14,.174]
  ],.38),yellow);
  // Central tunnel rises towards the controls, leaving flat footwells.
  place(shell([
    [-.54,.244,.163,.5],[-.25,.236,.166,.471],[-.124,.219,.171,.43],
    [.02,.211,.17,.434],[.108,.217,.165,.493],[.19,.225,.158,.564],
    [.275,.227,.148,.545],[.37,.218,.131,.483],[.414,.19,.128,.433],
    [.439,.12,.146,.39]
  ],.42),yellow);

  place(shell([
    [-.759,.09,.564,.639],[-.738,.164,.556,.671],[-.692,.215,.551,.676],
    [-.61,.239,.538,.659],[-.47,.245,.508,.626],[-.26,.222,.462,.59],
    [-.115,.191,.423,.567],[-.052,.179,.414,.567],[.01,.177,.415,.588],
    [.059,.176,.438,.628],[.108,.17,.474,.667],[.161,.154,.502,.661]
  ],.58),vinyl);
  for(const s of [-1,1]) {
    tube(rubber,.0045,[[s*.172,.627,-.737],[s*.238,.605,-.565],
      [s*.222,.552,-.293],[s*.177,.524,-.085],[s*.166,.575,.042]]);
    block(rubber,.168,.022,.427,.01,s*.296,.184,.13);
    for(let j=0;j<11;j++) block(trim,.142,.009,.012,.004,s*.297,.198,-.052+j*.035);
    block(yellow,.045,.051,.34,.016,s*.228,.216,.133);
    for(const z of [-.737,-.188]) {
      rod(trim,[s*.39,.238,z],[s*.404,.238,z],.015);
      rod(chrome,[s*.404,.238,z],[s*.408,.238,z],.01);
    }
  }
  // Instrument cowl, wraparound guard and angled control deck.
  place(shell([[.148,.18,.478,.724],[.225,.196,.458,.775],
    [.285,.19,.45,.768],[.343,.179,.442,.727],[.39,.151,.408,.636],
    [.415,.118,.389,.474]],.63),trim);
  block(rubber,.386,.13,.238,.029,0,.682,.137,-.41);
  block(trim,.374,.026,.21,.012,0,.744,.112,-.41);
  tube(yellow,.017,[[-.218,.491,.184],[-.21,.672,.247],[-.171,.794,.285],
    [-.095,.847,.299],[0,.858,.302],[.095,.847,.299],[.171,.794,.285],
    [.21,.672,.247],[.218,.491,.184]]);
  for (const s of [-1,1]) {
    const cheek = new T.Shape();
    cheek.moveTo(.063,.48);
    cheek.lineTo(.205,.768);
    cheek.quadraticCurveTo(.233,.811,.262,.718);
    cheek.lineTo(.337,.501);
    cheek.lineTo(.29,.452);
    cheek.closePath();
    place(new T.ExtrudeGeometry(cheek,{depth:.018,bevelSize:.008,bevelThickness:.005,bevelSegments:3}),
      yellow,s*.198-.009,0,0,0,-Math.PI/2);
    for(const [z,y] of [[.145,.528],[.238,.672],[.287,.512]]) {
      rod(trim,[s*.201,y,z],[s*.216,y,z],.011);
    }
    const x = s*.107;
    for(let j=0;j<6;j++) {
      const y=.748+j*.019;
      const r=.064-j*.006;
      rod(rubber,[x+s*j*.004,y,.12],[x+s*(j+1)*.004,y+.015,.12],r,r-.01);
    }
    rod(chrome,[x+s*.022,.84,.12],[s*.172,.946,.096],.012);
    rod(trim,[s*.15,.891,.108],[s*.205,1.02,.078],.021,.029);
    place(new T.SphereGeometry(.029,16,10),trim,s*.205,1.02,.078);
    block(s===1?red:chrome,.038,.021,.031,.007,s*.148,.734,.044,-.41);
  }
  rod(trim,[0,.757,.165],[0,.949,.155],.009);
  block(rubber,.124,.025,.047,.012,0,.956,.155);
  rod(trim,[-.236,.504,.245],[-.298,.8,.184],.008);
  rod(rubber,[-.287,.748,.195],[-.31,.86,.172],.016,.023);
  block(chrome,.066,.012,.047,.004,0,.761,.128,-.41);
  block(paint(0x355968,.18),.055,.014,.034,.004,0,.765,.127,-.41);

  const brand = decal(768,144,ctx=>{
    ctx.fillStyle='#152476';
    ctx.textAlign='center';
    ctx.font='1000 129px Arial Black, Arial';
    ctx.fillText('KOMATSU',384,121,756);
  });
  label(brand,.463,.091,0,.333,-.892,Math.PI);
  rod(trim,[.265,.332,-.882],[.265,.332,-.896],.032);
  rod(chrome,[.265,.332,-.896],[.265,.332,-.9],.016);
  block(trim,.006,.02,.004,.001,.265,.332,-.902);
  const sideBadge = decal(384,460,ctx=>{
    ctx.fillStyle='#142675';
    ctx.fillRect(0,0,384,460);
    ctx.fillStyle='#ffca00';
    ctx.transform(1,.32,0,1,0,-95);
    for(const y of [102,183]) ctx.fillRect(0,y,384,17);
    ctx.resetTransform();
    ctx.font='bold 74px Arial';
    ctx.fillText('PC',174,290);
    ctx.fillStyle='white';
    ctx.font='1000 160px Arial Black, Arial';
    ctx.fillText('01',48,422);
    ctx.font='bold 76px Arial';
    ctx.fillText('E',246,424);
  });
  const electric = decal(380,61,ctx=>{
    ctx.fillStyle='#152476';
    ctx.fillRect(0,0,380,61);
    ctx.fillStyle='#fff';
    ctx.textAlign='center';
    ctx.font='bold 47px Arial';
    ctx.fillText('E L E C T R I C',190,48);
  });
  for(const s of [-1,1]) {
    label(sideBadge,.231,.26,s*.406,.313,-.567,s*Math.PI/2);
    label(electric,.18,.029,s*.405,.243,-.295,s*Math.PI/2);
  }
  for(const [material,geometries] of groups) {
    const mesh = new T.Mesh(mergeGeometries(geometries),material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    chassis.add(mesh);
  }
}

