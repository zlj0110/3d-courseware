// Sound laboratory — all dimensions in stage units; the visible motion is slowed and magnified.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, TAU = 2 * PI, { sin, cos } = Math;
const vec = (x,y,z) => new T.Vector3(x,y,z);
const clamp = n => Math.max(0, Math.min(1,n));
const rng = n => () => (n = (1664525*n + 1013904223) >>> 0) / 4294967296;

function group(parent,x=0,y=0,z=0) {
  const g = new T.Group();
  if (parent) parent.add(g);
  g.position.set(x,y,z);
  return g;
}
function canvas(w,h,draw) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  draw(c.getContext('2d'),w,h);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}
function maple(red=false) {
  return canvas(1024,512,(c,w,h)=>{
    const rand = rng(123), grad = c.createLinearGradient(0,0,0,h);
    (red ? ['#d85429','#ec632a','#ee772a','#db4225','#aa2d1b'] :
      ['#d68a47','#e8a75e','#f5bb77','#efae62','#dc8e47']).forEach((v,i)=>grad.addColorStop(i/4,v));
    c.fillStyle=grad; c.fillRect(0,0,w,h);
    for(let i=0;i<630;i++){
      const y=rand()*h, phase=rand()*TAU, a=rand()*2;
      c.beginPath();
      c.strokeStyle=rand()>.45?'rgba(92,30,10,.065)':'rgba(255,229,158,.13)';
      c.lineWidth=rand()*1.8+.25;
      const from=rand()*w*.45, to=rand()*w*.45+w*.55;
      for(let x=from; x<to; x+=6)
        c.lineTo(x,y+a*sin(.009*x+phase)+2.3*sin(y*.015+x*.014)+.8*rand());
      c.stroke();
    }
  });
}
function material(color,metalness=0,roughness=.38,extra={}) {
  return new T.MeshStandardMaterial({color,metalness,roughness,...extra});
}
function palette() {
  return {
    steel:material(0xd4e4ed,.84,.24), nickel:material(0x8593a1,.78,.3),
    chrome:material(0xe9f4fc,.92,.18), brass:material(0xffbc54,.77,.27),
    teal:material(0x039997,.18,.26), mint:material(0x63e1cf,.08,.28),
    ink:material(0x162e41,.16,.52), blue:material(0x25465d,.33,.32),
    white:material(0xfff7df,.06,.38), orange:material(0xff8f18,.09,.28),
    red:material(0xec3828,.13,.23), rubber:material(0x192732,0,.78),
  };
}
function mesh(g,geo,mat,x=0,y=0,z=0) {
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y,z);
  m.castShadow=m.receiveShadow=!mat.transparent;
  g.add(m);
  return m;
}
function box(g,m,x,y,z,w,h,d,r=.04) {
  return mesh(g, r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d), m,x,y,z);
}
function cyl(g,m,x,y,z,r,h,axis='y',segments=36,top=r) {
  const obj=mesh(g,new T.CylinderGeometry(top,r,h,segments),m,x,y,z);
  if(axis==='z') obj.rotation.x=PI/2;
  if(axis==='x') obj.rotation.z=-PI/2;
  return obj;
}
function ring(g,m,x,y,z,r,t,axis='y',s=64) {
  const ob=mesh(g,new T.TorusGeometry(r,t,10,s),m,x,y,z);
  if(axis==='y') ob.rotation.x=PI/2;
  if(axis==='x') ob.rotation.y=PI/2;
  return ob;
}
function orb(g,m,x,y,z,r,ry=r,rz=r) {
  const s=mesh(g,new T.SphereGeometry(1,28,18),m,x,y,z);
  s.scale.set(r,ry,rz);
  return s;
}
function profile(g,m,x,y,z,points,axis='y',steps=72) {
  const ob=mesh(g,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),steps),m,x,y,z);
  if(axis==='z') ob.rotation.x=PI/2;
  if(axis==='x') ob.rotation.z=-PI/2;
  return ob;
}
function hose(g,m,points,r=.05,n=32) {
  const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
  return mesh(g,new T.TubeGeometry(path,n,r,12,false),m);
}
function screw(g,p,x,y,z,s=.04,axis='z') {
  cyl(g,p.steel,x,y,z,s,.035,axis,14);
  if(axis==='z') box(g,p.ink,x,y,z+.018,s*1.27,.22*s,.005,0).rotation.z=.55;
  if(axis==='y') box(g,p.ink,x,y+.018,z,s*1.27,.005,.22*s,0).rotation.y=.55;
}
function moving(ob) { ob.userData.dynamic=true; return ob; }

// Merge only static meshes in the same local coordinate system. Animated pivots remain intact.
function pack(g) {
  const byMaterial=new Map();
  for(const c of g.children) {
    if(c.isGroup){pack(c);continue;}
    if(!c.isMesh || c.isInstancedMesh || c.userData.dynamic || c.material.transparent || Array.isArray(c.material)) continue;
    if(!byMaterial.has(c.material)) byMaterial.set(c.material,[]);
    byMaterial.get(c.material).push(c);
  }
  for(const [mat,list] of byMaterial) {
    if(list.length<2) continue;
    const shapes=list.map(obj=>{
      obj.updateMatrix();
      const geom=obj.geometry;
      if(!geom.index) geom.setIndex(Array.from({length:geom.attributes.position.count},(_,i)=>i));
      return geom.applyMatrix4(obj.matrix);
    });
    const combined=mergeGeometries(shapes);
    if(!combined) continue;
    for(const obj of list){g.remove(obj);obj.geometry.dispose();}
    mesh(g,combined,mat);
  }
}
function badge(g,p,x,y,z,s) {
  box(g,p.brass,x,y,z,1.18*s,.52*s,.075*s,.035*s);
  box(g,p.ink,x,y,z+.03*s,1.11*s,.44*s,.064*s,.032*s);
  for (let i=-3;i<=3;i++)
    box(g,p.brass,x+i*.091*s,y,z+.07*s,.046*s,(.32-Math.abs(i)*.073)*s,.018*s,.009*s);
  for(let i of [-1,1]) cyl(g,p.brass,x+.46*i*s,y,z+.068*s,.031*s,.018*s,'z',12);
}

// Fresnel edge and studio reflections on glass without a screen-space transmission pass.
function glass() {
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec3 n; varying vec3 v; void main(){ vec4 a=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=-a.xyz; gl_Position=projectionMatrix*a;}',
    fragmentShader:[
      'varying vec3 n; varying vec3 v;',
      'void main(){',
      'vec3 N=normalize(n); vec3 V=normalize(v);',
      'float rim=pow(1.-abs(dot(N,V)),2.7);',
      'float q=N.x+.12*N.y;',
      'float band=(1.-smoothstep(.023,.12,abs(q+.695)))*smoothstep(-.3,.24,N.y+.15);',
      'float line=(1.-smoothstep(.006,.035,abs(q-.755)))*smoothstep(-.44,.11,N.y);',
      'float spec=pow(max(0.,dot(N,normalize(vec3(-.38,.46,.80)))),95.);',
      'float shine=(band*.28+line*.39+spec*.81)*smoothstep(.05,.39,N.z);',
      'vec3 c=mix(vec3(.48,.88,1.),vec3(.085,.49,.67),smoothstep(.08,.74,rim));',
      'c=mix(c,vec3(1.),smoothstep(.01,.16,shine));',
      'gl_FragColor=vec4(c,.028+rim*.77+shine);',
      '#include <tonemapping_fragment>',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
}
function glassWall(g,x,y,z,points) {
  const o=profile(g,glass(),x,y,z,points,'y',96);
  o.renderOrder=6;
  return o;
}

function rulerMarkings() {
  return canvas(2048,384,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    ['#c0cfda','#f5fbff','#d7e2eb','#fcfffa','#c5d1d7'].forEach((v,i)=>grad.addColorStop(i/4,v));
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const rand=rng(55);
    for(let k=0;k<320;k++){
      c.fillStyle='rgba(92,108,121,.10)'; c.fillRect(rand()*w*.45,rand()*h,rand()*w,.9);
    }
    c.fillStyle='#172532';c.textAlign='center';
    for(let i=0;i<=300;i++){
      let x=23+i*6.47, t=i%10===0?105:i%5===0?76:43;
      c.fillRect(x,0,i%10?2:4,t); c.fillRect(x,h-t*.71,i%10?2:4,t*.71);
      if(i%10===0){
        c.font='bold 48px Arial'; c.fillText(i/10,x,164);
      }
    }
    c.textAlign='left'; c.font='bold 54px Arial'; c.fillText('cm',870,246);
    c.fillStyle='#c93117'; c.fillRect(1999,0,10,h);
  });
}
function rulerRig(root,p) {
  const g=group(root);
  const wood=material(0xffffff,0,.46,{map:maple()});
  const cx=-1.52;
  for(const x of [-2.26,-.79])for(const z of [-.63,.63]) cyl(g,p.rubber,x,.08,z,.12,.16);
  box(g,p.blue,cx,.25,0,1.89,.23,1.65,.078);
  box(g,p.teal,cx,.79,0,1.78,1.01,1.55,.09);
  box(g,p.mint,cx,1.24,0,1.8,.07,1.56,.03);
  box(g,wood,cx,1.46,0,2.08,.365,1.96,.062);
  badge(g,p,cx,.79,.787,.94);
  for(const x of [-2.24,-.8]) for(const y of [.45,1.09]) screw(g,p,x,y,.774);
  const mat=material(0xffffff,.52,.35,{map:rulerMarkings()});
  const faces=Array(6).fill(p.steel);faces[2]=mat;
  const L=5.04, h=.07, level=1.675;
  const blade=moving(mesh(g,new T.BoxGeometry(L,h,.91,92,1,3),faces,0,level,0));
  const a=blade.geometry.attributes.position, base=a.array.slice();
  const x0=-.48;
  // Split clamp spans the thickness of the benchtop, with a threaded spindle.
  const X=-1.14;
  box(g,p.ink,X,1.75,0,.46,.081,.97,.032);
  box(g,p.teal,X,1.88,.04,.5,.20,1.22,.065);
  for (const z of [-.49,.58]) screw(g,p,X,1.979,z,.065,'y');
  cyl(g,p.blue,X,2.03,0,.174,.18);
  cyl(g,p.brass,X,2.15,0,.125,.16);
  for(let i=0;i<7;i++) ring(g,p.nickel,X,2.096+i*.021,0,.123,.009,'y',20);
  cyl(g,p.blue,X,2.27,0,.21,.11);
  cyl(g,p.steel,X,2.299,0,.05,.92,'x');
  for (let i of [-1,1]) orb(g,p.orange,X+.46*i,2.299,0,.08);
  for (let k of [-1,1]) {
    box(g,p.blue,X,1.66,.715*k,.295,.39,.29,.053);
    box(g,p.teal,X,1.82,.59*k,.348,.218,.4,.055);
    cyl(g,p.steel,X,1.648,.716*k,.16,.036);
  }
  g.rotation.y=.12;
  return (age,e)=>{
    const d=.56*e*cos(31*age);
    for(let i=0;i<a.count;i++) {
      const u=Math.max(0,(base[3*i]-x0)/(L*.5-x0));
      a.setY(i,base[3*i+1]+d*u*u*(1.5-.5*u));
    }
    a.needsUpdate=true;
    blade.geometry.computeVertexNormals();
  };
}

// Fixed ends, moving middle; reuse the tube vertices for the slow-motion transverse mode.
function stringModel(g,mat,span,y,z,r) {
  const strand=moving(mesh(g,new T.CylinderGeometry(r,r,span,14,60),mat,0,y,z));
  strand.rotation.z=-PI/2;
  const a=strand.geometry.attributes.position, base=a.array.slice();
  return d=>{
    for(let i=0;i<a.count;i++) {
      const u=base[3*i+1]/span;
      a.setX(i,base[3*i]-d*cos(u*PI));
    }
    a.needsUpdate=true;
    strand.geometry.computeVertexNormals();
  };
}
function stringRig(root,p,mode) {
  const g=group(root), elastic=mode===1, resonant=mode===3;
  const wood=material(0xffffff,0,.39,{map:maple()});
  const walnut=material(0x844426,0,.39);
  for(let i of [-1,1]) for(let j of [-1,1]) {
    cyl(g,p.rubber,2.02*i,.07,.51*j,.135,.14);
    cyl(g,p.brass,2.02*i,.14,.51*j,.132,.045);
  }
  box(g,p.blue,0,.223,0,4.73,.2,1.48,.077);
  box(g,wood,0,.382,0,4.83,.21,1.54,.067);
  for(let i of [-1,1]){
    const x=i*2.038;
    if(elastic){
      cyl(g,p.teal,x,.61,0,.253,.266);
      cyl(g,p.brass,x,.716,0,.26,.081);
      cyl(g,p.steel,x,1.33,0,.131,1.19);
      cyl(g,p.blue,x,1.82,0,.178,.33);
      cyl(g,p.orange,x,1.98,0,.19,.08);
      cyl(g,p.chrome,x,2.056,0,.155,.09);
      screw(g,p,x,2.105,0,.081,'y');
    }else{
      box(g,walnut,x,1.10,0,.39,1.37,1.058,.04);
      box(g,wood,x,1.10,.01,.31,1.335,1.08,.035);
      box(g,p.brass,x,1.77,0,.395,.12,1.059,.04);
      box(g,p.ink,x,1.872,0,.28,.165,.906,.03);
      cyl(g,p.steel,x,1.98,0,.085,.23);
      cyl(g,p.brass,x,2.084,0,.108,.05);
      cyl(g,p.chrome,x,2.11,0,.077,.091,'y',6);
      box(g,p.teal,x,.62,.004,.435,.285,1.12,.052);
      screw(g,p,x,.62,.568,.07);
    }
    for(const z of [-.61,.61]) screw(g,p,i*2.24,.486,z,.053,'y');
  }
  const height=elastic?1.846:2.014;
  if(!elastic) {
    // Keep both bridge positions (and therefore the sounding length) the same.
    for(let i of [-1,1]){
      if(!resonant) box(g,walnut,i*1.672,1.547,0,.544,.146,.451,.029);
      box(g,walnut,i*1.51,1.749,0,.122,.275,.45,.029);
      box(g,p.white,i*1.51,1.931,0,.119,.129,.441,.024);
    }
  }
  if(resonant){
    const face = new T.Shape();
    face.moveTo(-1.84,-.5);face.lineTo(1.84,-.5);face.lineTo(1.84,.5);face.lineTo(-1.84,.5);face.closePath();
    const aperture=new T.Path();
    aperture.absarc(0,.024,.345,0,TAU,true);face.holes.push(aperture);
    const plate=new T.ExtrudeGeometry(face,{depth:.057,bevelThickness:.01,bevelSize:.009,bevelSegments:2,curveSegments:32});
    const uv=plate.attributes.uv, pos=plate.attributes.position;
    for(let i=0;i<pos.count;i++) uv.setXY(i,pos.getX(i)/3.71+.5,pos.getY(i)/1.03+.5);
    mesh(g,plate,wood,0,.99,.60);
    box(g,wood,0,.99,-.619,3.69,1.012,.108,.038);
    box(g,material(0x281516),0,.99,-.56,3.67,.976,.022,.005);
    for(let i of [-1,1]) box(g,wood,i*1.796,.99,0,.086,.997,1.26,.023);
    box(g,walnut,0,1.489,0,3.704,.069,1.37,.033);
    box(g,wood,0,1.561,0,3.737,.119,1.4,.043);
    box(g,walnut,0,.508,0,3.705,.071,1.37,.033);
    for(const [r,m,w] of [[.348,walnut,.024],[.38,p.white,.008],[.403,walnut,.016],[.429,p.brass,.009]])
      ring(g,m,0,1.014,.679,r,w,'z');
    for(let i of [-1,1]){
      for(let j of [-1,1]) screw(g,p,i*1.664,1.016+.312*j,.669,.046);
    }
  }
  let animate;
  if(elastic){
    const band=material(0xff631b,0,.58);
    const a=stringModel(g,band,4.076,height,.188,.048);
    cyl(g,band,0,height,-.188,.048,4.076,'x',14);
    for(let i of [-1,1]){
      const edge=mesh(g,new T.TorusGeometry(.188,.048,12,26,PI),band,i*2.038,height,0);
      edge.rotation.set(PI/2,0,i>0?-PI/2:PI/2);
    }
    animate=a;
  }else{
    const m=material(0xf8aa29,.55,.27);
    animate=stringModel(g,m,3.02,height,0,.031);
    for(let i of [-1,1]) cyl(g,m,1.774*i,height,0,.032,.53,'x');
  }
  g.rotation.y=-.10;
  return (age,e)=>animate((elastic?.55:.33)*e*cos((elastic?22:34)*age));
}
function pluckScene(root,p) {
  const modes=[];
  return (t,{age,energy,mode})=>{
    if(!modes[mode]){
      const g=group(root);
      const move=mode===0?rulerRig(g,p):stringRig(g,p,mode);
      pack(g);
      modes[mode]={g,move};
    }
    modes.forEach((m,i)=>m.g.visible=mode===i);
    modes[mode].move(age,energy);
  };
}

function drumScene(root,p) {
  const g=group(root,-.13,0,.08), surface=1.667, R=1.663;
  const redwood=new T.MeshPhysicalMaterial({map:maple(true),roughness:.33,clearcoat:.66,clearcoatRoughness:.24});
  cyl(g,redwood,0,.895,0,R,1.35,'y',96);
  for(const y of [.185,1.602]){
    mesh(g,new T.CylinderGeometry(1.748,1.748,.154,96,1,y>1),p.steel,0,y,0);
    ring(g,p.chrome,0,y+.067,0,1.745,.033,'y',88);
    ring(g,p.nickel,0,y-.069,0,1.739,.032,'y',88);
    ring(g,p.ink,0,y>1?y-.09:y+.09,0,1.683,.027,'y',88);
  }
  for(const y of [.36,1.414])ring(g,p.brass,0,y,0,R,.017,'y',88);
  for(let i=0;i<10;i++){
    const a=TAU*(i+.5)/10, x=sin(a), z=cos(a);
    const lug=group(g,1.698*x,0,1.698*z);
    lug.rotation.y=a;
    box(lug,p.ink,0,.896,.014,.244,.648,.166,.065);
    box(lug,p.steel,0,.896,.081,.227,.629,.149,.061);
    box(lug,p.nickel,0,.896,.16,.115,.422,.025,.011);
    box(lug,p.chrome,0,.896,.169,.077,.381,.03,.015);
    cyl(lug,p.steel,0,.884,.077,.042,1.657,'y',16);
    for(const sign of [-1,1]){
      const y=.893+sign*.688;
      cyl(lug,p.steel,0,y,.077,.103,.142,'y',20);
      cyl(lug,p.nickel,0,y+sign*.09,.077,.079,.103,'y',6);
      cyl(lug,p.chrome,0,.889+sign*.342,.077,.065,.13,'y',14);
    }
    cyl(lug,p.rubber,0,.044,.077,.095,.087,'y',16);
    lug.updateMatrix();
    for (const part of [...lug.children]) {
      part.applyMatrix4(lug.matrix);
      g.add(part);
    }
    g.remove(lug);
  }
  badge(g,p,0,.877,1.675,.69);
  const skin=material(0xd6c8ab,0,.74);
  const head=moving(mesh(g,new T.CircleGeometry(1.747,88),skin,0,surface,0));
  head.rotation.x=-PI/2;
  ring(g,p.ink,0,surface+.004,0,1.697,.011,'y',88);
  ring(g,p.white,0,surface+.004,0,1.675,.014,'y',88);
  ring(g,p.chrome,0,surface+.006,0,1.716,.014,'y',88);
  // Drumstick lathed from the tip to the handle, with a lacquered grip.
  const stick=group(g,-.16,surface+.105,-.13);
  const wood=material(0xf2b36c,.021,.36);
  profile(stick,wood,0,0,0,[[0,0],[.071,.024],[.102,.076],[.106,.134],[.098,.191],[.057,.295],[.064,.536],[.096,1.45],[.099,2.15],[.064,2.22],[0,2.22]],'x',28);
  cyl(stick,p.teal,2.305,0,0,.111,1.034,'x');
  for (const xx of [1.764,1.862,2.578,2.71]) ring(stick,p.brass,xx,0,0,.111,.013,'x',24);
  orb(stick,p.teal,2.813,0,0,.09,.11,.11);
  const rand=rng(84376), n=44, colors=[0xff9921,0xe83436,0x00ad9e,0x3078ec,0xffd61e,0xff6185];
  const paper=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material(0xffffff,0,.67),n);
  paper.castShadow=true; paper.receiveShadow=true; paper.frustumCulled=false;
  const chips=Array.from({length:n},(_,i)=>{
    const a=i*2.39996, r=.26+1.275*Math.sqrt(i/n);
    paper.setColorAt(i,new T.Color(colors[i%colors.length]));
    return {x:r*cos(a),z:r*sin(a),phase:rand()*TAU,b:.56+rand()*.9,v:1.48+1.34*rand(),
      scale:.084+.074*rand(),spin:rand()*PI,rad:r};
  });
  g.add(paper);
  pack(root);
  const pose=new T.Object3D();
  return (t,{age,energy:e})=>{
    const attack=1-Math.exp(-Math.max(0,age)*11.2);
    const theta=.011+.506*attack+.11*attack*(1-attack);
    stick.rotation.set(0,.205,theta,'YXZ');
    stick.position.y=surface+.102+.21*attack;
    const def=-.093*e*cos(age*39);
    const hp=head.geometry.attributes.position;
    hp.setZ(0,def); hp.needsUpdate=true;
    head.geometry.computeVertexNormals();
    for(let i=0;i<n;i++) {
      const c=chips[i], u=(age*c.v)%1;
      const bounce=4*u*(1-u), dz=bounce*e;
      const h=c.b*dz;
      const lift=def*(1-c.rad/R);
      pose.position.set(c.x+.147*dz*sin(c.phase+age*3),surface+.012+lift+h,c.z+.121*dz*cos(c.phase+age*2));
      pose.rotation.set(dz*sin(c.phase+age*16)*5,c.spin+dz*age*7,dz*4*cos(c.phase-age*10));
      pose.scale.set(c.scale,.012,c.scale*.72);
      pose.updateMatrix();
      paper.setMatrixAt(i,pose.matrix);
    }
    paper.instanceMatrix.needsUpdate=true;
  };
}

function tuningFork(g,p) {
  const stem=material(0xc4d8e9,.73,.24);
  cyl(g,stem,0,.338,0,.109,.676);
  cyl(g,p.brass,0,.093,0,.122,.132);
  cyl(g,p.blue,0,.336,0,.134,.328);
  ring(g,p.brass,0,.513,0,.111,.018,'y',30);
  // Rounded U-shaped bridge, square steel tines. The tine pivots sit inside the bridge.
  const shape=new T.Shape();
  shape.moveTo(-.572,1.103);
  shape.absarc(0,1.103,.572,PI,TAU,false);
  shape.lineTo(.358,1.103);
  shape.absarc(0,1.103,.358,TAU,PI,true);
  shape.closePath();
  mesh(g,new T.ExtrudeGeometry(shape,{depth:.22,bevelThickness:.021,bevelSize:.018,bevelSegments:4,curveSegments:24}),stem,0,0,-.11);
  const tines=[-1,1].map(i=>{
    const tine=group(g,i*.465,1.07,0);
    box(tine,stem,0,.693,0,.249,1.446,.266,.027);
    return tine;
  });
  return d=>{
    tines[0].rotation.z=d;
    tines[1].rotation.z=-d;
  };
}
function stand(g,p,x,h,z) {
  cyl(g,p.teal,x,.171,z,.587,.211);
  cyl(g,p.blue,x,.079,z,.6,.127);
  ring(g,p.mint,x,.26,z,.553,.035);
  cyl(g,p.steel,x,.348,z,.197,.176);
  cyl(g,p.brass,x,.439,z,.21,.068);
  cyl(g,p.steel,x,h/2+.197,z,.076,h-.394);
  orb(g,p.chrome,x,h,z,.079);
  for(const i of [-1,1])screw(g,p,x+i*.392,.274,z,.054,'y');
}
function forkBall(root,p) {
  const g=group(root);
  const X=-.842, Y=.318;
  const tune=tuningFork(group(g,X,Y,0),p);
  // Isolated mounting block with felt-lined bore.
  box(g,p.blue,X,.14,0,1.596,.252,1.227,.113);
  box(g,p.teal,X,.279,0,1.555,.135,1.197,.055);
  cyl(g,p.rubber,X,.382,0,.271,.101);
  cyl(g,p.brass,X,.448,0,.236,.079);
  for (const i of [-1,1]) for(const j of [-1,1]) screw(g,p,X+i*.622,.346,j*.443,.051,'y');
  const sx=1.522, sy=3.448, z=0;
  stand(g,p,sx,sy+.206,z);
  cyl(g,p.teal,sx,sy,z,.175,.244);
  cyl(g,p.brass,sx,sy,.185,.098,.154,'z');
  screw(g,p,sx,sy,.274,.072);
  const pivotX=X+.59+.282;
  cyl(g,p.steel,(pivotX+sx)/2,sy,z,.051,sx-pivotX+.417,'x');
  for(const x of [pivotX-.21,sx+.214]) orb(g,p.blue,x,sy,z,.076);
  cyl(g,p.orange,pivotX,sy,z,.108,.142,'x');
  const swing=group(g,pivotX,sy,z), length=1.13;
  cyl(swing,p.blue,0,-.462,0,.012,.92,'y',10);
  cyl(swing,p.white,0,-length+.269,0,.066,.063);
  orb(swing,material(0xff8215,0,.39),0,-length,0,.281);
  ring(swing,p.orange,0,-length,0,.28,.003,'y',48);
  pack(g);
  return (age,e)=>{
    tune(.066*e*cos(age*28));
    // The ball is kicked out, then falls along its tether. It never crosses into the fork.
    swing.rotation.z=1.025*e*Math.abs(sin(6.08*age+.087));
  };
}

function forkWater(root,p) {
  const g=group(root), X=-.414, sx=1.64, sy=3.14;
  stand(g,p,sx,3.47,0);
  const spindle=group(g,0,sy,0);
  cyl(spindle,p.teal,sx,0,0,.172,.24);
  cyl(spindle,p.brass,sx,0,.168,.094,.153,'z');
  screw(spindle,p,sx,0,.255,.064);
  cyl(spindle,p.chrome,(X+sx)/2,0,0,.057,sx-X+.424,'x');
  for(const x of [X-.204,sx+.211]) orb(spindle,p.blue,x,0,0,.083);
  cyl(spindle,p.orange,X,0,0,.168,.14,'x');
  const fork=group(spindle,X,.3,0);
  fork.rotation.z=PI;
  const tune=tuningFork(fork,p);
  const jar=group(g,X);
  const liquid=material(0x20c6e6,.06,.16,{opacity:.55,transparent:true,depthWrite:false});
  const glitter=material(0xc2fcff,.19,.19,{opacity:.87,transparent:true,depthWrite:false});
  const surface=1.247;
  cyl(jar,p.blue,0,.087,0,1.43,.169,'y',72);
  cyl(jar,p.mint,0,.192,0,1.452,.076,'y',72);
  ring(jar,p.teal,0,.233,0,1.381,.039,'y',64);
  glassWall(jar,0,0,0,[[.001,.22],[1.219,.22],[1.303,.239],[1.341,.298],[1.341,1.545],[1.352,1.586],[1.374,1.618],[1.357,1.643],[1.311,1.647],[1.284,1.611]]);
  ring(jar,glitter,0,1.638,0,1.335,.028,'y',80).renderOrder=7;
  ring(jar,glitter,0,.301,0,1.332,.021,'y',80);
  const water=cyl(jar,liquid,0,(surface+.301)/2,0,1.297,surface-.301,'y',88);
  water.renderOrder=1;
  ring(jar,glitter,0,surface,0,1.289,.018,'y',72).renderOrder=2;
  const tick=material(0xecfdff,0,.47,{transparent:true,opacity:.965,depthWrite:false});
  for(let i=0;i<=10;i++) {
    const a=-.577, span=i%5===0?.232:.112;
    const mark=mesh(jar,new T.TorusGeometry(1.348,.011,5,8,span),tick,0,.39+i*.103,0);
    mark.rotation.set(PI/2,0,PI/2-a-span,'XYZ');
    mark.renderOrder=8;
  }
  const shine=material(0x51def3,.15,.134,{opacity:.89,transparent:true,depthWrite:false});
  const rand=rng(1182);
  const waves=[];
  for(let j=0;j<2;j++) for(let i=0;i<3;i++) {
    const ob=ring(jar,glitter,(j?1:-1)*.465,surface+.016,0,1,.026,'y',50);
    ob.renderOrder=3;
    waves.push({ob,f:i/3});
  }
  const droplets=new T.InstancedMesh(new T.SphereGeometry(1,10,8),shine,50);
  droplets.frustumCulled=false; droplets.renderOrder=4;
  const points=Array.from({length:droplets.count},(_,i)=>({
    x:i%2?.465:-.465, a:rand()*TAU, reach:rand()*.618+.14,
    phase:rand()*.437,v:1.024+rand()*.897, size:.029+rand()*.042,
    peak:.502+rand()*1.019
  }));
  jar.add(droplets);
  pack(g);
  const pose=new T.Object3D();
  return (age,e)=>{
    tune(.055*e*cos(age*27));
    spindle.position.y=sy-.065*e*Math.exp(-age*3.9);
    waves.forEach(({ob,f})=>{
      const u=(f+age*1.75)%1;
      ob.visible=e>.045;
      ob.scale.set(.052+.714*u,.052+.714*u,(1-u)*e);
    });
    droplets.visible=e>.011;
    if(!droplets.visible)return;
    for(let i=0;i<points.length;i++) {
      const pt=points[i], t=age*pt.v+pt.phase, u=t%1;
      const r=(.108+u*pt.reach)*e, h=pt.peak*4*u*(1-u)*e;
      const size=pt.size*Math.sqrt(e)*sin(PI*u);
      pose.position.set(pt.x+r*cos(pt.a),surface+h,r*sin(pt.a));
      pose.rotation.set(.34*(.5-u)*sin(pt.a),0,.34*(u-.5)*cos(pt.a));
      pose.scale.set(size,size*(1+Math.abs(.5-u)*2.23),size);
      pose.updateMatrix();
      droplets.setMatrixAt(i,pose.matrix);
    }
    droplets.instanceMatrix.needsUpdate=true;
  };
}
function forkScene(root,p) {
  const modes=[];
  return (t,{mode,age,energy})=>{
    if(!modes[mode]){
      const g=group(root), move=(mode===0?forkBall:forkWater)(g,p);
      modes[mode]={g,move};
    }
    modes.forEach((m,i)=>m.g.visible=mode===i);
    modes[mode].move(age,energy);
  };
}

function pressureFace() {
  return canvas(512,512,(c,w,h)=>{
    c.translate(w/2,h/2);
    c.fillStyle='#fffbee'; c.fillRect(-256,-256,512,512);
    c.textAlign='center'; c.textBaseline='middle';
    const grad=c.createLinearGradient(-213,0,213,0);
    grad.addColorStop(0,'#eb4f37'); grad.addColorStop(.43,'#f5af1b'); grad.addColorStop(1,'#04a393');
    c.strokeStyle=grad; c.lineWidth=16;
    c.beginPath(); c.arc(0,0,216,PI*.75,PI*2.25); c.stroke();
    c.strokeStyle='#153346'; c.fillStyle='#153346';
    for(let i=0;i<=40;i++) {
      const a=PI*(.75+1.5*i/40), inner=(i%10===0?155:i%5===0?169:181);
      c.lineWidth=(i%5===0?7:3); c.beginPath();
      c.moveTo(cos(a)*inner,sin(a)*inner); c.lineTo(cos(a)*201,sin(a)*201);c.stroke();
      if(i%10===0) {c.font='bold 41px Arial'; c.fillText(i*2.5,cos(a)*126,sin(a)*126);}
    }
    c.font='bold 43px Arial'; c.fillText('%',0,91);
    c.font='bold 44px "Microsoft YaHei", sans-serif'; c.fillText('空气',0,159);
  });
}
function bellScene(root,p) {
  const g=group(root), x=-.753;
  const jar=group(g,x,0,0);
  cyl(jar,p.blue,0,.135,0,1.518,.23,'y',84);
  cyl(jar,p.teal,0,.295,0,1.553,.184,'y',84);
  ring(jar,p.mint,0,.369,0,1.506,.049,'y',80);
  cyl(jar,p.steel,0,.405,0,1.453,.072,'y',84);
  cyl(jar,p.rubber,0,.473,0,1.394,.084,'y',84);
  ring(jar,p.brass,0,.138,0,1.521,.023,'y',80);
  const X=-.083, Y=1.996, Z=.078;
  const bracket=group(jar,X,0,Z);
  box(bracket,p.blue,0,.593,-.054,1.454,.184,.973,.075);
  box(bracket,p.teal,0,.709,-.054,1.302,.123,.881,.054);
  box(bracket,p.blue,0,1.406,-.282,.552,1.405,.256,.084);
  for(const i of [-1,1]) screw(bracket,p,i*.52,.775,.197,.048,'y');
  // Energized solenoid below a spun steel gong. The clapper pivots beside it.
  const copper=material(0xe27032,.76,.275);
  cyl(bracket,p.ink,-.126,.987,.112,.183,.766,'x');
  for(let i=0;i<14;i++) ring(bracket,copper,-.444+i*.045,.987,.112,.169,.026,'x',25);
  for(const i of [-1,1]) cyl(bracket,p.brass,-.153+.348*i,.987,.112,.201,.071,'x');
  cyl(bracket,p.steel,.304,.987,.112,.073,.261,'x');
  const gong=group(bracket,0,Y,0);
  const enamel=new T.MeshPhysicalMaterial({color:0xe7241b,metalness:.18,roughness:.24,clearcoat:.78,clearcoatRoughness:.14});
  cyl(gong,p.nickel,0,0,-.134,.712,.114,'z',72);
  profile(gong,enamel,0,0,0,[[0,-.14],[.747,-.14],[.784,-.119],[.793,-.069],[.786,.041],[.768,.121],[.721,.198],[.648,.263],[.571,.30],[.448,.336],[.301,.362],[.227,.356],[.188,.346],[0,.346]],'z',84);
  ring(gong,p.red,0,0,.336,.406,.013,'z',68);
  ring(gong,p.red,0,0,.308,.518,.01,'z',68);
  cyl(gong,p.blue,0,0,.349,.174,.061,'z',40);
  cyl(gong,p.brass,0,0,.394,.125,.072,'z',6);
  cyl(gong,p.chrome,0,0,.428,.061,.032,'z',24);
  box(gong,p.ink,0,0,.448,.091,.014,.004,0).rotation.z=.71;
  const tap=group(bracket,.482,.899,.076);
  box(bracket,p.ink,.48,.839,.067,.19,.236,.167,.03);
  cyl(tap,p.brass,0,0,.048,.093,.191,'z');
  cyl(tap,p.steel,0,.403,0,.038,.806);
  orb(tap,p.blue,0,.772,0,.135);
  glassWall(jar,0,0,0,[
    [1.382,.514],[1.414,.537],[1.416,.576],[1.398,.599],[1.335,.619],
    [1.303,.657],[1.303,2.357],[1.286,2.534],[1.241,2.662],[1.164,2.786],
    [1.064,2.889],[.931,2.972],[.763,3.031],[.555,3.062],[.322,3.078],[.001,3.083]
  ]);
  const clear=material(0xd2faff,.19,.097,{transparent:true,opacity:.659,depthWrite:false});
  ring(jar,clear,0,.563,0,1.394,.04,'y',84).renderOrder=7;
  cyl(jar,p.nickel,0,3.083,0,.27,.046);
  cyl(jar,p.brass,0,3.124,0,.209,.059);
  cyl(jar,p.steel,0,3.204,0,.098,.155);
  cyl(jar,p.teal,0,3.323,0,.244,.119);
  ring(jar,p.mint,0,3.369,0,.214,.029);
  cyl(jar,p.brass,0,3.386,0,.087,.025);
  // Separate pump and annotated gauge.
  const pump=group(g,1.658,0,-.035);
  for(let i of [-1,1]) for(let j of [-1,1]) cyl(pump,p.rubber,.493*i,.078,.389*j,.106,.152);
  box(pump,p.blue,0,.207,0,1.449,.208,1.237,.087);
  box(pump,p.teal,0,.672,0,1.412,.947,1.164,.143);
  box(pump,p.mint,0,1.11,0,1.391,.119,1.137,.054);
  box(pump,p.blue,0,.716,.574,1.182,.523,.073,.036);
  for(let i=0;i<5;i++) box(pump,p.ink,.01+i*.095,.714,.623,.053,.312,.027,.013);
  box(pump,p.ink,-.323,.721,.62,.318,.337,.107,.047);
  const indicator=material(0xffad18,.029,.25);
  box(pump,indicator,-.322,.722,.696,.213,.248,.101,.038);
  cyl(pump,p.steel,0,1.247,0,.181,.209);
  cyl(pump,p.brass,0,1.341,0,.217,.148,'y',6);
  const dial=group(pump,0,1.926,.048);
  dial.rotation.x=-.139;
  cyl(dial,p.blue,0,0,0,.672,.299,'z',72);
  cyl(dial,p.steel,0,0,.169,.665,.123,'z',72);
  ring(dial,p.chrome,0,0,.228,.63,.041,'z',72);
  ring(dial,p.ink,0,0,.243,.592,.027,'z',72);
  mesh(dial,new T.CircleGeometry(.588,72),material(0xffffff,0,.58,{map:pressureFace()}),0,0,.247);
  const needle=group(dial,0,0,.274);
  box(needle,p.red,0,.163,0,.036,.595,.023,.01);
  cyl(needle,p.ink,0,0,.011,.069,.042,'z');
  cyl(needle,p.chrome,0,0,.043,.043,.027,'z');
  const vx=.145,vz=1.221;
  cyl(g,p.brass,vx,.256,vz,.129,.266,'z',6);
  cyl(g,p.nickel,vx,.256,vz+.11,.091,.104,'z');
  cyl(pump,p.brass,-.277,.335,.642,.115,.184,'z',6);
  cyl(pump,p.steel,-.277,.335,.766,.094,.135,'z');
  hose(g,p.rubber,[[vx,.256,vz+.135],[.207,.213,1.596],[.728,.149,1.664],[1.28,.21,1.376],[1.381,.335,.781]],.071);
  pack(root);
  return (t,{power,energy})=>{
    const air=clamp(power),on=energy>.1;
    needle.rotation.z=PI*.75-PI*1.5*air;
    const pulse=on?.5+.5*cos(36*t):0;
    tap.rotation.z=-.725+.33*pulse;
    gong.rotation.z=on?.017*sin(36*t):0;
    gong.position.y=Y+(on?.017*cos(36*t):0);
    indicator.emissive.setHex(on?0xff6510:0x000000);
    indicator.color.setHex(on?0xffad18:0x939897);
  };
}

export function makeVibration(id) {
  const root=group(), p=palette();
  root.name='experiment-'+id;
  const build={pluck:pluckScene,drum:drumScene,fork:forkScene,bell:bellScene}[id];
  const step=build(root,p);
  function update(t,s={}) {
    step(t,{age:Math.max(0,s.age??100),energy:id==='pluck'?(s.bend??(clamp(s.energy??0)*(s.sign||1))):clamp(s.energy??0),power:clamp(s.power??1),mode:s.mode??0});
  }
  update(0);
  return {root,update};
}
