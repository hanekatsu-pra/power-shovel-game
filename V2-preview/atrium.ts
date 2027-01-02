import * as T from 'three';

// The fair and its visitors occupy the original ground floor. Dimensions are
// metres, with Y up. Everything in here is scenery, outside the physics world.
const FLOOR = 3.86;
const CEILING = 7.68;
const WEST = -10.35, EAST = 5.85, END = 5.5;
const STAIRS = -8.55, HALF = 1.10;
const ATLAS_W = 2048, ATLAS_H = 1024;
type Point = [number, number, number];
type UV = [number, number, number, number];
const tile = (x: number, y: number, w: number, h: number): UV =>
  [x / ATLAS_W, 1 - (y + h) / ATLAS_H, (x + w) / ATLAS_W, 1 - y / ATLAS_H];

// A single drawing per material. Static architectural shapes use flat washes
// and darker underfaces, without adding a light or shadow pass to the game.
class Drawing {
  private xyz: number[] = [];
  private colors: number[] = [];
  private uv: number[] = [];
  private indices: number[] = [];
  private tint = new T.Color();

  quad(a: Point, b: Point, c: Point, d: Point, color: number, uv?: UV, light = 1) {
    const k = this.xyz.length / 3;
    this.xyz.push(...a, ...b, ...c, ...d);
    this.indices.push(k, k+1, k+2, k, k+2, k+3);
    const { r, g, b: blue } = this.tint.setHex(color).multiplyScalar(light);
    for (let i = 0; i < 4; i++) this.colors.push(r, g, blue);
    if (uv) this.uv.push(uv[0],uv[1], uv[2],uv[1], uv[2],uv[3], uv[0],uv[3]);
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    this.beam([x-w/2,y,z], [x+w/2,y,z], h,d,color);
  }

  // Rectangular beam along a horizontal or inclined line. Cap end faces so
  // that the escalator landing and the edges of the galleries read in profile.
  beam(a: Point, b: Point, height: number, depth: number, color: number) {
    const len = Math.hypot(b[0]-a[0], b[2]-a[2]);
    const nx = (a[2]-b[2])/len, nz = (b[0]-a[0])/len;
    const ends = ([x,y,z]: Point): Point[] => [
      [x+nx*depth/2,y-height/2,z+nz*depth/2], [x+nx*depth/2,y+height/2,z+nz*depth/2],
      [x-nx*depth/2,y+height/2,z-nz*depth/2], [x-nx*depth/2,y-height/2,z-nz*depth/2],
    ];
    const l = ends(a), r = ends(b);
    const shades = [0.94,1.12,0.89,0.74];
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4;
      this.quad(l[i],r[i],r[j],l[j],color,undefined,shades[i]);
    }
    this.quad(l[0],l[1],l[2],l[3],color,undefined,.81);
    this.quad(r[3],r[2],r[1],r[0],color,undefined,.81);
  }

  add(root: T.Group, name: string, options: T.MeshBasicMaterialParameters = {}) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    if (this.uv.length) g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.indices);
    g.computeBoundingSphere();
    const m = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,...options});
    m.forceSinglePass = true;
    const mesh = new T.Mesh(g,m);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
    return mesh;
  }
}

// Left to right as seen from the atrium. Positive offsets come out of the
// shop towards the viewer. This keeps every sign legible on all four sides.
function wall(x0: number, z0: number, x1: number, z1: number) {
  const width = Math.hypot(x1-x0,z1-z0);
  const dx = (x1-x0)/width, dz = (z1-z0)/width;
  const p = (u: number, y: number, offset = 0): Point =>
    [x0 + u*dx - offset*dz, y, z0 + u*dz + offset*dx];
  return {
    width, p,
    panel(layer: Drawing, start: number, end: number, y: number, top: number, d: number,
          color: number, uv?: UV, topOffset = d) {
      layer.quad(p(start,y,d),p(end,y,d),p(end,top,topOffset),p(start,top,topOffset),color,uv);
    },
    bar(layer: Drawing, start: number, end: number, y: number, d: number, h: number, depth: number, c: number) {
      layer.beam(p(start,y,d),p(end,y,d),h,depth,c);
    }
  };
}
type Wall = ReturnType<typeof wall>;

const shops = [
  ['こもれび珈琲', '#357866', '#fff3ce'],
  ['L i n o', '#e8a291', '#642f37'],
  ['暮らし日和', '#b56542', '#fff1d6'],
  ['森の本屋', '#32546a', '#ffe5ad'],
  ['TOY BOX', '#f6c750', '#a43532'],
  ['SORA  CAFE', '#547f92', '#fff9de'],
  ['Mimosa', '#f6dda3', '#6a5133'],
  ['un petit jour', '#91606c', '#fff3da'],
];

let details: T.CanvasTexture | undefined;
// Small, original signboards, two additional display windows and trailing
// balcony gardens. Baked once at scene creation. No external fonts or images.
function paintDetails() {
  const paper = document.createElement('canvas');
  paper.width = ATLAS_W; paper.height = ATLAS_H;
  const c = paper.getContext('2d')!;
  let seed = 2843;
  const random = () => (seed = seed*16807 % 2147483647)/2147483647;
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color; c.fillRect(x,y,w,h);
  };
  const oval = (x: number,y: number,w: number,h: number,fill: string,angle=0,line='#674938') => {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,Math.PI*2);
    c.fillStyle=fill; c.fill(); c.lineWidth=2.1; c.strokeStyle=line; c.stroke();
  };
  const stroke = (x: number,y: number,dx: number,dy: number,color: string,size=2) => {
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+dx,y+dy); c.lineWidth=size; c.strokeStyle=color; c.stroke();
  };
  const font = '"Yu Gothic","Meiryo",sans-serif';
  c.textAlign='center'; c.textBaseline='middle'; c.lineCap='round';
  shops.forEach(([name,background,ink],i)=>{
    c.save(); c.translate(0,96*i);
    rect(0,0,640,96,background);
    stroke(12,9,616,0,ink,1.9); stroke(12,86,616,0,ink,1.9);
    for (const x of [45,595]) {
      for (let t=0;t<4;t++) {
        const a = t*Math.PI/2 + .57;
        oval(x+8*Math.cos(a),48+8*Math.sin(a),6,3,ink,a,ink);
      }
    }
    c.font = i===7 || i===6 ? 'italic bold 66px Georgia,serif' : '900 58px '+font;
    c.fillStyle=ink; c.fillText(name,320,51,460);
    c.restore();
  });
  // Painted bookshop and toyshop, in the same soft pencil palette as the
  // game's ground-floor illustrations. Warm shelf lights run behind the glass.
  const colors=['#b65743','#7caab2','#efae59','#4b807f','#7486a2','#cd8989','#f8ce82','#9fa76a'];
  for(let shop=0;shop<2;shop++) {
    c.save(); c.translate(656+shop*696,0);
    const wallLight=c.createLinearGradient(0,0,0,452);
    wallLight.addColorStop(0,'#e3b78c'); wallLight.addColorStop(.32,'#fff1cc'); wallLight.addColorStop(1,'#e0b580');
    c.fillStyle=wallLight; c.fillRect(0,0,684,452);
    for(let i=0;i<9;i++) stroke(i*86,0,0,450,'#d2a47a',2);
    for(let row=0;row<3;row++) {
      const bottom=151+row*119;
      rect(15,bottom,654,17,'#ad7148'); rect(15,bottom,654,6,'#f0c082');
      if(!shop){
        for(let u=26;u<646;){
          const w=12+random()*17, h=53+random()*43;
          const color=colors[Math.floor(random()*colors.length)];
          rect(u-2,bottom-h-2,w+3,h+2,'#735440'); rect(u,bottom-h,w,h,color);
          rect(u+2,bottom-h+7,w-4,4,'#f9deb1'); rect(u+2,bottom-12,w-4,3,'#fff1d0');
          stroke(u+3,bottom-8,0,-h+13,'#ffffff58',2);
          u+=w+3;
        }
      } else {
        for(let k=0;k<5;k++){
          const x=80+k*129,y=bottom-16;
          const hue=colors[(row*3+k)%colors.length];
          if((k+row)%2===0){
            for(const s of [-1,1]) oval(x+29*s,y-70,15,16,hue);
            oval(x,y-15,38,30,hue);oval(x,y-50,41,36,hue);
            oval(x,y-41,23,15,'#ffebc6');
            for(const s of [-1,1]) {
              oval(x+s*16,y-57,3.7,5,'#594433'); oval(x+s*30,y-1,14,14,'#ffe7c8');
            }
            oval(x,y-46,6,4,'#513a36');
          }else{
            rect(x-53,y-38,107,38,hue);rect(x-38,y-75,57,41,hue);
            rect(x-30,y-70,39,29,'#e3f6f4');rect(x+31,y-57,14,22,'#8e6d5e');
            for(const s of [-1,1]){oval(x+s*30,y,16,16,'#594c47');oval(x+s*30,y,8,8,'#e7ce99')}
          }
        }
      }
    }
    for (const x of [12,337,663]) {
      rect(x,0,10,452,'#a8754b'); rect(x-4,0,6,452,'#e5b585');
    }
    rect(0,0,684,21,'#955f45'); rect(0,16,684,6,'#f9d9a4');
    for(const x of [90,246,438,594]) oval(x,28,21,5,'#fff9d4',0,'#da9f52');
    c.restore();
  }
  // Trailing ivy. The long stems break up the straight line of the rail.
  for (let style=0;style<2;style++){
    c.save();c.translate(656+style*692,464);
    rect(14,82,640,48,'#9c6242');rect(12,79,645,13,'#d9a36e');
    for(let stem=0;stem<34;stem++) {
      const x=24+stem*18.7;
      const droop=(stem%7===0 ? 174 : random()*86);
      const height=random()*48+6;
      const n=7+Math.floor(droop/13);
      for(let j=0;j<n;j++){
        const t=j/n, s=j%2===0?1:-1;
        const px=x+s*(6+random()*5)+Math.sin(t*6+stem)*5;
        const py=72-height+t*(height+droop);
        const green=['#486f55','#779c59','#96b95b','#c4ce71','#4f966c'][Math.floor(random()*5)];
        oval(px,py,10+random()*9,6+random()*4,green,s*.69,'#43664b');
        stroke(px,py,-s*9,-7,'#efe6aa',1.4);
      }
      if(stem%3===1){
        const y=61-height;
        for(let j=0;j<5;j++)oval(x+9*Math.sin(j*1.257),y+9*Math.cos(j*1.257),7,7,style?'#fffbdf':'#ffb8a1',0,'#c98966');
        oval(x,y,5,5,'#f9bd49',0,'#d29436');
      }
    }
    c.restore();
  }
  c.fillStyle='#255a62'; c.beginPath();c.arc(124,896,119,0,Math.PI*2);c.fill();
  oval(124,896,107,107,'#255a62',0,'#fce1a3');
  c.font='900 119px '+font;c.fillStyle='#fff5d2';c.fillText('2F',124,907);
  // Keep the dial in the static artwork. Hands use a small separate texture.
  const brass='#d8a04f', green='#234d53';
  oval(392,896,117,117,green,0,'#473a2c');
  oval(392,896,108,108,brass,0,'#fce6af');
  oval(392,896,96,96,'#fff5d3',0,green);
  for(let i=0;i<60;i++) {
    const a=i*Math.PI/30, x=Math.cos(a), y=Math.sin(a);
    const n=i%5===0?14:5;
    stroke(392+88*x,896+88*y,-x*n,-y*n,green,i%5===0?6:2);
  }
  const sky=c.createLinearGradient(0,769,0,1023);
  sky.addColorStop(0,'#80c4e7'); sky.addColorStop(.52,'#b5e2f4'); sky.addColorStop(1,'#f4f5dc');
  c.fillStyle=sky;c.fillRect(524,766,1524,258);
  c.save();c.beginPath();c.rect(524,766,1524,258);c.clip();
  for(let i=0;i<10;i++){
    const x=569+random()*1416,y=836+random()*160;
    for(let j=0;j<9;j++){
      oval(x-80+random()*163,y+random()*17,25+random()*58,8+random()*19,'#fffdf4ad',-.04,'#fffbed52');
    }
  }
  c.restore();
  // A little crayon tooth survives minification without a per-frame shader.
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<36000;i++){
    const x=random()*2048, y=random()*1024;
    stroke(x,y,2+random()*11,-random()*7,i%3?'#fff9d528':'#7444391e',1+random()*2);
  }
  const texture = new T.CanvasTexture(paper);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

type Layers = { structure: Drawing; art: Drawing; windows: Drawing; glass: Drawing; reflection: Drawing };

function shopfronts({structure:s, art, windows, reflection}: Layers, wall: Wall, order: number[], repeat: number) {
  const size = wall.width / order.length;
  const { panel, bar, p, width } = wall;
  // Sample the baked cafe, clothing and lifestyle illustrations already
  // loaded by the original mall. Reuse the same GPU texture and sampler.
  const crops = [[.134,.44],[.44,.741],[.74,1]];
  const style = [0,1,2,-1,-1,0,1,2];
  bar(s,0,width,5.74,-.1,3.82,.16,0xfdeacc);
  bar(s,0,width,7.29,.15,.17,.65,0xc18b62);
  bar(s,0,width,7.41,.23,.1,.88,0xffe8bd);
  for (const [i,k] of order.entries()) {
    const u=i*size, v=u+size;
    const shade = new T.Color(shops[k][1]).getHex();
    if(style[k]<0) {
      panel(art,u,v,FLOOR,6.68,0,0xffffff,tile(658+(k-3)*696,3,678,445));
    } else {
      const [x0,x1]=crops[style[k]];
      panel(windows,u,v,FLOOR,6.68,0,0xffffff,[x0/repeat,.012,x1/repeat,.929]);
    }
    // Depth is in the window reveals, not in props at the edge of the crowd.
    bar(s,u-.055,u+.055,5.50,.09,3.29,.22,0xc1885a);
    bar(s,u-.031,u+.031,5.50,.208,3.29,.02,0xffdda6);
    bar(s,u,v,6.89,.13,.63,.22,0x855439);
    panel(art,u+.045,v-.045,6.61,7.165,.253,0xffffff,tile(4,96*k+3,632,90));
    bar(s,u+.02,v-.02,6.57,.18,.047,.24,0xffeac2);
    bar(s,u+.02,v-.02,3.98,.12,.2,.18,0x987452);
    if(k===0 || k===4 || k===7) {
      for(let t=0;t<15;t++){
        const a=u+.09+t*(size-.18)/15,b=a+(size-.18)/15;
        const c=t%2 ? 0xffedc9 : shade;
        panel(s,a,b,6.34,6.59,.64,c,undefined,.22);
        panel(s,a,b,6.23,6.34,.64,c);
      }
    } else {
      for(const dx of [.18,.8]) {
        const x=u+size*dx;
        bar(s,x-.018,x+.018,5.32,.16,2.50,.037,0xb79574);
        reflection.quad(p(x-.68,4.1,.125),p(x-.49,4.1,.125),
                        p(x+.46,6.5,.125),p(x+.26,6.5,.125),0xffffed);
      }
    }
  }
}

// The coloured bands are actual balcony edges. Break the balustrade at the
// upper landing, so the two escalators arrive on an open walkway.
function balustrade({structure:s,art,glass,reflection}: Layers, wall: Wall, gardens: number[], floorMark: number | null) {
  const {panel,bar,width,p}=wall;
  const n=Math.ceil(width/1.52);
  bar(s,0,width,FLOOR-.20,0,.40,.12,0xffe3b4);
  bar(s,0,width,FLOOR-.36,.045,.060,.12,0xb77c51);
  bar(s,0,width,FLOOR-.305,.065,.030,.06,0xfffabd);
  bar(s,0,width,FLOOR+.048,0,.117,.16,0x537980);
  bar(s,0,width,FLOOR+1.08,0,.060,.106,0x665149);
  bar(s,0,width,FLOOR+1.12,0,.036,.12,0xd49862);
  for(let i=0;i<=n;i++){
    const u=width*i/n, v=width*(i+1)/n;
    bar(s,u-.023,u+.023,FLOOR+.58,0,1.055,.05,0x6e9292);
    bar(s,u-.02,u-.006,FLOOR+.58,.031,1.055,.012,0xfff4d2);
    if(i===n) break;
    panel(glass,u+.022,v-.022,FLOOR+.09,FLOOR+1.054,0,0x76c6cf);
    panel(s,u+.021,v-.021,FLOOR+.109,FLOOR+.133,.022,0xafe0da);
    reflection.quad(p(u+.076,FLOOR+.14,.013),p(u+.22,FLOOR+.14,.013),
                    p(u+.64,FLOOR+1.04,.013),p(u+.49,FLOOR+1.04,.013),0xfffff9);
    // Recesses and amber downlights under the walkway.
    const mid=(u+v)*.5;
    bar(s,mid-.126,mid+.126,FLOOR-.411,-.6,.023,.22,0xb2946e);
    bar(s,mid-.092,mid+.092,FLOOR-.429,-.6,.018,.155,0xfff6b0);
  }
  gardens.forEach((u,i)=>{
    panel(art,u-1.07,u+1.07,FLOOR-.285,FLOOR+.62,.163,
          0xffffff,tile(652+(i%2)*692,463,686,284));
  });
  if(floorMark!==null) {
    panel(art,floorMark-.36,floorMark+.36,FLOOR-.53,FLOOR+.19,.172,0xffffff,tile(0,771,248,250));
  }
}

function gallery(layers: Layers, repeat: number) {
  const {structure:s}=layers;
  const midX=(WEST+EAST)/2;
  for(const side of [-1,1]) {
    // Continuous opening in the middle, no columns or freestanding shelves.
    s.box(-2,FLOOR-.20,side*(END+2),24,.4,4,0xf7e7ce);
  }
  s.box((WEST-14)/2,FLOOR-.20,0,WEST+14,.4,END*2,0xf7e7ce);
  s.box((EAST+10)/2,FLOOR-.20,0,10-EAST,.4,END*2,0xf7e7ce);
  balustrade(layers,wall(WEST,-END,EAST,-END),[1.7,6,13.2],9.5);
  balustrade(layers,wall(EAST,END,STAIRS+HALF,END),[1.85,6.8,11.8],4.2);
  balustrade(layers,wall(STAIRS-HALF,END,WEST,END),[],null);
  balustrade(layers,wall(EAST,-END,EAST,END),[2,8.9],5.5);
  balustrade(layers,wall(WEST,END,WEST,-END),[1.5,7.75],4.75);
  // Both openings follow the same axis as the ground-floor corridor.
  shopfronts(layers,wall(-2.86,-8.9,9.9,-8.9),[3,0,6],repeat);
  shopfronts(layers,wall(9.9,8.9,-2.86,8.9),[3,6,2],repeat);
  shopfronts(layers,wall(-14.35,26,-14.35,8.9),[4,7,0],repeat);
  shopfronts(layers,wall(-14.35,-8.9,-14.35,-26),[5,1,6],repeat);
  for (const side of [-1, 1]) {
    for (const [a,b,floorColor,wallColor] of [
      [9.5,24,0xf1e5cd,0xe7d9bf],
      [24,39,0xd9cfbe,0xd6c9b0],
      [39,55,0xb4a995,0xb8ab95],
    ]) {
      const z = side*(a+b)/2;
      s.box(-8.68,FLOOR-.2,z,11.64,.4,b-a,floorColor);
      s.box(-2.86,FLOOR+1.9,z,.11,3.8,b-a,wallColor);
      s.box(-14.49,FLOOR+1.9,z,.11,3.8,b-a,wallColor);
      s.box(-8.68,CEILING-.1,z,11.64,.22,b-a,wallColor);
    }
    for (let distance=10; distance<55; distance+=2) {
      const z = side*distance;
      s.box(-8.68,FLOOR+.005,z,11.64,.006,.018,distance<33?0xcbbda4:0xa79a87);
      if (distance<48) s.box(-6.4,CEILING-.23,z,.56,.04,.15,distance<33?0xffedc4:0xe5d2a8);
    }
    s.box(-9.79,FLOOR+1.86,side*46,9.42,3.72,.19,0xb3a58e);
    s.box(-8.68,FLOOR+1.86,side*55,11.64,3.72,.13,0x948775);
  }
  shopfronts(layers,wall(9.9,-8.9,9.9,8.9),[1,4,5,2],repeat);
  shopfronts(layers,wall(-13.9,8.9,-13.9,-8.9),[0,3,1,4],repeat);

  // Return ceiling closes the galleries around a barrel-vaulted roof light.
  const w=EAST-WEST;
  s.box((WEST-14)*.5,CEILING-.1,0,WEST+14,.35,19,0xfff1d6);
  s.box((EAST+10)*.5,CEILING-.1,0,10-EAST,.35,19,0xfff1d6);
  for(const side of [-1,1]) {
    s.box(midX,CEILING-.1,side*(END+2),w,.35,4,0xfff1d6);
    s.box(midX,CEILING-.235,side*END,w,.11,.16,0xd49c6e);
    s.box(midX+side*w*.5,CEILING-.235,0,.16,.11,END*2,0xd49c6e);
    for (const d of [.24,.36,2.75]) {
      s.box(midX,CEILING-.30,side*(END+d),w+2*d,.054,.06,0xd9b488);
      s.box(midX+side*(w*.5+d),CEILING-.30,0,.06,.054,2*(END+d),0xd9b488);
    }
    for(let k=-5;k<=5;k++){
      s.box(midX+k*1.62,CEILING-.308,side*(END+1.51),.3,.06,.24,0xfff9c9);
      s.box(midX+side*(w*.5+1.5),CEILING-.308,k*1.35,.24,.06,.3,0xfff9c9);
    }
  }
}

function skylight({ structure:s,art }: Layers) {
  const length = EAST-WEST;
  const curve = (x: number, t: number): Point =>
    [x,CEILING+1.83*(1-t*t),END*t];
  for (let i=0;i<16;i++) {
    const a=i/8-1,b=(i+1)/8-1;
    const l=curve(WEST,a), r=curve(EAST,a);
    const ln=curve(WEST,b), rn=curve(EAST,b);
    art.quad(l,r,rn,ln,0xffffff,[.263,.014+.22*(1-Math.abs(a)),.995,.014+.22*(1-Math.abs(b))]);
    for (let j=0;j<=8;j++) {
      const x=WEST+length*j/8;
      const v=curve(x,a), u=curve(x,b);
      v[1]-=.058; u[1]-=.058;
      const rib=j%2===0;
      s.beam(v,u, rib ? .165 : .067, rib ? .116 : .043, rib ? 0xfff6dc : 0x85aab2);
    }
    for (const x of [WEST,EAST]) {
      const v=curve(x,a),u=curve(x,b);
      art.quad([x,CEILING-.1,v[2]],[x,CEILING-.1,u[2]],u,v,0xf4f9f4,
        [.28+.34*(1+a),.02,.28+.34*(1+b),.18]);
      if(i>0 && i%2===0) {
        const h=v[1]-CEILING;
        s.box(x,CEILING+h*.5-.06,v[2],.096,h+.2,.058,0xe6dfc3);
      }
    }
    if(i%2===0) {
      l[1]-=.025;r[1]-=.025;
      s.beam(l,r,.07,.055,0x7da0ae);
    }
  }
}

function mallClock(level: T.Group, atlas: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 248;
  const ctx = canvas.getContext('2d')!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const face = new Drawing();
  wall(WEST,END,WEST,-END).panel(face,END-.78,END+.78,CEILING-.45,CEILING+1.11,.18,
    0xffffff,[0,0,1,1]);
  face.add(level,'Atrium • local clock',{map,alphaTest:.42});
  let lastSecond = -1;
  function hand(turns: number, length: number, width: number, color = '#234d53') {
    const angle = turns * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(124,124);
    ctx.lineTo(124 + length * Math.sin(angle),124 - length * Math.cos(angle));
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  return () => {
    // Read wall time on the first visible frame after a pause, never game time.
    const second = Math.floor(Date.now() / 1000);
    if (second === lastSecond) return;
    lastSecond = second;
    const now = new Date(second * 1000);
    const minutes = now.getMinutes() + now.getSeconds() / 60;
    ctx.clearRect(0,0,248,248);
    ctx.drawImage(atlas,268,772,248,248,0,0,248,248);
    hand((now.getHours() % 12 + minutes / 60) / 12,49,11);
    hand(minutes / 60,67,8);
    hand(now.getSeconds() / 60,72,4,'#b64c32');
    ctx.beginPath();
    ctx.arc(124,124,8,0,2*Math.PI);
    ctx.fillStyle = '#d8a04f';
    ctx.fill();
    map.needsUpdate = true;
  };
}

// The first and last few treads run flat under the comb plates. Both lanes
// share one draw call. Only Y and Z translations change when this is in view.
const RISES = 20, RISE = FLOOR/RISES, RUN = .338, START = -2.54;
const FINISH = START + RISES*RUN;
function treads(root: T.Group) {
  const step=new Drawing();
  step.box(0,-RISE*.51,0,.984,RISE*1.02,RUN-.003,0x385664);
  step.box(0,.003,0,.982,.008,RUN-.023,0x849da2);
  step.box(0,.007,-RUN*.45,.982,.009,.032,0xffcf59);
  step.box(0,-RISE*.38,-RUN/2,.98,.038,.004,0x53717a);
  const template=step.add(new T.Group(),'Tread');
  const count=RISES+8;
  const steps=new T.InstancedMesh(template.geometry,template.material,count*2);
  steps.name='Atrium • moving steps';
  steps.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const matrix=new T.Matrix4();
  for(let i=0;i<2*count;i++){
    matrix.makeTranslation(STAIRS+(i<count?-.55:.55),0,0);
    steps.setMatrixAt(i,matrix);
  }
  const animate=()=>{
    const data=steps.instanceMatrix.array;
    const shift=(performance.now()*.001*1.42)%count;
    for(let i=0;i<count*2;i++){
      const t=(i+(i<count?shift:-shift)+count)%count-4;
      data[i*16+13]=.054+T.MathUtils.clamp(t,0,RISES)*RISE;
      data[i*16+14]=START+t*RUN;
    }
    steps.instanceMatrix.needsUpdate=true;
  };
  steps.boundingSphere=new T.Sphere(new T.Vector3(STAIRS,1.95,.82),5.55);
  animate();
  root.add(steps);
  return animate;
}

// Walk along the landing, ride a matching tread, then continue along the
// other floor. Keep the same sprite and character throughout the trip.
function escalatorRiders(root: T.Group) {
  const start = performance.now();
  const firstTread = -149;
  const lastTread = 164;
  const tripLength = lastTread - firstTread;
  const cycleLength = 336; // a multiple of the 28-tread loop
  const laneX = (direction: number, z: number) => {
    const lane = STAIRS - direction * .55;
    const depth = Math.abs(z);
    const landingX = T.MathUtils.lerp(lane, -4.36 + direction * .26,
      T.MathUtils.smoothstep(depth, 10, 40));
    return T.MathUtils.lerp(landingX, -11.8 + direction * .35,
      T.MathUtils.smoothstep(depth, 48, 52.5));
  };
  // Space riders by three step loops. Only one per direction fits within
  // the 20-step ride, while the other riders are walking on the landings.
  const ridersPerDirection = 4;
  const riderInterval = cycleLength / ridersPerDirection;
  const riders = Array.from({ length: 2 * ridersPerDirection }, (_, index) => {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      transparent: true, depthWrite: false, alphaTest: .04, toneMapped: false,
    }));
    sprite.name = index < ridersPerDirection ? 'Escalator rider up' : 'Escalator rider down';
    sprite.center.set(.5, 0);
    sprite.visible = false;
    root.add(sprite);
    return sprite;
  });
  let images: Record<string, T.Texture[]> = {};
  let pool: string[] = [];
  return {
    populate(poses: typeof images, ids: string[]) {
      images = poses;
      pool = ids.filter(id => poses[id]?.length === 4);
    },
    update(camera: T.Camera) {
      if (pool.length < 2) return;
      const now = performance.now() * .001 * 1.42;
      const origin = Math.floor(start * .001 * 1.42);
      riders.forEach((sprite, index) => {
        const up = index < ridersPerDirection;
        const direction = up ? 1 : -1;
        const slot = index % ridersPerDirection;
        const ticks = now - origin + (up ? 154 : 148) + slot * riderInterval;
        const trip = Math.floor(ticks / cycleLength);
        const phase = ticks - trip * cycleLength;
        sprite.visible = phase < tripLength;
        if (!sprite.visible) return;

        // Integers here share the same phase as the instanced steps.
        const tread = direction === 1 ? firstTread + phase : lastTread - phase;
        const z = START + tread * RUN;
        const x = laneX(direction, z);
        const dx = laneX(direction, z + direction * .1) - x;
        const riding = tread >= 0 && tread <= RISES;
        const y = riding ? .075 + tread * RISE : (tread > RISES ? FLOOR : 0) +
          .017 * (1 - Math.cos(phase * 3)) / 2;
        sprite.position.set(x, y, z);

        const id = pool[(trip * riders.length + index) % pool.length];
        const basis = camera.matrixWorld.elements;
        const side = dx * basis[0] + direction * .1 * basis[2];
        const front = direction * .1 * basis[0] - dx * basis[2];
        const pose = Math.abs(side) > Math.abs(front) ? (side > 0 ? 1 : 2) : (front > 0 ? 0 : 3);
        const texture = images[id][pose];
        const image = texture.image as HTMLImageElement | undefined;
        sprite.visible = !!image?.height;
        if (!image?.height) return;
        if (sprite.material.map !== texture) {
          if (!sprite.material.map) sprite.material.needsUpdate = true;
          sprite.material.map = texture;
          const height = 1.68 * 1.32;
          const width = Math.min(height * image.width / image.height, 1.08);
          sprite.scale.set(width, height, 1);
        }
        sprite.updateMatrixWorld();
      });
    },
  };
}

function escalators(layers: Layers,root: T.Group) {
  const {structure:s, glass,reflection}=layers;
  const lower=START-1.15, upper=END-.07;
  const run: [number,number][]=[[lower,0],[START,0],[FINISH,FLOOR],[upper,FLOOR]];
  // Recessed approach and landing plates conceal the end of the loop.
  for (const [z,y] of [[lower,0],[upper,FLOOR]]) {
    s.box(STAIRS,y+.057,z,2*HALF,.114,.98,0x7a9296);
    s.box(STAIRS,y+.116,z,2*HALF,.012,.57,0xa6b5b8);
    s.box(STAIRS,y+.119,z+(y ? -.47 : .47),2*HALF,.014,.044,0xffca47);
  }
  for(let i=1;i<run.length;i++){
    const [a,ay]=run[i-1], [b,by]=run[i];
    const path=(x: number,offset: number,h: number,w: number,color: number)=>
      s.beam([x,ay+offset,a],[x,by+offset,b],h,w,color);
    path(STAIRS,-.39,.41,2*HALF,0x688e93);
    path(STAIRS,-.59,.075,2*HALF+.036,0x3a5f6c);
    for (const side of [-1,0,1]){
      const x=STAIRS+side*HALF;
      path(x,-.18,.47,.115,0xacc5c4);
      path(x,-.32,.117,.124,0x388996);
      path(x,-.20,.022,.132,0xf9e5ac);
      path(x,.06,.075,.134,0xe0eeeb);
      path(x,.115,.026,.109,0x51727b);
      path(x,.889,.047,.071,0x99bec4);
      path(x,.958,.11,.10,0x263f4b);
      path(x,1.009,.017,.08,0x657f84);
      glass.quad([x,ay+.1,a],[x,by+.1,b],[x,by+.91,b],[x,ay+.91,a],0x8fcfd6);
      const n=i===2?8:1;
      for(let j=0;j<n;j++){
        const z=a+(b-a)*j/n, y=ay+(by-ay)*j/n;
        const d=(by-ay)/(b-a);
        s.box(x,y+.494,z,.034,.796,.032,0x75a5ab);
        if(side===1)reflection.quad([x+.01,y+.14,z+.14],[x+.01,y+.14+d*.12,z+.26],
          [x+.01,y+.86+d*.35,z+.49],[x+.01,y+.86+d*.23,z+.37],0xfffffc);
      }
    }
  }
  // Rounded handrail returns. Keep even the outer rail out of the pedestrian lanes.
  for(const lane of [-1,0,1]){
    const x=STAIRS+lane*HALF;
    for(const dir of [-1,1]) {
      const z=dir>0?upper:lower, y=(dir>0?FLOOR:0);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/12, b=(j+1)*Math.PI/12;
        const p=(t:number,r:number):Point=>[x,y+.55+r*Math.cos(t),z+dir*r*Math.sin(t)];
        const l=p(a,.41),r=p(b,.41);
        s.beam(l,r,.104,.098,0x263f4b);
        s.quad(p(a,.355),p(b,.355),p(b,.455),p(a,.455),0x263f4b);
        glass.quad([x,y+.55,z],p(a,.36),p(b,.36),[x,y+.55,z],0x8fcfd6);
      }
    }
  }
  return treads(root);
}

// Identical, immobile lounge modules used to make two draw calls per cushion.
// Group only opaque static boxes by their existing material. The originals
// retain their object IDs and transforms for the layout inspector.
function batchFurniture(root: T.Group) {
  const byMaterial = new Map<T.Material,T.Mesh<T.BoxGeometry,T.Material>[]>();
  root.updateMatrixWorld(true);
  root.traverse(obj=>{
    if (!(obj instanceof T.Mesh) || !(obj.geometry instanceof T.BoxGeometry) ||
        !obj.visible || obj.material.transparent || Array.isArray(obj.material) ||
        obj.castShadow || obj.receiveShadow || obj.children.length) return;
    let list=byMaterial.get(obj.material);
    if(!list)byMaterial.set(obj.material,list=[]);
    list.push(obj);
  });
  for (const [material,list] of byMaterial) {
    if (list.length<4) continue;
    const batch=new T.InstancedMesh(new T.BoxGeometry(),material,list.length);
    batch.name='Mall • fixed fittings';
    const m=new T.Matrix4();
    list.forEach((mesh,i)=>{
      const {width,height,depth}=mesh.geometry.parameters;
      m.makeScale(width,height,depth).premultiply(mesh.matrixWorld);
      batch.setMatrixAt(i,m);
      mesh.visible=false;
    });
    root.add(batch);
  }
}

// Keep two walking lanes behind the glass and clear of the landings.
// Each lane uses the matching walk illustration as seen from the atrium.
function promenade(level: T.Group) {
  const outline = new T.Path();
  const x0 = WEST-1.36, x1 = EAST+1.36, z = END+1.68, r=1.65;
  outline.moveTo(x0,z-r);
  outline.lineTo(x0,-z+r);
  outline.absarc(x0+r,-z+r,r,Math.PI,1.5*Math.PI,false);
  outline.lineTo(x1-r,-z);
  outline.absarc(x1-r,-z+r,r,1.5*Math.PI,2*Math.PI,false);
  outline.lineTo(x1,z-r);
  outline.absarc(x1-r,z-r,r,0,.5*Math.PI,false);
  outline.lineTo(x0+r,z);
  outline.absarc(x0+r,z-r,r,.5*Math.PI,Math.PI,false);
  const len=outline.getLength();
  const geometry = new T.PlaneGeometry(1,1).translate(0,.5,0);
  const here = new T.Vector2(), ahead = new T.Vector2();
  const started = performance.now();
  const heights = [2.01,1.93,2.08,1.94].map(height => height * 1.2);
  const people: T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[] = [];
  let pool: string[] = [];
  let downstairs: {characterId:string}[]=[];
  let images: Record<string,T.Texture[]> = {};
  function populate(poses: typeof images, ids: string[], walkers: typeof downstairs) {
    images=poses; downstairs=walkers;
    pool=ids.filter(id=>poses[id]?.[1] && poses[id]?.[2]);
    const n = Math.min(4, pool.length-walkers.length);
    for (let i=0;i<n;i++) {
      const person=new T.Mesh(geometry,new T.MeshBasicMaterial({alphaTest:.33,toneMapped:false}));
      person.name='Gallery shopper '+(i+1);
      level.add(person);
      people.push(person);
    }
  }
  function update() {
    const time=(performance.now()-started)/1000;
    for (let i=0;i<people.length;i++) {
      const person=people[i];
      // Ground-floor walkers have priority when a lane changes character.
      const id=person.userData.characterId;
      if(!id || downstairs.some(w=>w.characterId===id)) {
        const free=pool.find(k=>!downstairs.some(w=>w.characterId===k) &&
          !people.some(p=>p.userData.characterId===k));
        if(!free) { person.visible=false; continue; }
        person.userData.characterId=free;
        person.material.map=images[free][i % 2 === 0 ? 1 : 2];
      }
      const image=person.material.map?.image as HTMLImageElement | undefined;
      person.visible=!!image?.height;
      if(!image?.height) continue;
      const direction = i % 2 === 0 ? 1 : -1;
      const progress = direction * time * .76 / len + .073 + i / people.length;
      const u = progress - Math.floor(progress);
      outline.getPointAt(u, here);
      outline.getPointAt((u + .001) % 1, ahead);
      ahead.sub(here).normalize();
      const laneOffset = direction * .42;
      const height = heights[i];
      person.position.set(here.x - ahead.y * laneOffset,
        FLOOR + .014 * Math.abs(Math.sin(time * 4 + i)), here.y + ahead.x * laneOffset);
      person.rotation.y = Math.atan2(-ahead.y, ahead.x);
      person.scale.set(height*image.width/image.height,height,1);
      person.updateMatrixWorld();
    }
  }
  return {populate,update};
}

export function mall(background: T.Group, storefront: T.Texture) {
  // Move only the middle B-side lounge and its potted plant along the
  // corridor. Keep the original six walking routes and spectator positions.
  for(const name of ['mall_sofa_lounge_01','Plant_左側面ローソファ01']){
    const item=background.getObjectByName(name);
    if(item)item.position.z-=7.42;
  }
  batchFurniture(background);
  const root=new T.Group();
  root.name='V2 • shopping mall atrium';
  const makeLayers = (): Layers => ({structure:new Drawing(),art:new Drawing(),windows:new Drawing(),
                                     glass:new Drawing(),reflection:new Drawing()});
  const level = new T.Group(), stairs = new T.Group();
  level.name='Atrium • upper gallery';
  stairs.name='Atrium • escalators';
  root.add(level,stairs);
  const shoppers = promenade(level);
  const layers=makeLayers();
  const {structure,windows,art,glass,reflection}=layers;
  const shopsAtEnds = new Drawing();
  const corridor = new Drawing();
  // Continue the original 40 m shop plane with the same UV density and phase.
  for (const side of [-1, 1]) {
    const near = 20, far = 39;
    const start = side > 0 ? far : -near;
    const end = side > 0 ? near : -far;
    const shop = wall(-14.44,start,-14.44,end);
    shop.panel(shopsAtEnds,0,shop.width,0,3.8,0,0xffffff,
      [(20-start)/40,0,(20-end)/40,1]);
    for (const [a,b,floorColor,wallColor] of [
      [19.98,25,0xe5e1d7,0xe5dac9],
      [25,32,0xd9d4c9,0xddd1be],
      [32,39,0xc6c0b3,0xc7bba8],
      [39,45,0xaaa498,0xb0a492],
      [45,51,0x89847b,0x9a8f81],
      [51,55,0x79756e,0x857b6e],
    ]) {
      const z = side*(a+b)/2;
      corridor.box(-8.68,-.019,z,11.64,.04,b-a,floorColor);
      corridor.box(-2.86,1.9,z,.11,3.8,b-a,wallColor);
      corridor.box(-8.68,3.69,z,11.64,.22,b-a,wallColor);
      if (a >= 39) corridor.box(-14.48,1.86,z,.10,3.72,b-a,wallColor);
    }
    // The opening at the far end turns into a darker cross corridor.
    corridor.box(-9.79,1.86,side*46,9.42,3.72,.19,0x9c9180);
    corridor.box(-8.68,1.86,side*55,11.64,3.72,.13,0x797169);
    for (let z=20; z<55; z+=2) {
      corridor.box(-8.68,.005,side*z,11.64,.006,.016,z<32?0xb8b2a6:0x918a7d);
      if (z<48) {
        for (const x of [-10.8,-4.1]) {
          corridor.box(x,3.56,side*z,.48,.022,.13,z<29?0xffefcb:z<39?0xe5d6b8:0xc6b69e);
        }
      }
    }
  }
  shopsAtEnds.add(root,'Atrium • side shops',{
    map:storefront,transparent:true,opacity:.85,depthWrite:false,toneMapped:true,
  }).renderOrder=-1;
  corridor.add(root,'Atrium • ground floor passages');
  gallery(layers,storefront.repeat.x);
  skylight(layers);
  structure.add(level,'Atrium • timber, rails and soffits');
  windows.add(level,'Atrium • illustrated windows',{ map:storefront });
  art.add(level,'Atrium • signs, gardens and sky',{ map:details ??= paintDetails(),alphaTest:.42 });
  const updateClock = mallClock(level, details.image);
  const glazing = {transparent:true,depthWrite:false};
  glass.add(level,'Atrium • glass',{...glazing,opacity:.32}).renderOrder=-.6;
  reflection.add(level,'Atrium • highlights',{...glazing,opacity:.38}).renderOrder=-.5;
  const lift=makeLayers();
  const animateSteps=escalators(lift,stairs);
  const riders=escalatorRiders(stairs);
  lift.structure.add(stairs,'Atrium • escalator trusses');
  lift.glass.add(stairs,'Atrium • escalator glass',{...glazing,opacity:.34}).renderOrder=-.4;
  lift.reflection.add(stairs,'Atrium • rail highlights',{...glazing,opacity:.35}).renderOrder=-.3;
  background.add(root);

  // The camera moves *inside* a hollow box, for which ordinary sphere culling
  // is ineffective. If the whole view passes down through the open centre at
  // the lowest trim height, the upper floor can contribute no pixels.
  const ray = new T.Vector3(), vp = new T.Matrix4(), frustum = new T.Frustum();
  const stairBounds = new T.Box3().setFromObject(stairs).expandByScalar(.2);
  stairBounds.expandByPoint(new T.Vector3(-13, 0, -54));
  stairBounds.expandByPoint(new T.Vector3(-3.6, FLOOR+2.35, 54));
  function canSeeGallery(camera: T.Camera) {
    const {x,y,z}=camera.position;
    const h=y-(FLOOR-.57);
    for(let i=0;i<4;i++){
      ray.set(i&1?1:-1,i&2?1:-1,.5).unproject(camera).sub(camera.position);
      if(ray.y>=0) return true;
      if(h<=0) continue;
      const u=x-ray.x*h/ray.y, v=z-ray.z*h/ray.y;
      if(u<WEST+.3||u>EAST-.3||Math.abs(v)>END-.3) return true;
    }
    return false;
  }
  return {
    populate(...args: Parameters<typeof shoppers.populate>) {
      shoppers.populate(...args);
      riders.populate(args[0], args[1]);
    },
    prepare(camera: T.Camera) {
      level.visible=canSeeGallery(camera);
      if (level.visible) {
        updateClock();
        shoppers.update();
      }
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      stairs.visible=frustum.setFromProjectionMatrix(vp).intersectsBox(stairBounds);
      if(stairs.visible) {
        animateSteps();
        riders.update(camera);
      }
    }
  };
}
