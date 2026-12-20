import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// All distances on the tabletop are schematic. The host owns the experiment clock.
const pi=Math.PI, tau=2*pi, {sin,cos,abs,max,min,pow,sqrt}=Math;
const sat=x=>max(0,min(1,x)), vec=(x,y,z)=>new T.Vector3(x,y,z);
const ink=0x183348, teal=0x039995, mint=0x58dcca, cream=0xfff5d8, orange=0xff752b,
      rubber=0x213447, red=0xc43721, cobalt=0x164d8d, gold=0xffbd45;

function studio(){
  const cache=new Map();
  function paint(color,roughness=.48,metalness=0){
    if(color?.isMaterial) return color;
    const key=color+'-'+roughness+'-'+metalness;
    if(!cache.has(key)) cache.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));
    return cache.get(key);
  }
  const metal=paint(0xbcd0d7,.23,1), brass=paint(0xffc674,.3,.92);
  function luminous(color,opacity=1){
    return new T.MeshBasicMaterial({color,toneMapped:false,depthWrite:opacity===1,transparent:opacity!==1,opacity});
  }
  function parent(p,x=0,y=0,z=0){
    const g=new T.Group(); if(p)p.add(g); g.position.set(x,y,z); return g;
  }
  function put(p,geo,c,x=0,y=0,z=0){
    const m=new T.Mesh(geo,paint(c));m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=!m.material.transparent&&!m.material.isMeshBasicMaterial;
    p.add(m);return m;
  }
  function block(p,c,x,y,z,w,h,d,r=0){
    return put(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z);
  }
  function oval(p,c,x,y,z,a,b=a,d=a,n=20){
    const m=put(p,new T.SphereGeometry(1,n,max(6,Math.round(n*.6))),c,x,y,z);
    m.scale.set(a,b,d);return m;
  }
  function tube(p,c,x,y,z,r,h,axis='y',top=r,n=32){
    const m=put(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z);
    if(axis==='x')m.rotation.z=-pi/2;
    if(axis==='z')m.rotation.x=pi/2;
    return m;
  }
  function rim(p,c,x,y,z,r,thick,axis='y',n=36){
    const m=put(p,new T.TorusGeometry(r,thick,8,n),c,x,y,z);
    if(axis==='y')m.rotation.x=pi/2;
    if(axis==='x')m.rotation.y=pi/2;
    return m;
  }
  function rail(p,c,a,b,r,n=12){
    const v=vec(...b).sub(vec(...a)),m=tube(p,c,...vec(...a).addScaledVector(v,.5).toArray(),r,v.length(),'y',r,n);
    m.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return m;
  }
  function pipe(p,c,pts,r,n=30){
    const curve=new T.CatmullRomCurve3(pts.map(a=>vec(...a)));
    return put(p,new T.TubeGeometry(curve,n,r,8,false),c);
  }
  function lathe(p,c,x,y,z,profile,axis='y',n=42){
    const g=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n);
    const m=put(p,g,c,x,y,z);
    if(axis==='x')m.rotation.z=-pi/2;
    if(axis==='z')m.rotation.x=pi/2;
    return m;
  }
  // Collapse fixed assemblies into one draw per surface, preserving movable parts.
  function fixed(p){
    p.updateWorldMatrix(true,true);
    const inv=p.matrixWorld.clone().invert(), batches=new Map();
    p.traverse(m=>{
      if(!m.isMesh)return;
      const sub=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
      sub.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material).push(sub);
      if(sub!==m.geometry)m.geometry.dispose();
    });
    p.clear();
    batches.forEach((gs,mat)=>{
      if(gs.length===1)put(p,gs[0],mat);
      else {
        put(p,mergeGeometries(gs),mat);
        gs.forEach(g=>g.dispose());
      }
    });
    return p;
  }
  function arcs(p,size,clr=0xffba29){
    const g=parent(p),waves=[];
    for(let i=0;i<3;i++){
      const color=luminous(clr,.65), w=put(g,new T.TorusGeometry(1,.047,7,32,pi*.65),color);
      w.rotation.z=-pi*.325;waves.push(w);
    }
    return {g,show(amount,phase){
      g.visible=amount>0;
      waves.forEach((w,i)=>{
        const f=(phase+i/3)%1;
        w.scale.setScalar(size*(.24+.77*f));
        w.material.opacity=amount*(1-f*f);
      });
    }};
  }

  // A transient compression along the medium. Pinching extinguishes the travelling pulse.
  function pulse(p,x0,x1,y,z,size){
    const g=parent(p),center=parent(g),wave=arcs(center,size,0xffb218);
    oval(center,luminous(0xffea6a),0,0,0,.075);
    const band=parent(center);
    for(let i=0;i<5;i++)rim(band,luminous(i%2?0xffeb84:0xffad14),-i*.088,0,0,size*(.13+.15*sin(pi*i/5)),.016,'x',24);
    const listen=arcs(g,size*.95,0x10c8ab);listen.g.position.set(x1,y,z+.08);
    return (t,s,stop=false)=>{
      const k=sat(s.age/2),a=sat(k*1.3-.08);
      g.visible=s.energy>0&&s.age<2;
      center.visible=a>0&&a<(stop?.5:1);
      center.position.set(x0+(x1-x0)*a,y,z);
      wave.show(sat(a*9)*sat((1-a)*9),t*2);
      listen.show(stop?0:sat((a-.94)*20)*sat((1-k)*12),t*2);
    };
  }
  function mount(p,x,z,y,color){
    block(p,ink,x,.077,z,1.09,.154,.97,.071);
    block(p,color,x,.186,z,1.06,.15,.935,.071);
    block(p,brass,x,.256,z,.80,.035,.69,.015);
    tube(p,ink,x,.30,z,.24,.096);
    tube(p,metal,x,.32+(y-.32)/2,z,.072,y-.32);
    tube(p,brass,x,.47,z,.105,.21);
    rim(p,ink,x,.548,z,.105,.016);
    tube(p,ink,x,y-.073,z,.121,.233);
    for(const j of [-1,1])for(const k of [-1,1])
      oval(p,metal,x+j*.442,.254,z+k*.362,.037,.018,.037,10);
  }

  function cups(root){
    const table=parent(root), ends=[], y=1.67;
    for(const side of [-1,1]){
      const c=side<0?orange:teal;
      mount(table,2.10*side,0,y-.58,c);
      const holder=parent(table,2.10*side,y,0);holder.rotation.y=side<0?pi+.145:-.145;
      rim(holder,brass,0,0,0,.577,.049,'x');
      const cup=parent(root,2.10*side,y,0); cup.rotation.y=holder.rotation.y;
      const hull=parent(cup);
      lathe(hull,paint(c,.28),0,0,0,[[0,-.56],[.38,-.56],[.43,-.549],[.455,-.523],[.66,.523],[.658,.56],[.64,.58],[.609,.56],[.406,-.49],[.36,-.51],[0,-.51]],'x',52);
      rim(hull,cream,.552,0,0,.653,.044,'x');
      rim(hull,cream,-.506,0,0,.456,.024,'x');
      for(let i=0;i<3;i++)rim(hull,i===1?gold:cream,.24+i*.081,0,0,.614+i*.016,.020,'x');
      tube(hull,ink,-.572,0,0,.087,.071,'x');
      tube(hull,brass,-.598,0,0,.057,.050,'x');
      oval(hull,cream,-.464,0,0,.064);
      fixed(hull);ends.push(cup);
    }
    fixed(table);
    const string=parent(root,0,y,-.08);
    tube(string,0xb57a45,0,0,0,.025,3.04,'x');
    tube(string,cream,0,.009,.01,.016,3.04,'x');
    for(let i=-12;i<=12;i++)rim(string,0xe9ae54,i*.115,0,0,.026,.009,'x',12);
    fixed(string);
    const clip=parent(root,0,y,-.08);
    for(const side of [-1,1]){
      const arm=parent(clip,0,.43,side*.164);arm.rotation.x=side*.212;
      block(arm,orange,0,0,0,.32,1.10,.124,.045);
      block(arm,gold,.002,-.394,-side*.053,.329,.152,.073,.024);
      for(let i=0;i<4;i++)block(arm,0xffae41,0,.23+i*.072,side*.057,.285,.031,.027,.013);
    }
    for(let i=-2;i<=2;i++)rim(clip,metal,i*.062,.34,0,.102,.031,'x',24);
    pipe(clip,metal,[[-.134,.34,.08],[-.118,.22,.18],[-.10,.13,.183],[.101,.13,.183],[.105,.22,.18]],.024);
    fixed(clip);
    const start=arcs(root,.58,0xffae18);
    start.g.position.set(-1.58,y,.02);
    const run=pulse(root,-1.50,1.50,y,.01,.52);
    const finish=arcs(root,.55,0x11b597);
    finish.g.position.set(2.57,y,.23);
    return (t,s)=>{
      const pinched=s.mode===1, k=sat(s.age/2), A=s.energy*sat((1-k)*8);
      clip.visible=pinched; start.show(A*sat((.26-k)*7),s.age*2);
      run(t,s,pinched);
      finish.show(pinched?0:A*sat((k-.78)*11),s.age*2);
      ends[0].scale.x=1+A*.041*sin(t*42)*sat((.36-k)*9);
      ends[1].scale.x=1+(pinched?0:A*.045*sin(t*42)*sat((k-.76)*10));
    };
  }
  function desk(root){
    const table=parent(root),wood=paint(0xe49b4b,.43),edge=0xb76029;
    block(table,wood,0,1.18,0,5.2,.33,1.7,.107);
    block(table,edge,0,1.04,0,4.99,.118,1.50,.057);
    for(let i=0;i<12;i++){
      const pts=[];
      for(let j=0;j<=10;j++)pts.push([-2.46+j*.49,1.3455,-.70+i*.127+.025*sin(j*.65+i*9)]);
      pipe(table,i%2?0xd8893c:0xf1b960,pts,.005,14);
    }
    for(let i=0;i<3;i++)pipe(table,i===1?0xc67a38:0xffbf70,[[-2.33,1.14+i*.051,.848],[-.86,1.138+i*.053,.852],[.9,1.15+i*.047,.85],[2.31,1.14+i*.05,.85]],.008,18);
    for(const side of [-1,1])for(const z of [-.52,.52]){
      const leg=parent(table,side*2.13,.512,z);leg.rotation.z=.095*side;
      tube(leg,teal,0,0,0,.139,.994,'y',.17);
      tube(leg,ink,0,-.439,0,.152,.148);
      tube(leg,brass,0,.405,0,.187,.101);
    }
    // Contact pickup on the tabletop, connected to an earpiece.
    tube(table,ink,1.88,1.414,0,.35,.14);
    tube(table,brass,1.88,1.527,0,.299,.111,'y',.224);
    pipe(table,ink,[[1.88,1.565,0],[1.93,1.83,0],[2.23,1.94,.012],[2.29,2.154,.04]],.049);
    const ear=parent(table,2.21,2.378,0);ear.rotation.z=-.23;
    oval(ear,teal,0,0,0,.243,.44,.397);
    rim(ear,brass,.056,0,0,.414,.021,'x');
    rim(ear,ink,.19,0,0,.33,.113,'x');
    fixed(table);
    const hammer=parent(root,-1.86,1.65,.02);
    tube(hammer,paint(0x2b3f4f,.59),0,0,0,.291,.61);
    rim(hammer,orange,0,.239,0,.283,.024);
    rim(hammer,orange,0,-.239,0,.283,.024);
    rail(hammer,wood,[-.043,0,0],[-.865,.80,.038],.092,22);
    rail(hammer,teal,[-.53,.475,.02],[-.975,.898,.042],.13,22);
    fixed(hammer);
    const run=pulse(root,-1.86,1.88,1.19,.926,.47);
    const rings=arcs(root,.52,0x11b597);rings.g.position.set(2.40,2.41,.13);
    return (t,s)=>{
      const a=s.age;
      const lift=1-max(0,1-abs(a-.145)*7);
      hammer.position.y=1.65+.56*lift;
      hammer.rotation.z=-.17*lift;
      run(t,s);rings.show(s.energy*sat((a-1.55)*5)*sat((2-a)*7),a*2);
    };
  }

  function tank(root){
    const aquarium=parent(root);
    block(aquarium,ink,0,.148,0,5.13,.294,1.862,.135);
    block(aquarium,teal,0,.277,0,5.06,.136,1.827,.065);
    block(aquarium,0xeee3c2,0,.36,0,4.923,.139,1.688,.061);
    block(aquarium,0x67cdda,0,1.343,-.824,4.946,2.004,.04,.014);
    for(const z of [-.85,.85])for(const x of [-2.47,2.47]){
      tube(aquarium,metal,x,1.353,z,.036,2.043);
      tube(aquarium,brass,x,2.344,z,.053,.124);
    }
    for(const j of [-1,1]){
      block(aquarium,metal,0,2.365,.85*j,5.062,.082,.09,.036);
      block(aquarium,metal,2.47*j,2.365,0,.094,.082,1.72,.035);
      block(aquarium,0xf5fffe,0,2.042,.816*j,4.951,.022,.026,.01);
    }
    for(let i=0;i<69;i++){
      const a=.07+.07*(.5+.5*cos(i*4));
      oval(aquarium,[0xe0c591,0xf5e2ba,0xd5955f,0x899fa9,0x82aaa3][i%5],2.257*sin(i*3.32),.428,.672*sin(i*6.68),a,a*.58,a*.845,10);
    }
    for(const x of [-2.11,-.35,1.55,2.057]){
      for(let i=0;i<4;i++){
        const leaf=oval(aquarium,[0x32b394,0x15877f,0x92ce62][i%3],x+.068*i,.551+.037*i,-.60+.063*i,.093,.26+i*.062,.048,12);
        leaf.rotation.z=.62-i*.36;
      }
    }
    const receiver=parent(aquarium,1.94,1.324,.081);
    tube(receiver,teal,.08,0,0,.228,.45,'x');
    oval(receiver,ink,-.173,0,0,.105,.223,.223);
    rim(receiver,brass,-.11,0,0,.236,.031,'x');
    pipe(aquarium,ink,[[2.19,1.32,.084],[2.30,1.51,.079],[2.24,2.42,.095],[2.52,2.65,.093],[2.70,2.399,.071],[2.72,1.09,-.65],[2.16,.292,-.806]],.039);
    fixed(aquarium);
    block(root,luminous(0x10b5d5,.185),0,1.23,0,4.893,1.622,1.634,.015).renderOrder=4;
    block(root,luminous(0xbff6ff,.102),0,1.35,0,4.98,2.005,1.727,.02).renderOrder=5;
    block(root,luminous(0xc5ffff,.31),0,2.044,0,4.927,.015,1.66).renderOrder=3;
    for(const x of [-2.16,1.925])for(let j=0;j<2;j++)
      block(root,luminous(0xffffff,.47),x+j*.107,1.794,.871,.041,.68-j*.22,.014,.006).rotation.z=-.31;
    const stones=[];
    for(const side of [-1,1]){
      const g=parent(root,0,1.30,.038);
      const geo=new T.IcosahedronGeometry(.394,2),v=geo.attributes.position;
      for(let i=0;i<v.count;i++){
        const x=v.getX(i),y=v.getY(i),z=v.getZ(i),a=.973+.124*sin(x*8+side)*cos(y*7+z*4);
        v.setXYZ(i,x*a,y*a*.84,z*a*.799);
      }
      geo.computeVertexNormals();
      put(g,geo,side<0?0x485868:0x756553);
      tube(g,metal,0,.79,0,.03,1.27);
      tube(g,side<0?teal:orange,0,1.37,0,.081,.36);
      g.rotation.z=-side*.154;
      stones.push(g);
    }
    const bubbles=[];
    for(let i=0;i<14;i++)bubbles.push(oval(root,luminous(0xd2ffff,.66),0,0,0,.023+.012*(1+cos(i*2)),undefined,undefined,9));
    const run=pulse(root,-.955,1.697,1.299,.489,.547);
    return (t,s)=>{
      const a=s.age,k=max(0,1-abs(a-.145)*5.4)*s.energy;
      stones.forEach((g,i)=>g.position.x=-1.013+(i===0?-1:1)*(.631-.285*k));
      bubbles.forEach((b,i)=>{
        const f=(t*.30+i*.39)%1;
        b.position.set(1.811*sin(i*2.49)+.091*sin(t+i),.50+1.53*f,.43*cos(i));
        b.material.opacity=.72*sin(f*pi);
      });
      run(t,s);
    };
  }

  // Longitudinal wave: each marker oscillates about a fixed x. Phase is retarded by travel time.
  function airColumn(root){
    const g=parent(root)
    for(const [x,c,k] of [[-2.48,teal,1],[2.48,orange,-1]]){
      block(g,rubber,x,.095,0,.96,.19,1.46,.09)
      block(g,c,x,.26,0,.9,.28,1.38,.11)
      block(g,c,x,.85,0,.48,1.14,.63,.16)
      block(g,ink,x,.837,.32,.27,.43,.04,.02)
      for(let j=-1;j<=1;j++)block(g,cream,x,.84+j*.103,.345,.17,.034,.02,.009)
      tube(g,c,x,1.87,0,.946,.73,'x',.946,56)
      tube(g,ink,x+.366*k,1.87,0,.904,.115,'x',.904,56)
      for(let j of [-1,1])rim(g,brass,x+j*.30,1.87,0,.944,.037,'x',58)
      rim(g,cream,x+.415*k,1.87,0,.809,.069,'x')
      rim(g,rubber,x+.43*k,1.87,0,.649,.096,'x')
    }
    fixed(g)
    const driver=oval(root,gold,-2.045,1.87,0,.12,.57,.57,28)
    const receiver=oval(root,mint,2.045,1.87,0,.12,.57,.57,28)
    const dots=new T.InstancedMesh(new T.SphereGeometry(.048,12,8),paint(0x068baa,.23,.18),25*5*3)
    root.add(dots)
    const ball=oval(root,0xff4c1a,0,1.87,.37,.097)
    const ring=rim(root,luminous(0xffc32a),0,1.87,.38,.161,.014,'z')
    const pos=new T.Matrix4()
    let last=-1
    return(t,s)=>{
      const a=s.energy?s.age:0
      if(last===a)return
      last=a
      function wave(x){
        const p=a-(x+1.8)*.61
        return p<=0||p>=3.6?0:sin(p*tau*1.42)*sat(p*4)*sat((3.6-p)*4)
      }
      driver.position.x=-2.045+.096*wave(-1.85)
      receiver.position.x=2.045+.096*wave(1.85)
      let n=0
      for(let j=0;j<25;j++){
        const X=(j-12)*.146, x=X+.124*wave(X)
        for(let h=-2;h<=2;h++)for(let l=-1;l<=1;l++){
          if(h===0&&l===1&&j===12){ball.position.x=ring.position.x=x; pos.makeTranslation(0,-.25,0)}
          else pos.makeTranslation(x,1.87+h*.24,l*.365)
          dots.setMatrixAt(n++,pos)
        }
      }
      dots.instanceMatrix.needsUpdate=true
    }
  }
  function medium(root){
    // The inactive setups are constructed on first use and then retained.
    const modes=[],factories=[cups,desk,tank,airColumn];
    return (t,s)=>{
      const j=max(0,s.mode-1);
      if(!modes[j]){
        const g=parent(root);
        modes[j]={g,update:factories[j](g)};
      }
      modes.forEach(({g},i)=>g.visible=i===j);
      modes[j].update(t,s);
    };
  }

  // Echo Wall. Equal angle intervals on a circle give equal angles of incidence
  // and reflection, with each segment contained in the courtyard.
  function wall(root){
    const base=parent(root), R=2.64, Z=.99, arc=1.51, tiles=paint(cobalt,.23), jade=paint(0x078483,.31);
    const at=(a,h,r=R)=>[r*sin(a),h,Z-r*cos(a)];
    function band(c,r,h,w,d,limit=arc,n=66){
      const v=[],faces=[];
      for(let i=0;i<=n;i++){
        const a=limit*(2*i/n-1);
        for(const [rr,hh] of [[r-w/2,h-d/2],[r-w/2,h+d/2],[r+w/2,h+d/2],[r+w/2,h-d/2]]) v.push(...at(a,hh,rr));
        if(i)for(let k=0;k<4;k++){
          const l=(i-1)*4+k,b=(i-1)*4+(k+1)%4;
          faces.push(l,l+4,b,b,l+4,b+4);
        }
      }
      const b=n*4;faces.push(0,1,2,2,3,0,b,b+2,b+1,b,b+3,b+2);
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(faces);
      const out=geo.toNonIndexed();out.computeVertexNormals();
      out.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(out.attributes.position.count*2),2));
      put(base,out,c);geo.dispose();
    }
    // Paved fan and dressed stone footing
    tube(base,0x8798a4,0,.066,-.025,2.69,.132,'y',2.73,80).scale.z=.61;
    tube(base,0xc8cbbe,0,.139,-.025,2.68,.053,'y',2.69,80).scale.z=.61;
    band(0x818f99,1.392,.084,2.76,.16);
    for(let i=0;i<7;i++){
      const r=.21+.362*i, width=.356;
      band(i%2?0xc6c7bd:0xdad9cc,r,.157,width,.022);
      const n=3+i*3;
      for(let k=1;k<n;k++){
        const a=((k+i%2*.5)/n*2-1)*arc;
        rail(base,0x97a2a3,at(a,.167,r-width*.5),at(a,.167,r+width*.5),.006,5);
      }
    }
    for(const [r,w,h,c] of [[1.18,.023,.175,0x9a8b6e],[1.12,.017,.175,0x9a8b6e],[.74,.022,.172,cream]])
      rim(base,c,0,h,.13,r,w).scale.y=.72;
    band(0x8c9495,R,.253,.254,.252);
    band(0xd4cbaf,R,.40,.301,.067);
    band(paint(red,.78),R,.969,.18,1.103);
    band(0x933822,R,1.51,.235,.111);
    band(0xe7c793,R,1.552,.33,.075);
    band(tiles,R,1.613,.44,.084);
    band(0x10386a,R,1.697,.289,.099);
    band(tiles,R,1.798,.115,.108);
    band(0x3c83b1,R,1.851,.085,.026);
    for(let i=0;i<=72;i++){
      const a=(i/36-1)*arc;
      rail(base,tiles,at(a,1.624,R-.249),at(a,1.772,R+.005),.055,9);
      rail(base,tiles,at(a,1.769,R-.015),at(a,1.632,R+.249),.053,9);
      oval(base,0x3378a4,...at(a,1.623,R-.254),.046,.046,.046,8);
    }
    for(const a of [-arc,arc]){
      for(let j=0;j<5;j++)oval(base,j?tiles:brass,...at(a,1.884-j*.042,R-.056*j),.064,.066,.062,9);
      for(let j=0;j<3;j++)block(base,0xb1a78d,...at(a-j*.153*Math.sign(a),.272),.206,.132,.14,.023);
    }
    // Imperial Vault behind the wall, with circular eaves and gilt pinnacle.
    const hall=parent(base,0,0,-1.64);
    tube(hall,red,0,1.939,0,.916,.839,'y',.90,48);
    for(let i=0;i<18;i++){
      const a=tau*i/18,g=parent(hall,.94*sin(a),2.073,.94*cos(a));g.rotation.y=a;
      block(g,0x762d23,0,-.093,-.026,.282,.436,.05);
      for(let j=-2;j<=2;j++) block(g,0xffca71,j*.046,-.039,.003,.012,.265,.017);
      block(g,0xffca71,0,-.04,.013,.209,.022,.018);
      tube(g,red,.157,-.085,0,.045,.61,'y',.045,10);
      block(g,jade,0,.224,.013,.308,.159,.10);
      block(g,brass,0,.22,.071,.078,.068,.026).rotation.z=.785;
      block(g,0x163758,.154,.256,.085,.111,.076,.247);
    }
    tube(hall,brass,0,2.362,0,1.132,.045,'y',1.139,56);
    tube(hall,0x174469,0,2.412,0,1.217,.091,'y',1.25,56);
    const profile=[[0,2.439],[1.258,2.439],[1.263,2.493],[1.109,2.532],[.819,2.637],[.549,2.778],[.331,2.913],[.136,3.104],[0,3.115]];
    lathe(hall,tiles,0,0,0,profile,'y',72);
    for(let i=0;i<48;i++){
      const a=tau*i/48;
      pipe(hall,0x25649c,profile.slice(2,-1).map(([r,h])=>[r*sin(a),h+.009,r*cos(a)]),.016,12);
      oval(hall,tiles,1.26*sin(a),2.465,1.26*cos(a),.051,.051,.051,9);
    }
    lathe(hall,brass,0,0,0,[[0,3.018],[.212,3.043],[.208,3.11],[.138,3.138],[.132,3.177],[.061,3.216],[.056,3.373],[0,3.51]]);
    oval(hall,brass,0,3.306,0,.12,.162,.12);
    rim(hall,brass,0,3.177,0,.134,.022);
    // Emitter and listener. Their positions are just inside the reflecting surface.
    const nodes=Array.from({length:5},(_,i)=>vec(...at((i-2)*.68,.988,R-.124)));
    const L=nodes[0],B=nodes[4];
    for(const [i,a] of [[0,L],[1,B]]){
      const unit=parent(base,a.x,.165,a.z),c=i?teal:orange;
      tube(unit,ink,0,.059,0,.251,.113,'y',.226);
      tube(unit,c,0,.15,0,.224,.082,'y',.18);
      tube(unit,metal,0,.446,0,.055,.567);
      tube(unit,brass,0,.629,0,.082,.144);
      oval(unit,c,0,.802,0,.176,.197,.19);
      rim(unit,cream,0,.801,.083,.175,.022,'z');
      oval(unit,ink,0,.809,.169,.118,.119,.048);
    }
    fixed(base);
    const way=parent(root), line=luminous(0xffd64b,.86), bg=luminous(0xffefaf,.54),done=[];
    for(let j=0;j<nodes.length-1;j++){
      const a=nodes[j],b=nodes[j+1],dir=b.clone().sub(a);
      const d=dir.length(),seg=parent(way,...a.toArray());
      seg.rotation.y=-Math.atan2(dir.z,dir.x);
      for(let i=0;i<9;i++)tube(seg,bg,d*(i+.45)/9,0,0,.017,.096,'x',.017,7);
      const lit=tube(seg,line,0,0,0,.028,d,'x',.028,10);
      done.push({lit,d});
      if(j) {
        oval(seg,luminous(0xfff7b4),0,0,0,.068);
        rim(seg,luminous(0xffda4a),0,0,0,.12,.019,'z');
      }
    }
    const mark=parent(root);
    oval(mark,luminous(0xffffdc),0,0,0,.094);oval(mark,luminous(0xffbd12,.36),0,0,0,.172);
    const wave=arcs(mark,.528,0xffee45), heard=arcs(root,.537,0x03b8ab);
    heard.g.position.copy(B);heard.g.position.z+=.25;
    return (t,s)=>{
      const a=sat(s.progress)*4,j=min(3,Math.floor(a));
      done.forEach(({lit,d},i)=>{ const q=sat(a-i);lit.visible=q>.0001;lit.position.x=d*q*.5;lit.scale.y=q; });
      mark.position.lerpVectors(nodes[j],nodes[j+1],a-j);
      mark.visible=a>0&&a<4;mark.rotation.y=way.children[j].rotation.y;
      wave.show(1,t*2);
      heard.show(a===4?1:0,t*1.3);
    };
  }

  // A qualitative flame-height model. It depicts a standing pattern, not a
  // calibrated measurement of pressure or the instantaneous displacement.
  function flame(root){
    const stand=parent(root),y=1.18,r=.335,n=39;
    for(const i of [-1,1])for(const j of [-1,1])
      tube(stand,rubber,i*2.33,.08,j*.519,.171,.15,'y',.165,20);
    block(stand,ink,0,.249,0,5.615,.257,1.406,.116);
    block(stand,paint(teal,.31),0,.383,0,5.566,.139,1.374,.069);
    block(stand,brass,0,.326,.687,5.336,.014,.016);
    for(const x of [-1.72,1.867]){
      block(stand,ink,x,.507,0,.407,.132,1.003,.061);
      block(stand,teal,x,.739,0,.228,.495,.43,.057);
      rim(stand,teal,x,y,0,.374,.064,'x',48);
      tube(stand,brass,x,y,0,.381,.135,'x');
      for(const j of [-1,1]){
        tube(stand,metal,x,.573,.366*j,.057,.059,'y',.057,6);
        tube(stand,brass,x+.063*j,y,0,.392,.018,'x');
      }
    }
    // Rolled steel, end caps, compression rings and bolts.
    tube(stand,paint(0xc8d7d9,.337,.94),.18,y,0,r,4.535,'x',r,64);
    for(const x of [-2.08,2.45]){
      const k=x<0?-1:1;
      tube(stand,ink,x,y,0,r+.068,.16,'x');
      tube(stand,brass,x-.066*k,y,0,r+.089,.042,'x');
      tube(stand,metal,x+.058*k,y,0,r+.081,.081,'x');
      for(let i=0;i<10;i++)tube(stand,brass,x+.102*k,y+.377*cos(i*tau/10),.377*sin(i*tau/10),.029,.044,'x',.029,6);
      for(let j=0;j<3;j++)rim(stand,metal,x-k*(.123+.043*j),y,0,r,.012,'x',40);
    }
    tube(stand,teal,2.575,y,0,r,.11,'x');
    tube(stand,brass,2.664,y,0,.171,.127,'x',.137,8);
    pipe(stand,0xc76934,[[2.68,y,0],[2.783,y,0],[2.865,.992,0],[2.754,.567,-.21],[2.48,.43,-.26]],.046);
    tube(stand,metal,2.48,.467,-.26,.084,.117);
    const speaker=parent(stand,-2.16,y,0);
    lathe(speaker,teal,0,0,0,[[0,-.50],[.227,-.5],[.317,-.373],[.538,-.151],[.533,-.06],[.41,.025],[0,.025]],'x');
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      rail(speaker,ink,[-.41,.28*cos(a),.28*sin(a)],[-.145,.54*cos(a),.54*sin(a)],.022,8);
    }
    rim(speaker,brass,-.139,0,0,.54,.041,'x',48);
    tube(speaker,ink,-.516,0,0,.284,.193,'x');
    tube(speaker,teal,-.616,0,0,.23,.057,'x');
    pipe(stand,ink,[[-2.62,y-.229,.09],[-2.827,.84,.125],[-2.743,.571,.477],[-2.344,.514,.48],[-2.15,.416,.414]],.034);
    // A physical dial follows the selected mode.
    tube(stand,ink,-2.06,.266,.695,.193,.123,'z');
    tube(stand,metal,-2.06,.266,.772,.161,.093,'z');
    const dial=parent(root,-2.06,.266,.830);
    block(dial,ink,0,.083,0,.028,.126,.022,.007);
    for(let i=0;i<8;i++)block(stand,0x3a615e,-1.507+i*.108,.244,.706,.038,.114,.017,.008);
    for(const a of [-2.51,2.54])tube(stand,brass,a,.245,.69,.046,.039,'z',.046,8);
    const lamps=[];
    for(let i=0;i<3;i++)lamps.push(oval(root,luminous(0x56ffbc),1.928+i*.173,.246,.706,.044,.044,.021,10));
    const x0=-1.923,width=4.211,h=y+r+.089;
    for(let i=0;i<n;i++){
      const x=x0+i*width/(n-1);
      tube(stand,brass,x,y+r+.038,0,.038,.101,'y',.03,10);
      tube(stand,ink,x,h,0,.021,.012,'y',.021,9);
    }
    fixed(stand);

    // A single volume of instanced, curved teardrop meshes. The view-dependent
    // rim and gradually fading tip keep the jets readable from the side, too.
    const geo=new T.CylinderGeometry(1,1,1,12,17,true);
    const offsets=new T.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>(i+.5)/n),1);
    geo.setAttribute('offset',offsets);
    const U={clock:{value:0},lobes:{value:2},amp:{value:0}};
    const shader=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:U,toneMapped:false,
      vertexShader:`
        uniform float clock,lobes,amp;
        attribute float offset;
        varying float f,edge,hot;
        void main(){
          float h=position.y+.5;
          float angle=offset*232.;
          float a=sin(clock*12.+angle)+.46*cos(clock*23.-angle*6.);
          float v=sin(lobes*3.14159265*offset);
          float height=mix(.533,.208+1.253*pow(abs(v),1.66),amp)*(1.+.043*a);
          float rad=.051*(.33+.67*smoothstep(-.04,.17,h))*pow(1.-h,.78);
          vec3 p=vec3(position.x*rad,h*height,position.z*rad);
          p.x+=h*h*(a*.032+.038*sin(clock*4.5+h*6.));
          p.z+=h*h*.041*cos(angle*3.+clock*7.);
          p=(instanceMatrix*vec4(p,1.)).xyz;
          vec4 q=modelViewMatrix*vec4(p,1.);
          edge=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));
          f=h;hot=.5+.15*a;
          gl_Position=projectionMatrix*q;
        }`,
      fragmentShader:`
        varying float f,edge,hot;
        void main(){
          float edgeLight=smoothstep(.25,1.,edge);
          vec3 blue=mix(vec3(.01,.19,.94),vec3(.25,.84,1.),edgeLight);
          vec3 amber=mix(vec3(1.,.11,.004),vec3(1.,.68,.017),edgeLight);
          amber=mix(amber,vec3(1.,.98,.76),smoothstep(.72,.99,edge)*(1.-smoothstep(.18,.60,f)));
          vec3 color=mix(blue,amber,smoothstep(.04,.177,f));
          color=mix(color,vec3(1.,.104,.004),smoothstep(.4,.95,f)*.91);
          gl_FragColor=vec4(color,(.94+.06*hot)*(1.-smoothstep(.73,1.,f)));
          #include <colorspace_fragment>
        }`
    });
    const flames=new T.InstancedMesh(geo,shader,n);
    for(let i=0;i<n;i++)flames.setMatrixAt(i,new T.Matrix4().makeTranslation(x0+i*width/(n-1),h,0));
    flames.frustumCulled=false;
    root.add(flames);
    return (t,s)=>{
      U.clock.value=t;U.amp.value=s.energy;U.lobes.value=2+s.mode;
      dial.rotation.z=.95*(1-s.mode);
      lamps.forEach((l,i)=>l.material.color.set(s.energy&&i===s.mode?0x99ff87:0x4e6972));
    };
  }

  function speed(root){
    const plain=parent(root);
    const Y=1.29, left=-2.12, front=.489;
    // Tiered miniature landscape and a surveyed straight line on the ground.
    block(plain,0x916749,0,.134,0,5.59,.231,2.85,.113);
    block(plain,0x579b66,0,.248,0,5.724,.16,2.957,.079);
    block(plain,0x9dd764,0,.323,0,5.694,.144,2.929,.071);
    block(plain,0xf5cd8a,0,.397,front,5.44,.026,.79,.012);
    block(plain,cream,0,.417,.97,5.399,.025,.083,.011);
    for(let i=0;i<45;i++)
      block(plain,i%5?0x976733:0x9a4b23,-2.58+i*.117,.413,.806-(i%5?.0:.043),.022,.018,i%5?.122:.211);
    function fir(x,z,h){
      const tr=parent(plain,x,.373,z);tr.scale.setScalar(h);
      tube(tr,0x754436,0,.19,0,.069,.373,'y',.047,9);
      for(let i=0;i<3;i++){
        const m=tube(tr,[0x11745e,0x159474,0x39b174][i],0,.395+i*.209,0,.295-.048*i,.424,'y',.044-.021*i,11);
        m.rotation.y=i*.87;
      }
    }
    for(const [x,h,r,c] of [[-1.48,1.162,1.28,0x67bd79],[.337,.68,1.06,0x94d374],[1.368,.875,.955,0x58b774]])
      oval(plain,c,x,.233,-.823,r,h,.607,28);
    for(const b of [[-2.28,-.795,1.76],[-1.87,-1.14,2.197],[-1.31,-.58,1.784],[-.661,-1.04,1.49],[.181,-.865,1.05],[1.604,-1.111,1.799],[2.239,-.765,1.422],[2.493,-.359,.953]])fir(...b);
    for(let i=0;i<50;i++){
      const x=2.533*sin(i*4.7525),z=i%3===0?1.221:-.109-.244*cos(i*.92),a=.069+.023*(1+sin(i*3456));
      if(i%3||abs(x)>1.661)oval(plain,[0x3c9d63,0xb7e164,0x728986,0x94b2a2][i%4],x,.425,z,a*1.292,a,a,9);
      if(i%4===0)oval(plain,i%8?gold:cream,x,.423,1.234+.04*sin(i),.043,.053,.043,9);
    }
    function tripod(p,x,c){
      tube(p,ink,x,.825,front,.044,.807);
      for(let i=0;i<3;i++){
        const a=tau*i/3;
        rail(p,metal,[x,.925,front],[x+.287*cos(a),.421,front+.297*sin(a)],.029,9);
        oval(p,ink,x+.287*cos(a),.422,front+.297*sin(a),.069,.037,.058,10);
      }
      tube(p,c,x,.917,front,.087,.123);
    }
    tripod(plain,left,teal);
    tube(plain,teal,left-.133,Y,front,.162,.411,'x');
    tube(plain,brass,left-.309,Y,front,.181,.071,'x');
    lathe(plain,paint(orange,.31),left,Y,front,[[0,-.049],[.133,-.049],[.141,.088],[.167,.163],[.241,.263],[.345,.337],[.34,.39],[.31,.386],[.203,.315],[.124,.211],[.094,.12],[0,.12]],'x',40);
    rim(plain,cream,left+.364,Y,front,.338,.031,'x');
    tube(plain,ink,left+.149,Y,front,.101,.028,'x');
    block(plain,ink,left-.281,Y+.212,front,.301,.175,.238,.032);
    block(plain,cream,left-.281,Y+.223,front+.123,.219,.071,.018,.008);
    fixed(plain);
    const flash=parent(root,left-.281,Y+.243,front+.135);
    oval(flash,luminous(0xffffdd),0,0,0,.202);
    oval(flash,luminous(0xffd25f,.34),0,0,0,.413);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      rail(flash,luminous(0xffe863),[.26*sin(a),.26*cos(a),0],[.571*sin(a),.571*cos(a),0],.025,7);
    }
    const target=parent(root),reflector=parent(target),mic=parent(target);
    block(reflector,0x8e998f,.258,1.315,.214,.413,1.84,1.736,.024);
    for(let j=0;j<7;j++){
      for(let i=0;i<4;i++){
        const edge=j%2===1&&(i===0||i===3);
        if(!(j%2)&&i===3) continue;
        const z=.214+.574*(i-(j%2?1.5:1))+(edge?(i===0?.144:-.144):0);
        block(reflector,[0xdeaa75,0xeeb67a,0xd99663,0xf3c887][(i+2*j)%4],.223,.564+.249*j,z,.435,.231,edge?.273:.562,.017);
      }
    }
    block(reflector,0x767f83,.217,.462,.214,.572,.114,1.913,.031);
    block(reflector,0xffefce,.22,2.24,.214,.566,.153,1.907,.041);
    block(reflector,teal,.219,2.323,.214,.561,.075,1.911,.035);
    tripod(mic,0,orange);
    tube(mic,teal,.061,Y,front,.154,.307,'x');
    rim(mic,brass,-.033,Y,front,.161,.022,'x');
    oval(mic,ink,-.077,Y,front,.149,.156,.155);
    for(let i=-1;i<=1;i++)rim(mic,0x5a7280,-.119+i*.042,Y,front,.141-i*i*.011,.008,'x');
    fixed(mic);fixed(reflector);
    const start=left+.37,route=parent(root,start,Y,front+.033);
    const incoming=arcs(root,.716,0xff9b05),back=arcs(root,.71,0x00acae);back.g.rotation.y=pi;
    const dot=oval(root,luminous(0xffa714),0,0,0,.079);
    for(let i=0;i<19;i++)tube(route,luminous(0xfff5dc,.78),(i+.5)/19,0,0,.017,.027,'x',.017,7);
    const advance=tube(route,luminous(0xffb119),0,0,0,.024,1,'x',.024,8);
    const retreat=tube(route,luminous(0x00b9ba),0,0,.036,.031,1,'x',.031,8);
    const result=arcs(root,.58,0x0aa089);
    const glow=oval(root,luminous(0xffea7a,.53),0,0,0,.199);
    return (t,s)=>{
      const echo=s.mode===0;
      reflector.visible=echo;mic.visible=!echo;
      target.position.x=.138+sat(s.power)*2.04;
      const end=target.position.x-(echo?.003:.219),d=end-start;
      route.scale.x=d;
      const k=sat(s.progress),a=k*(echo?2:1),f=sat(a),b=sat(a-1);
      flash.visible=!echo&&k>0&&k<.169;
      flash.scale.setScalar(.563+.527*sat(sin(k*19)));
      const x=start+(f-b)*d,ret=a>1,moving=k>0&&k<1;
      dot.position.set(x,Y,front+.096);dot.material.color.set(ret?0x01bcba:0xffae14);
      dot.visible=moving;
      advance.scale.y=f;advance.position.x=f/2;advance.visible=f>0;
      retreat.scale.y=b;retreat.position.x=1-b/2;retreat.visible=b>0;
      incoming.g.position.copy(dot.position);back.g.position.copy(dot.position);
      incoming.show(moving&&!ret?1:0,t*1.67);back.show(moving&&ret?1:0,t*1.67);
      result.g.position.copy(dot.position);
      result.g.rotation.y=echo?pi:0;
      result.show(k===1?1:0,t*1.33);
      glow.position.copy(dot.position);glow.visible=echo&&abs(k-.5)<.078;
      glow.scale.setScalar(.071+.266*sat(1-abs(k-.5)/.078));
    };
  }
  return {medium,wall,flame,speed};
}

export function makePropagation(id){
  const root=new T.Group();root.name='sound-'+id;
  const build=studio()[id];
  if(!build)throw new Error('Unknown experiment '+id);
  const update=build(root);
  update(0,{age:100,mode:0,energy:0,power:.65,progress:0});
  return {root,update};
}
