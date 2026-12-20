// Three equal 510 m paths. Only the timing ratios are to scale.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const TAU = 2 * PI;
const DISTANCE = 510;
const SPEEDS = [340, 1500, 5200];
const LEFT = -2.03, LENGTH = -2 * LEFT;

function display(lane, speed, ready) {
  const c = document.createElement('canvas');
  c.width = 1280; c.height = 120;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0,0,0,120);
  bg.addColorStop(0,'#20455b'); bg.addColorStop(1,'#0c263a');
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,1280,120);
  ctx.fillStyle = '#587c88';
  ctx.fillRect(427,24,3,72); ctx.fillRect(854,24,3,72);
  ctx.textAlign = 'center';
  ctx.font = 'bold 77px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.fillStyle = ['#ffdb90','#91edff','#d8e6fa'][lane];
  ctx.fillText(['空气 15℃','水','钢'][lane],213,88);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 82px Arial, sans-serif';
  ctx.fillText(speed+' m/s',642,89);
  ctx.fillStyle = ready ? '#79ffcb' : '#a7c7d0';
  ctx.fillText(ready ? (DISTANCE/speed).toFixed(2)+' s' : '–.–– s',1067,89);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Batching the fixed metalwork keeps the six stations inexpensive to draw.
function fuse(staticParts, root) {
  const groups = new Map();
  for (const obj of staticParts) {
    obj.updateMatrix();
    const g = obj.geometry;
    if (!g.index) g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    if (!groups.has(obj.material)) groups.set(obj.material,[]);
    groups.get(obj.material).push(g.applyMatrix4(obj.matrix));
  }
  for (const [mat,parts] of groups) {
    const mesh = new T.Mesh(mergeGeometries(parts),mat);
    mesh.castShadow=mesh.receiveShadow=!mat.transparent;
    root.add(mesh);
    parts.forEach(g=>g.dispose());
  }
}

export function makeRace() {
  const root = new T.Group();
  root.name = 'sound-speed-comparator';
  const fixed = [];
  const pbr = (color,metalness=0,roughness=.32) => new T.MeshStandardMaterial({color,metalness,roughness});
  const flat = color => new T.MeshBasicMaterial({color,toneMapped:false});
  const ink=pbr(0x183346,.23), blue=pbr(0x264960,.34), mint=pbr(0x42d1bc,.03,.2);
  const petrol=pbr(0x008985,.17,.26), ivory=pbr(0xfff3d8,.09,.31), black=pbr(0x101f2c,.08,.65);
  const nickel=pbr(0x8296a9,.85,.3), steel=pbr(0xc8dae9,.89,.23), gold=pbr(0xffbf57,.75,.245);
  const amber=flat(0xff851a), light=flat(0xfffbcc);
  const air=pbr(0xa6e7f3,0,.13), water=pbr(0x079eee,.04,.14);
  for(const [m,a] of [[air,.18],[water,.56]]) {
    m.transparent=true; m.opacity=a; m.depthWrite=false;
  }
  const add = (geo,mat,x,y,z,dynamic=false) => {
    const obj = new T.Mesh(geo,mat);
    obj.position.set(x,y,z);
    if(dynamic) root.add(obj); else fixed.push(obj);
    return obj;
  };
  const box = (m,x,y,z,w,h,d,r=.035) => add(r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),m,x,y,z);
  function cylinder(m,x,y,z,r,h,axis='y',n=36) {
    const ob=add(new T.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')ob.rotation.z=PI/2;
    if(axis==='z')ob.rotation.x=PI/2;
    return ob;
  }
  function hoop(m,x,y,z,r,t,axis='x',dynamic=false) {
    const ob=add(new T.TorusGeometry(r,t,8,40),m,x,y,z,dynamic);
    if(axis==='x')ob.rotation.y=PI/2;
    else if(axis==='y')ob.rotation.x=PI/2;
    return ob;
  }
  function bolt(x,y,z,r) {
    cylinder(steel,x,y,z,r,.018,'z',14);
    box(ink,x,y,z+.01,1.25*r,.3*r,.005,0).rotation.z=.7;
  }
  // Shock absorbing feet, telescoping posts and gold ferrules.
  for(const sign of [-1,1]) {
    const x=sign*2.535;
    box(black,x,.056,0,.79,.112,1.18,.05);
    box(ink,x,.14,0,.89,.135,1.32,.063);
    box(gold,x,.215,0,.835,.048,1.254,.02);
    box(mint,x,.299,0,.82,.15,1.232,.065);
    for(const z of [-.24,.24]) {
      cylinder(nickel,x,1.91,z,.084,3.03);
      cylinder(ink,x,.438,z,.146,.15);
      cylinder(gold,x,.521,z,.13,.044);
      cylinder(blue,x,3.478,z,.127,.102);
      cylinder(steel,x,3.554,z,.087,.056,'y',6);
    }
    for(let j=0;j<2;j++) {
      const y=1.46+1.11*j;
      box(petrol,x,y,0,.42,.439,.65,.065);
      for(const yy of [-.117,.117])
        box(gold,x,y+yy,0,.441,.043,.675,.022);
    }
  }
  const frames=[];
  SPEEDS.forEach((v,lane)=>{
    const y=3.10-lane*1.11;
    const led=pbr(0x577885,.25,.19);
    const lamp=pbr(0xff7408,.1,.24);
    for(const sign of [-1,1]){
      const x=sign*2.535;
      box(ink,x,y,-.125,.759,.805,.643,.15);
      box(sign===1?mint:petrol,x,y,.03,.751,.78,.736,.152);
      box(ivory,x,y,.291,.734,.738,.323,.15);
      for(const k of [-1,1])for(const l of [-1,1])
        bolt(x+k*.245,y+l*.249,.453,.032);
      cylinder(ink,x,y,.458,.263,.04,'z');
      hoop(gold,x,y,.48,.246,.019,'z');
      if(sign===-1) {
        // Flexible cone and voice-coil dome.
        cylinder(blue,x,y,.484,.222,.022,'z');
        hoop(black,x,y,.503,.186,.034,'z');
        cylinder(nickel,x,y,.5,.134,.016,'z');
        add(new T.SphereGeometry(.108,24,12),lamp,x,y,.515).scale.z=.59;
        for(let j=-1;j<=1;j++)
          box(ink,x-.377,y+.102*j,.042,.024,.049,.367,.01);
      } else {
        cylinder(black,x,y,.484,.224,.022,'z');
        hoop(led,x,y,.505,.165,.025,'z');
        cylinder(led,x,y,.503,.112,.025,'z');
        add(new T.SphereGeometry(.113,22,12),led,x,y,.511).scale.z=.54;
        for(let j=-1;j<=1;j++)box(ink,x+.377,y+.102*j,.042,.024,.049,.367,.01);
      }
      // Compression fittings at both ends of each waveguide.
      cylinder(ink,sign*2.143,y,0,.318,.16,'x');
      cylinder(gold,sign*2.098,y,0,.33,.063,'x');
      cylinder(steel,sign*2.038,y,0,.29,.077,'x');
      hoop(ink,sign*2.009,y,0,.245,.023);
      box(nickel,sign*2.107,y-.415,.105,.124,.422,.134,.023);
    }
    // Air, sealed water and solid brushed steel. The particles are an explanatory overlay.
    cylinder([air,water,steel][lane],0,y,0,.239,4.057,'x',48);
    if(lane===1) {
      cylinder(pbr(0x0b9bcb,.22,.28),0,y,-.049,.174,4.03,'x');
      for(let j=0;j<25;j++){
        const a=j*2.39996, rad=.01+.016*(1+Math.sin(1.7*j))*.5;
        add(new T.SphereGeometry(rad,8,6),ivory,-1.91+j*.159,y+.146*Math.sin(a),.151+.026*Math.cos(a));
      }
    }
    // Strong edge reflections define the transparent tube even against a bright sky.
    if(lane<2) {
      const edge=pbr(lane?0x008ebe:0x58a9b9,.29,.23);
      for(const y0 of [-.225,.235])cylinder(edge,0,y+y0,.016,.014,4.022,'x',10);
      cylinder(flat(0xe7ffff),0,y+.157,.177,.011,3.956,'x',8);
    } else {
      for(const k of [-1,1])for(let j=0;j<3;j++)
        hoop(nickel,k*(1.75+j*.074),y,0,.237,.012);
    }
    // The plaque is attached to the brackets below the tube, tilted toward the audience.
    const py=y-.527;
    box(blue,0,py,.117,4.32,.466,.15,.063).rotation.x=-.13;
    const maps=[display(lane,v,false),display(lane,v,true)];
    const screen=new T.MeshBasicMaterial({map:maps[0],toneMapped:false});
    add(new T.PlaneGeometry(4.06,.381),screen,0,py+.011,.196,true).rotation.x=-.13;
    for(const sign of [-1,1])bolt(sign*2.094,py,.198,.028);
    // Each bead oscillates locally along the direction of propagation. No bead crosses the rig.
    const particleMat=pbr([0x087f96,0xbdf8ff,0x15476b][lane],.03,.3);
    const count=32;
    const beads=new T.InstancedMesh(new T.SphereGeometry(.031,10,6),particleMat,count);
    beads.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(beads);
    const cursor=[hoop(amber,0,y,0,.301,.04,'x',true),hoop(light,0,y,0,.275,.022,'x',true)];
    const arrow=add(new T.ConeGeometry(.112,.21,16),amber,0,y,.36,true);
    arrow.rotation.z=-PI/2;
    const matrix=new T.Matrix4();
    let last=false;
    frames.push((p,run)=>{
      const k=p*v/SPEEDS[0]; // air = 1.50 s; arrival times in other media scale inversely with speed
      const arrived=k>=1-1e-8;
      if(last!==arrived) {
        last=arrived;
        screen.map=maps[+arrived];
        led.color.setHex(arrived?0x04e99f:0x577885);
        led.emissive.setHex(arrived?0x07d680:0);
      }
      const active=run && !arrived;
      lamp.emissive.setHex(active?0xff7800:0);
      const x=LEFT+k*LENGTH;
      cursor[0].visible=cursor[1].visible=active;
      cursor[0].position.x=x;
      cursor[1].position.x=x-.085;
      arrow.visible=active;arrow.position.x=x+.10;
      for(let j=0;j<count;j++) {
        const rest=LEFT+.082+j*(LENGTH-.164)/(count-1);
        const delta=(x-rest)/.53;
        const offset=active ? .065*Math.sin(delta*4)*Math.exp(-delta*delta) : 0;
        matrix.makeTranslation(rest+offset,y+.025,.263);
        beads.setMatrixAt(j,matrix);
      }
      beads.instanceMatrix.needsUpdate=true;
    });
  });
  fuse(fixed,root);
  let prev=-1;
  function update(t,s={}) {
    const p=Math.min(1,Math.max(0,s.progress||0));
    const val=p===0 && s.energy ? -.01 : p;
    if(prev===val)return;
    prev=val;
    for(const frame of frames)frame(p,!!s.energy || (p>0&&p<1));
  }
  update(0);
  return {root,update};
}
