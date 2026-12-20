// The listeners: soft vinyl shapes, sculpted directly in the local frame of each joint.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, TAU = 2 * PI, { sin, cos, exp, sqrt, abs, max, min } = Math;
const side = [-1, 1];
const vec = (x,y,z) => new T.Vector3(x,y,z);
const tint = hex => new T.Color(hex);
const mix = (a,b,t) => a+(b-a)*t;
const ramp = (a,b,v) => T.MathUtils.smoothstep(v,a,b);
const bell = (d,r) => exp(-d*d/(r*r));
const snow = 0xfff7dd, teal = 0x029599, darkTeal = 0x105867, mint = 0x49dace;
const mango = 0xffac16, glow = 0xffce3d, skin = 0xffbd95, cocoa = 0x4e231d;

function joint(parent,name,x=0,y=0,z=0) {
  const g=new T.Group();
  g.name=name; g.position.set(x,y,z);
  parent.add(g); return g;
}

// u wraps along the circumference, v runs from bottom to top.
function surface(n,m,sample,wrap=true){
  const p=[], c=[], ix=[], stride=wrap?n:n+1;
  for(let j=0;j<=m;j++) for(let i=0;i<stride;i++){
    const [x,y,z,paint]=sample(i/n,j/m);
    p.push(x,y,z);
    if(paint) c.push(paint.r,paint.g,paint.b);
    if(i<n && j<m){
      const a=j*stride+i, b=j*stride+(i+1)%stride;
      ix.push(a,b,a+stride,b,b+stride,a+stride);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(c.length)geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}

function sculpt(){
  const mats={};
  const sphereCache={};
  function shape(g,geo,color,x=0,y=0,z=0,rough=.52){
    const mat=mats[rough] ||= new T.MeshStandardMaterial({
      vertexColors:true,roughness:rough, metalness:0
    });
    if(!geo.attributes.color){
      const a=new Float32Array(geo.attributes.position.count*3), col=tint(color);
      for(let i=0;i<a.length;i+=3)col.toArray(a,i);
      geo.setAttribute('color',new T.BufferAttribute(a,3));
    }
    geo.deleteAttribute('uv');
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z); g.add(mesh); return mesh;
  }
  function oval(g,x,y,z,w,h,d,color,rough=.52,n=20){
    n=max(9,(n*.84+.5)|0);
    const geo=sphereCache[n] ||= new T.SphereGeometry(1,n,n*.65|0);
    const mesh=shape(g,geo.clone(),color,x,y,z,rough);
    mesh.scale.set(w,h,d);
    return mesh;
  }

  // Each cross-section has its own width and thickness, e.g. a tapered fringe or rounded sleeve.
  function stroke(g,pts,color,rough=.52,N=16,M=10,reference=[0,0,1]){
    const path=new T.CatmullRomCurve3(pts.map(p=>vec(...p)),false,'catmullrom',.5);
    const profile=new T.CatmullRomCurve3(pts.map(p=>vec(p[3],p[4]||p[3],0)),false,'catmullrom',.5);
    const ref=vec(...reference);
    let t,center,size,normal,bin;
    return shape(g,surface(M,N,(u,v)=>{
      if(!u){
        center=path.getPoint(v);
        t=path.getTangent(v);
        size=profile.getPoint(v);
        normal=t.clone().cross(ref).normalize();
        bin=normal.clone().cross(t).normalize();
      }
      const p=center.clone().addScaledVector(normal,sin(u*TAU)*max(size.x,.00001))
                 .addScaledVector(bin,cos(u*TAU)*max(size.y,.00001));
      return [p.x,p.y,p.z,typeof color==='function'?color(v,u):null];
    }),color,0,0,0,rough);
  }
  function ring(g,x,y,z,r,tube,color,rx=0,ry=0){
    const obj=shape(g,new T.TorusGeometry(r,tube,10,32),color,x,y,z,.35);
    obj.rotation.set(rx,ry,0); return obj;
  }
  function pack(g){
    // Keep independent eyes, head, paws and tail. Batch body details by surface finish.
    const bins=new Map();
    for(const obj of g.children.slice()){
      if(!obj.isMesh){pack(obj);continue}
      obj.updateMatrix();
      obj.geometry.applyMatrix4(obj.matrix);
      if(!bins.has(obj.material)) bins.set(obj.material,[]);
      bins.get(obj.material).push(obj.geometry); g.remove(obj);
    }
    for(const [mat,geos] of bins){
      const mesh=new T.Mesh(mergeGeometries(geos),mat);
      mesh.name=g.name+'-vinyl';
      mesh.castShadow=true; mesh.receiveShadow=true;
      g.add(mesh);
      for(const geo of geos)geo.dispose();
    }
  }
  return {shape,oval,stroke,ring,pack};
}

// Bake soft contact shading into vertex colours at the rest pose. The simple round
// occluders stay near their contact points through the small gestures and cost no draw calls.
function contacts(stage,cat){
  const solids=cat?
    [[0,1.235,0,.546],[0,.455,0,.357],[0,.57,.36,.095],[0,1.084,.46,.11]]:
    [[0,1.522,.006,.554],[0,.756,.001,.274],[0,.572,.008,.286],[-.113,1.848,.433,.134],[.158,1.856,.367,.127]];
  for(const k of side) {
    if(cat)solids.push([k*.654,1.14,-.018,.216],[k*.256,1.206,.47,.10],[k*.17,.294,.269,.137],
      [k*.179,.13,.32,.146],[k*.326,.192,0,.185],[k*.405,1.61,.048,.154]);
    else solids.push([k*.55,1.078,-.2,.182],[k*.605,1.52,0,.219],[k*.387,1.79,.33,.131],
      [k*.215,1.47,.452,.093],[k*.299,.81,.033,.112],[k*.16,.358,0,.136],[k*.16,.124,.066,.147]);
  }
  stage.updateMatrixWorld();
  const p=vec(), n=vec(), normal=new T.Matrix3();
  stage.traverse(obj=>{
    if(!obj.isMesh || obj.parent.name==='Blink'||obj.parent.name==='Laugh')return;
    const a=obj.geometry.attributes;
    normal.getNormalMatrix(obj.matrixWorld);
    for(let i=0;i<a.position.count;i++){
      p.fromBufferAttribute(a.position,i).applyMatrix4(obj.matrixWorld);
      n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      let shade=0;
      for(let j=0;j<solids.length;j++){
        const q=solids[j],r=q[3], dx=q[0]-p.x, dy=q[1]-p.y, dz=q[2]-p.z;
        const d2=dx*dx+dy*dy+dz*dz;
        if(d2>3.61*r*r)continue;
        const d=sqrt(d2)+.0001;
        const view=(n.x*dx+n.y*dy+n.z*dz)/d;
        if(view<-.36)continue;
        const near=1-ramp(.8,1.9,d/r);
        shade+=near*near*.42*min(1,(view+.36)*1.17);
      }
      const occlusion=min(.57,shade+.1*max(0,-n.y));
      a.color.setXYZ(i,a.color.getX(i)*(1-occlusion*.91),a.color.getY(i)*(1-occlusion),a.color.getZ(i)*(1-occlusion*.99));
    }
  });
}

function headphones(s,head,cat){
  const {stroke,oval,ring}=s;
  const base=cat?teal:0xf27408, top=cat?mint:glow;
  const w=cat?.667:.607, up=cat?.585:.656;
  const z0=cat?-.048:-.026;
  const y0=cat?-.09:-.008;
  function arch(radius,h,thickness,paint,rough){
    const pts=[];
    for(let j=0;j<=20;j++){
      const theta=PI*j/20;
      pts.push([radius*cos(theta),y0+(h-y0)*sin(theta),z0,thickness,.076]);
    }
    stroke(head,pts,paint,rough,42,12);
  }
  arch(w-.011,up-.048,.039,darkTeal,.52);
  arch(w,up,.032,base,.35);
  arch(w+.01,up+.008,.028,top,.35);
  for(const k of side){
    const cup=joint(head,'Headphones',k*w,y0,z0+.022);
    cup.rotation.y=-k*.24;
    cup.rotation.x=-.1;
    cup.rotation.z=-k*.12;
    oval(cup,-k*.044,0,0,.105,.226,.224,darkTeal);
    oval(cup,k*.032,0,0,.104,.208,.206,base,.35,24);
    oval(cup,k*.065,0,0,.092,.199,.195,top,.35,24);
    ring(cup,k*.128,0,0,.132,.013,snow,0,PI/2);
    oval(cup,k*.123,0,0,.048,.125,.125,base,.35);
    for(let i=-2;i<=2;i++)oval(cup,k*(.169-i*i*.0026),0,.033*i,.008,[.033,.06,.083,.05,.032][2+i],.012,snow,.52,10);
    oval(cup,k*.025,.183,0,.068,.088,.094,base,.35);
  }
}

function eyes(s,head,cat){
  const {oval,stroke}=s;
  const groups=[];
  for(const k of side){
    const eye=joint(head,'Blink',k*(cat?.257:.216),cat?-.029:-.05, cat?.47:.45);
    eye.rotation.y=k*.365;
    eye.rotation.x=.04;
    groups.push(eye);
    const size=cat?1.10:1;
    eye.scale.setScalar(size);
    oval(eye,0,0,0,.092,.123,.036,0x442023,.35,24);
    oval(eye,0,-.006,.009,.087,.112,.037,0x753319,.35,24);
    oval(eye,0,-.073,.025,.059,.03,.014,0xae5921,.35,18);
    oval(eye,0,.009,.017,.080,.098,.038,0x241620,.23,24);
    oval(eye,-.027,.055,.052,.025,.026,.007,0xfffdf6,.23,14);
    oval(eye,.038,-.025,.049,.012,.012,.006,0xffebbd,.23,10);
    if(!cat)stroke(eye,[[k*.047,.068,.014,.014],[k*.092,.079,0,.013],[k*.114,.1,-.01,.001]],0x412126,.52,8,7);
  }
  return (t,energy)=>{
    const cycle=(t+(cat?1.5:0))%5.8;
    const blink=max(.05,1-bell(cycle-.42,.077)-bell(cycle-3.56,.067)-bell(cycle-3.78,.07));
    for(const eye of groups)eye.scale.y=eye.scale.x*blink*(1-.07*energy);
  }
}
function smile(s,head,cat){
  const {shape,oval}=s;
  const mouth=joint(head,'Laugh',0,cat?-.17:-.184,cat?.542:.464);
  mouth.rotation.x=cat?.35:.42;
  const w=cat?.081:.109;
  shape(mouth,surface(20,8,(u,v)=>{
    const a=u*2-1;
    return [a*w,mix(-.089*(1-a*a)**.75,-.019*(1-a*a),v),.011*(1-a*a)];
  },false),0x772631);
  shape(mouth,surface(18,5,(u,v)=>{
    const a=(u*2-1)*.81;
    const y0=-.088*(1-a*a)**.75;
    return [a*w,mix(y0,y0+.038*(1-(a/.81)**2),v),.013*(1-a*a)];
  },false),0xff8281);
  if(!cat)oval(head,0,-.129,.48,.028,.022,.026,0xfba27b,.52,14);
  else oval(head,0,-.162,.466,.119,.103,.060,0xffefcf,.52,22);
  return mouth;
}

function face(s,head,isCat){
  const {shape,oval}=s;
  const base=tint(isCat?0xf9922b:skin);
  const warm=tint(isCat?0xffb642:0xffd4ae), blush=tint(isCat?0xff8364:0xff7c78);
  const cream=tint(0xffefce), stripes=tint(0xcd481d);
  const W=isCat?.639:.557, H=isCat?.541:.537, D=isCat?.516:.499;
  shape(head,surface(isCat?148:72,isCat?68:44,(u,v)=>{
    const theta=(u-.5)*TAU, a=(v-.5)*PI;
    const x=sin(theta)*cos(a)*W*(1-.055*sin(a));
    const y=sin(a)*H,z=cos(theta)*cos(a)*D;
    const X=abs(x), C=base.clone().lerp(warm,ramp(-.36,.32,y)*.6);
    if(isCat){
      const muzzle=.067+.62*(1-ramp(-.63,.17,y));
      const stripe0=bell(X,.044)*ramp(.18,.265,y);
      const stripe1=bell(X-(.111+y*.14),.048)*ramp(.216,.29,y);
      C.lerp(stripes,min(1,(stripe0+stripe1)*1.34));
      for(let j=0;j<2;j++)C.lerp(stripes,ramp(.38,.54,X)*ramp(0,.052,.069-abs(y-.007+(X-.51)*-.38+j*.118)));
      C.lerp(cream,ramp(-.051,.054,muzzle-X)*ramp(-.1,.1,z)*ramp(.011,.14,.155-y));
      C.lerp(blush,bell(X-.389,.095)*bell(y+.149,.067)*ramp(0,.15,z));
    } else{
      C.lerp(blush,bell(X-.322,.099)*bell(y+.168,.063)*ramp(.08,.21,z));
      C.lerp(tint(0xed9269),.5*ramp(.1,.53,y));
    }
    return [x,y,z,C];
  }),null);
  if(!isCat)for(const k of side){
    oval(head,k*.307,-.168,.399,.012,.011,.009,0xffd9bb,.52,10);
    oval(head,k*.35,-.15,.369,.008,.008,.008,0xffd9bb,.52,10);
  }
}

function fringe(s,head){
  const {shape,oval,stroke}=s;
  const shade=0x3b1d24, brown=0x562925, chestnut=0x6d3426;
  // Swept hairline with a rounded bob at the nape of the neck.
  shape(head,surface(64,24,(u,v)=>{
    const a=(u-.5)*TAU;
    const lim=2.59-1.4*ramp(.12,.68,cos(a));
    const b=(1-v**.77)*lim;
    const paint=tint(shade).lerp(tint(brown),ramp(-.1,.58,cos(b)));
    return [.607*sin(a)*sin(b),.594*cos(b),.576*cos(a)*sin(b)-.044,paint];
  }),null,0,0,0,.35);
  oval(head,0,-.033,-.109,.553,.528,.481,shade,.35,32);
  for(const k of side){
    oval(head,k*.43,-.225,-.222,.179,.192,.238,shade,.35,22);
    oval(head,k*.486,-.268,-.197,.164,.082,.207,teal,.35);
    oval(head,k*.537,-.453,-.219,.193,.191,.18,brown,.35,24).rotation.z=k*.28;
    oval(head,k*.47,-.442,-.23,.155,.187,.183,chestnut,.35,22).rotation.z=k*.1;
    stroke(head,[[k*.402,.36,.23,.045],[k*.47,.228,.244,.102],[k*.489,.095,.247,.075],[k*.492,-.023,.225,.043],[k*.461,-.129,.23,.001]],brown,.35,20,14);
    stroke(head,[[k*.147,.126,.461,.001],[k*.21,.155,.449,.016],[k*.288,.134,.408,.001]],cocoa,.52,14,8);
  }
  // Hand-combed locks, broader at their roots, tapered to a curved point.
  stroke(head,[[.158,.522,.11,.006],[.25,.459,.215,.122],[.33,.363,.325,.125],[.403,.246,.331,.08],[.459,.183,.281,.001]],brown,.35,24,16);
  stroke(head,[[.15,.53,.094,.008],[.15,.47,.28,.128],[.217,.347,.404,.105],[.286,.238,.43,.066],[.35,.189,.398,.001]],chestnut,.35,24,16);
  stroke(head,[[.153,.514,.117,.018],[.047,.52,.242,.11],[-.147,.425,.348,.157,.133],[-.333,.29,.334,.139,.096],[-.425,.176,.317,.082],[-.438,.108,.293,.001]],brown,.35,24,16);
  stroke(head,[[.143,.544,.182,.004],[.069,.438,.366,.116,.094],[-.054,.33,.45,.124,.1],[-.182,.276,.465,.089,.063],[-.313,.213,.426,.003]],chestnut,.35,24,16);
  stroke(head,[[.117,.471,.275,.003],[.097,.37,.428,.069],[.051,.269,.484,.07],[-.035,.212,.486,.037],[-.09,.196,.458,.001]],brown,.35,20,14);

  const pin=joint(head,'Star pin',-.339,.344,.451);
  pin.rotation.set(-.52,-.54,.35);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    oval(pin,sin(a)*.049,cos(a)*.049,0,.031,.066,.024,glow,.35,12).rotation.z=-a;
  }
  oval(pin,0,0,.011,.05,.05,.024,mango,.35,16);
}
function hoodie(s,body){
  const {oval,stroke,ring}=s;
  oval(body,0,.086,-.008,.303,.304,.222,mango,.52,26);
  oval(body,0,.26,-.095,.347,.16,.248,0xff9c0a,.52,26);
  oval(body,0,.345,0,.133,.114,.13,skin);
  oval(body,0,-.12,.01,.32,.219,.25,teal,.52,26);
  oval(body,0,-.01,.036,.253,.188,.218,teal,.52,26);
  for(const k of side){
    stroke(body,[[k*.214,.31,-.142,.036],[k*.222,.305,.018,.044],[k*.2,.212,.143,.045,.025],[k*.173,.094,.208,.043,.019],[k*.136,-.072,.224,.022,.013]],teal,.52,16,12);
    oval(body,k*.17,.079,.221,.034,.034,.02,glow,.35,14);
    oval(body,k*.17,.079,.235,.018,.018,.009,mango,.35,12);
    stroke(body,[[k*.205,.319,.054,.05],[k*.157,.264,.15,.056],[k*.081,.227,.19,.047],[0,.227,.191,.041]],glow,.52,16,12);
  }
  oval(body,0,-.067,.243,.124,.1,.032,darkTeal,.52,20);
  for(let i=-2;i<=2;i++)oval(body,.032*i,-.069,.274-.002*i*i,.011,[.016,.035,.052,.031,.022][i+2],.009,snow,.52,10);
}
function leg(s,g,k){
  const {oval,stroke}=s;
  const leg=joint(g,'Sneakers',k*.16,0,0);
  leg.rotation.y=k*.18;
  oval(leg,0,.369,0,.14,.196,.162,teal,.52,20);
  oval(leg,0,.275,0,.135,.057,.158,darkTeal,.52,20);
  oval(leg,0,.214,0,.097,.1,.097,snow);
  oval(leg,0,.136,.036,.128,.123,.159,mango,.35);
  oval(leg,0,.081,.065,.145,.079,.208,snow,.52,22);
  oval(leg,0,.105,.167,.139,.08,.103,0xfff6e4,.52,20);
  for(let i=0;i<2;i++)stroke(leg,[[-.059,.179+.026*i,.167-.032*i,.011],[0,.189+.026*i,.183-.031*i,.012],[.059,.179+.026*i,.167-.032*i,.011]],snow,.52,8,8);
}
function arm(s,parent,k,raised){
  const {oval,stroke}=s;
  const hinge=joint(parent,'Sleeve',k*.245,.162,-.011);
  const pts=raised?
    [[-.063,.018,0,.024],[.031,.001,.003,.107],[.175,-.036,.067,.11],[.287,.015,.15,.103],[.355,.12,.263,.104]]:
    [[.071,.01,0,.028],[-.018,.014,.008,.115],[-.111,-.081,.09,.115],[-.123,-.196,.176,.108],[-.059,-.257,.214,.082]];
  stroke(hinge,pts,mango,.52,20,16);
  const hand=joint(hinge,'Palm',...pts[4].slice(0,3));
  hand.rotation.set(raised?.354:.44,raised?.22:0,raised?-.493:-2.5);
  oval(hand,0,0,0,.115,.052,.105,glow);
  oval(hand,0,.103,0,.097,.092,.069,skin);
  oval(hand,-.082,.103,.021,.038,.065,.046,skin).rotation.z=.6;
  if(raised)for(let i=-1;i<=1;i++)oval(hand,i*.052,.172-.014*i*i,.002,.039,.078-.013*i*i,.044,skin,.52,14).rotation.z=-i*.27;
  return {hinge,hand};
}
function girlModel(s,stage){
  const trunk=joint(stage,'Musician');
  const body=joint(trunk,'Dungarees',0,.685,0);
  hoodie(s,body);
  for(const k of side)leg(s,stage,k);
  const wave=arm(s,body,1,true), armLeft=arm(s,body,-1,false);
  const head=joint(trunk,'Girl',0,1.522,0);
  face(s,head,false);
  fringe(s,head);
  headphones(s,head,false);
  const blink=eyes(s,head,false), mouth=smile(s,head,false);
  return (t,e)=>{
    const beat=sin(t*7.6);
    const bob=sin(2.8*t)+beat*3*e;
    const sway=sin(t*2.45);
    blink(t,e);
    trunk.position.y=.013*bob;
    body.rotation.z=.04*sway;
    head.rotation.set(.029*beat*e-.078+.021*cos(t*1.95),.088*sway,.093+.056*sin(t*1.88)+.05*beat*e);
    head.position.x=-.025*sway;
    wave.hinge.rotation.z=.104+.148*sin(t*4.83)+e*(.193+.079*beat);
    wave.hinge.rotation.x=.063*cos(t*4.83);
    wave.hand.rotation.z=-.39+.27*sin(t*5.1)+.24*e*beat;
    armLeft.hinge.rotation.z=-.08-.1*sway-.31*e;
    mouth.scale.y=1+.27*e;
  };
}

function pointedEar(s,h,k){
  const {shape}=s;
  const ear=joint(h,'Ear',k*.399,.34,.044);
  ear.rotation.z=-k*.38; ear.rotation.y=.21*k;
  const orange=tint(0xf88b24), apricot=tint(0xffb853), ivory=tint(0xffe6bc), pink=tint(0xfa8071);
  shape(ear,surface(58,34,(u,v)=>{
    const a=(u-.5)*TAU;
    const w=.24*(1-.89*v**2.15)*(1-v**12)**.52*ramp(0,.34,v);
    const h=.536*v-.138;
    const x=w*sin(a);
    const patch=ramp(.39,.52,v)*(1-ramp(.79,.895,v))*(1-ramp(.33,.75,abs(a)));
    const c=orange.clone().lerp(apricot,v).lerp(ivory,min(1,1.75*patch)).lerp(pink,ramp(.28,.63,patch));
    return [x,h,w*.77*cos(a)-.040*patch,c];
  }),null);
  return ear;
}
function kitten(s,g){
  const {oval,stroke,ring}=s;
  const pumpkin=0xfc972e, marmalade=0xf88c29, milk=0xffefcf;
  const trunk=joint(g,'Tabby');
  const head=joint(trunk,'Kitten',0,1.235,0);
  face(s,head,true);
  const ears=side.map(k=>pointedEar(s,head,k));
  headphones(s,head,true);
  const blink=eyes(s,head,true);
  const mouth=smile(s,head,true);
  const tail=joint(g,'Striped tail',-.24,.188,-.141);
  stroke(tail,[[.02,0,0,.103],[-.228,-.061,-.04,.111],[-.49,-.033,-.047,.104],[-.648,.142,-.028,.102],[-.665,.366,-.01,.096],[-.6,.481,.005,.092],[-.548,.521,.018,.065],[-.514,.543,.03,.001]],v=>{
    const c=tint(pumpkin).lerp(tint(0xd74e1b),ramp(-.1,.16,sin(v*PI*7)));
    return c.lerp(tint(milk),ramp(.672,.706,v));
  },.52,72,15);
  oval(tail,-.59,.483,.005,.092,.09,.091,milk,.52,18);
  oval(trunk,0,.46,-.028,.414,.439,.369,pumpkin,.52,30);
  oval(trunk,0,.426,.039,.325,.38,.308,milk,.52,26);
  for(const k of side){
    oval(g,k*.331,.185,.012,.198,.184,.235,marmalade,.52,24);
    oval(g,k*.379,.106,.164,.132,.104,.195,milk,.52,18);
    oval(g,k*.173,.317,.254,.121,.251,.136,pumpkin,.52,22).rotation.z=-k*.068;
    oval(g,k*.166,.117,.321,.135,.114,.161,milk,.52,22);
    for(let j=-1;j<=1;j++)oval(g,k*.16+.075*j,.079,.42-.021*j*j,.062,.078,.073,milk,.52,16);
    oval(head,k*.088,-.141,.461,.127,.084,.079,milk,.52,22);
    oval(head,k*.022,-.12,.525,.037,.025,.027,0x763432,.35,16).rotation.z=.48*k;
    for(let i=0;i<2;i++){
      const y=-.15-i*.046;
      stroke(head,[[k*.382,y,.39,.002],[k*.501,y+.009-.036*i,.412,.009],[k*.699,y+.051-.138*i,.434,.001]],0x863d21,.52,10,8);
    }
  }
  ring(trunk,0,.675,-.012,.359,.054,teal,PI/2).scale.y=.929;
  ring(trunk,0,.622,.357,.035,.012,mango);
  oval(trunk,0,.544,.377,.086,.087,.08,glow,.35);
  oval(trunk,0,.513,.452,.017,.018,.008,cocoa,.52,12);
  return (t,e)=>{
    const beat=sin(8*t);
    trunk.position.y=.011*sin(t*3.125)+e*(.034+.035*beat);
    head.rotation.set(-.102+.03*sin(t*2.4)+.02*beat*e,-.077*sin(t*2.05),-.094+.061*cos(t*2)+.063*beat*e);
    tail.rotation.z=-.016-.049*sin(3*t)-.104*e;
    tail.rotation.y=.165*sin(2.8*t);
    for(let i=0;i<2;i++)ears[i].rotation.z=-side[i]*(.379+.051*sin(t*4+i)+e*.119*beat);
    blink(t,e);
    mouth.scale.y=1+.2*e;
  };
}

export function makeGuide(kind){
  const root=new T.Group();
  root.name=kind==='cat'?'Echo':'Melody';
  const stage=joint(root,'Pose');
  const s=sculpt();
  const animate=kind==='cat'?kitten(s,stage):girlModel(s,stage);
  s.pack(stage);
  contacts(stage,kind==='cat');
  animate(0,0);
  const box=new T.Box3().setFromObject(stage,true);
  const scale=2/(box.max.y-box.min.y);
  stage.scale.setScalar(scale);
  stage.position.y=-box.min.y*scale;
  return {root,update(t,energy=0){animate(t,min(1,max(0,energy)));}};
}
