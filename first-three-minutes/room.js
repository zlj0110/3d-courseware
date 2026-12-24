/* A classroom in morning light. Local units in metres, +Y up, +Z towards the class. */
window.makeRoom=function(T) {
  const pi=Math.PI,tau=2*pi,V=(...v)=>new T.Vector3(...v),Q=()=>new T.Quaternion();
  const group=new T.Group(); group.name='微缩课堂';
  let seed=263; const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const groupAt=(p,x=0,y=0,z=0,yaw=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=yaw;return g};
  const still=groupAt(group),mat=new T.MeshStandardMaterial({vertexColors:true,color:0xbababd,roughness:.72,metalness:.01});
  let rotating;
  const unit=new T.SphereGeometry(1,18,13),tiny=new T.SphereGeometry(1,10,7),geoCache=new Map(),colors=new Map();
  const buf=new Map(),vec=V(),nrm=V(),m=new T.Matrix4(),nm=new T.Matrix3();
  function add(parent,geo,col,x,y,z,sx=1,sy=1,sz=1,rot){
    if(!colors.has(col))colors.set(col,new T.Color(col).convertSRGBToLinear());
    const c=colors.get(col);
    const owner=parent===rotating?parent:group;
    if(!buf.has(owner))buf.set(owner,{pos:[],nor:[],rgb:[],idx:[]});
    const {pos,nor,rgb,idx}=buf.get(owner),off=pos.length/3;
    const q=rot?.isQuaternion?rot:Q().setFromEuler(new T.Euler(...(rot||[0,0,0])));
    m.compose(V(x,y,z),q,V(sx,sy,sz));
    if(owner===group){parent.updateWorldMatrix(true,false);m.premultiply(parent.matrixWorld)}
    nm.getNormalMatrix(m);
    const {position,normal}=geo.attributes;
    for(let i=0;i<position.count;i++){
      vec.fromBufferAttribute(position,i).applyMatrix4(m);nrm.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();
      pos.push(vec.x,vec.y,vec.z);nor.push(nrm.x,nrm.y,nrm.z);rgb.push(c.r,c.g,c.b);
    }
    if(geo.index)for(const i of geo.index.array)idx.push(off+i);else for(let i=0;i<position.count;i++)idx.push(off+i);
  }
  function finish(){
    for(const [p,a] of buf){
      const g=new T.BufferGeometry();
      for(const [name,values] of [['position',a.pos],['normal',a.nor],['color',a.rgb]])g.setAttribute(name,new T.Float32BufferAttribute(values,3));
      g.setIndex(a.idx);const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;p.add(mesh)
    }
    buf.clear();geoCache.clear();
    group.updateMatrixWorld(true);
    // Merge identical, static texture planes so the miniature stays responsive on classroom laptops.
    const batches=new Map(),empty=[];
    group.traverse(o=>{
      if(o.isGroup && o!==rotating && o!==group)empty.push(o);
      if(!o.isMesh || !o.material.map)return;
      const key=o.material.map.uuid;
      if(!batches.has(key))batches.set(key,[]);
      batches.get(key).push(o);
    });
    for(const list of batches.values()){
      const pos=[],nor=[],uv=[],idx=[];
      for(const o of list){
        const g=o.geometry.applyMatrix4(o.matrixWorld),off=pos.length/3;
        pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);
        for(const i of g.index.array)idx.push(off+i);
        o.parent.remove(o);g.dispose();
        if(o!==list[0])o.material.dispose();
      }
      const g=new T.BufferGeometry();
      for(const [name,values] of [['position',pos],['normal',nor],['uv',uv]])g.setAttribute(name,new T.Float32BufferAttribute(values,name==='uv'?2:3));
      g.setIndex(idx);
      const mesh=new T.Mesh(g,list[0].material);
      mesh.receiveShadow=list[0].receiveShadow;group.add(mesh);
    }
    for(const obj of empty.reverse())if(!obj.children.length)obj.parent.remove(obj);
  }
  const ball=(p,c,x,y,z,a,b=a,d=a,r)=>add(p,Math.max(a,b,d)>.107?unit:tiny,c,x,y,z,a,b,d,r);
  function box(p,c,x,y,z,w,h,d,r=0,rot){
    r=Math.min(r,w*.49,h*.49,d*.49);
    const key=[w,h,d,r].join(',');
    if(!geoCache.has(key)){
      const n=r>0?(r>.025?5:3):1,g=new T.BoxGeometry(w,h,d,n,n,n);
      if(r>0){
        const {position,normal}=g.attributes;
        const mx=V(w/2-r,h/2-r,d/2-r),mn=mx.clone().negate();
        for(let i=0;i<position.count;i++){
          vec.fromBufferAttribute(position,i);
          for(let k=0;k<3;k++){
            const half=mx.getComponent(k)+r,v=vec.getComponent(k);
            vec.setComponent(k,Math.sign(v)*(half-r+Math.max(0,(Math.abs(v)/half*n-1)/(n-1))*r))
          }
          const near=vec.clone().clamp(mn,mx);nrm.subVectors(vec,near).normalize();vec.copy(near).addScaledVector(nrm,r);
          position.setXYZ(i,vec.x,vec.y,vec.z);normal.setXYZ(i,nrm.x,nrm.y,nrm.z);
        }
      }
      geoCache.set(key,g);
    }
    add(p,geoCache.get(key),c,x,y,z,1,1,1,rot)
  }
  function rod(p,c,a,b,r,r2=r,n=12){
    const u=V(...a),v=V(...b),ctr=u.clone().lerp(v,.5),h=u.distanceTo(v),q=Q().setFromUnitVectors(V(0,1,0),v.sub(u).normalize());
    const key='cy'+n+'_'+r2/r;
    if(!geoCache.has(key))geoCache.set(key,new T.CylinderGeometry(r2/r,1,1,n));
    add(p,geoCache.get(key),c,ctr.x,ctr.y,ctr.z,r,h,r,q)
  }
  function path(p,c,pts,r){
    const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
    const tube=new T.TubeGeometry(curve,Math.max(7,pts.length*3),r,7,false);
    add(p,tube,c,0,0,0);ball(p,c,...pts[0],r);ball(p,c,...pts[pts.length-1],r)
  }
  function surface(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw?.(canvas.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;return tex
  }
  function panel(p,tex,w,h,x,y,z,rot,alpha=false){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha}));
    m.position.set(x,y,z);if(rot)m.rotation.set(...rot);p.add(m);return m
  }
  const shadowTex=surface(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(83,36,13,.45)');g.addColorStop(.45,'rgba(72,38,13,.22)');g.addColorStop(1,'rgba(80,30,8,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
  const shadow=(p,x,z,w,d,y=.016)=>panel(p,shadowTex,w,d,x,y,z,[-pi/2,0,0],true);

  const ivory=0xf8f9f9,oak=0xe0c298,white=0xf8f9f6,blue=0x264c66,steel=0x354654,ink=0x162432,silver=0xaabac0;
  const palette=[0x143751,0x5e747c,0xd4c8ad,0x7a4235,0x70868c,0x263f50,0xd8cab1,0x415a5b];
  function textured(p,tex,w,h,x,y,z,rot,level=.85){
    const f=panel(p,tex,w,h,x,y,z,rot);
    f.material.dispose();f.material=new T.MeshStandardMaterial({map:tex,color:new T.Color(level,level,level),roughness:.8});f.receiveShadow=true;return f
  }
  const oakTex=surface(1024,512,(c,w,h)=>{
    c.fillStyle='#e4c297';c.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){
      let x=rand()*w-w/4,y=rand()*h;
      c.strokeStyle=i%2?'#fff8dc44':'#68423530';c.lineWidth=rand()*2;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+160,y+9,x+280,y-8,x+440,y);c.stroke()
    }
  });
  function plank(p,x,y,z,w,d,h=.032){
    box(p,oak,x,y,z,w,h,d,.004);textured(p,oakTex,w-.005,d-.005,x,y+h*.5+.001,z,[-pi/2,0,0],.535);
  }
  box(still,steel,0,.039,0,4.4,.078,3.2,.008);
  box(still,oak,0,.084,0,4.398,.018,3.198,.003);
  const floor=surface(1536,1152,(c,w,h)=>{
    const woods=['#d7bb98','#dfc4a3','#cfb697','#e6cbac','#dbc1a3','#d5b791'];
    for(let row=0;row<26;row++){
      for(let x=-Math.floor(rand()*400);x<w;x+=420){
        const y=row*46;c.fillStyle=woods[Math.floor(rand()*woods.length)];c.fillRect(x,y,420,46);
        c.strokeStyle='#91785b80';c.lineWidth=1;c.strokeRect(x,y,420,46);
        for(let j=0;j<26;j++){
          const xx=x+rand()*330,yy=y+2+rand()*40;
          c.strokeStyle=j%3?'#9166442e':'#fffddb2c';c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx+40,yy-3,xx+75,yy+2,xx+90,yy);c.stroke()
        }
      }
    }
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2c344eaa');g.addColorStop(.28,'#2f384400');g.addColorStop(1,'#2d2c3308');c.fillStyle=g;c.fillRect(0,0,w,h);
    const b=c.createLinearGradient(0,0,w,0);b.addColorStop(0,'#2a334680');b.addColorStop(.25,'#44567711');b.addColorStop(1,'#2f405626');c.fillStyle=b;c.fillRect(0,0,w,h);
    for(let r=0;r<4;r++){
      c.fillStyle='rgba(255,254,232,.62)';let y=330+r*229;
      c.beginPath();c.moveTo(150,y);c.lineTo(1250,y-425);c.lineTo(1250,y-218);c.lineTo(150,y+209);c.fill()
    }
  });
  const base=groupAt(group,0,.093,0);textured(base,floor,4.393,3.185,0,.001,0,[-pi/2,0,0],.58);
  box(base,ivory,0,1.274,-1.543,4.398,2.55,.109,.004);
  box(base,steel,0,2.55,-1.545,4.4,.012,.111);
  box(base,steel,2.192,1.27,-1.543,.015,2.543,.113);
  for(let j=0;j<56;j++)box(base,j%2?oak:0xcfac7f,-2.072+j*.077,.351,-1.481,.076,.7,.046);
  box(base,steel,0,.048,-1.452,4.315,.094,.037);
  box(base,steel,0,.714,-1.452,4.318,.022,.03);
  // Brushed aluminium casement, transoms and vented skirting
  const side=groupAt(base,-2.14,1.26,-.173,pi/2);
  box(side,ivory,0,.0,-.006,2.72,2.54,.091);
  box(side,steel,-1.36,.0,0,.012,2.54,.112);
  box(side,steel,0,1.287,0,2.74,.016,.12);
  const shown=surface(1000,700,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9ac0db');g.addColorStop(.72,'#f7fcff');g.addColorStop(1,'#d1dee5');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){c.fillStyle=i%2?'#ccdae5':'#d6dfe7';c.fillRect(i*69,436+rand()*106,rand()*90+30,290)}
    for(let i=0;i<40;i++){
      const x=rand()*w,y=550+rand()*145;
      c.fillStyle=['#95aa8894','#7d977f94','#89a9849d','#c8cc93aa'][i%4];
      for(let j=0;j<320;j++){
        const r=rand()*87,a=rand()*tau;
        c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r*1.17,rand()*13,0,tau);c.fill()
      }
    }
    const light=c.createLinearGradient(0,0,w,h);light.addColorStop(0,'#fffceeaa');light.addColorStop(1,'#fcfeff22');c.fillStyle=light;c.fillRect(0,0,w,h)
  });
  panel(side,shown,2.494,1.592,0,.143,.052);
  for(const x of [-1.25,-.63,0,.63,1.25]){
    box(side,steel,x,.143,.07,.032,1.62,.075,.002);
    box(side,silver,x,.143,.112,.023,1.591,.013);
    if(x!==0&&Math.abs(x)<.9){box(side,steel,x,-.194,.135,.024,.15,.064,.004);box(side,ink,x+.026,-.13,.161,.096,.012,.017,.004)}
  }
  for(let y of [-.66,.547,.947]){
    box(side,steel,0,y,.07,2.524,.032,.072,.002);
    box(side,silver,0,y,.109,2.527,.023,.013)
  }
  box(side,oak,0,-.701,.108,2.582,.039,.271,.003);
  for(let i=0;i<27;i++)box(side,0xd3dce1,-1.055+i*.083,-1,.084,.071,.379,.115,.005);
  box(side,steel,0,-1.207,.054,2.699,.055,.067);
  box(side,silver,0,1.023,.083,2.551,.122,.115,.005);
  for(let i=0;i<5;i++)box(side,ivory,0,.907-i*.036,.161,2.534,.016,.072,.002,[-.2,0,0]);
  // Satin slate, brushed sliding rails, suspended strip luminaire
  const board=groupAt(base,-.446,1.39,-1.412);
  box(board,steel,0,0,0,3.047,1.151,.098,.008);
  box(board,silver,0,0,.054,3.039,1.142,.016,.003);
  const chalk=surface(1350,500,()=>{}),chalkCtx=chalk.image.getContext('2d');
  panel(board,chalk,2.992,1.101,0,0,.064);
  box(board,steel,0,-.584,.084,3.069,.026,.114,.004);
  box(board,silver,0,-.569,.127,3.064,.022,.015,.003);
  for(let i=0;i<3;i++)rod(board,[white,0xe9c775,0x81acb8][i],[-.98+i*.118,-.56,.089],[-.902+i*.118,-.56,.089],.008);
  box(board,ink,.965,-.545,.093,.19,.051,.064,.006);
  for(const x of [-1.057,1.057])box(board,silver,x,.869,.097,.017,.024,.315);
  box(board,steel,0,.86,.264,2.651,.044,.092,.004);box(board,white,0,.845,.277,2.639,.033,.087,.003);
  box(base,0x696158,1.641,1.271,-1.459,.907,2.542,.044);
  for(let j=0;j<19;j++)box(base,j%3?oak:0xc7a984,1.211+j*.04778,1.271,-1.427,.036,2.54,.067);
  const clock=groupAt(base,1.627,1.92,-1.394);
  rod(clock,ink,[0,0,0],[0,0,.049],.232,.232,56);rod(clock,ivory,[0,0,.048],[0,0,.053],.215,.215,56);
  for(let i=0;i<60;i++){
    let a=i*pi/30;
    box(clock,ink,.186*Math.sin(a),.186*Math.cos(a),.056,i%5?.002:.008,i%5?.009:.032,.006,0,[0,0,-a])
  }
  path(clock,ink,[[-.093,.06,.061],[0,0,.061],[.128,.076,.061]],.008);ball(clock,steel,0,0,.067,.012);
  const leaves=[0x225841,0x427351,0x426f4e,0x718648,0x487757];
  function plant(p,x,y,z,s=1){
    const pot=groupAt(p,x,y,z);pot.scale.setScalar(s);shadow(pot,0,0,.625,.594);
    rod(pot,0xded8cc,[0,0,0],[0,.285,0],.137,.166,32);rod(pot,steel,[0,.29,0],[0,.296,0],.146,.146,24);
    for(let i=0;i<25;i++){
      const a=i*2.4,rad=rand()*.274+.131,len=.233+rand()*.62,u=V(Math.sin(a)*rad,len,Math.cos(a)*rad);
      const start=V(u.x*.11,.282,u.z*.11),end=start.clone().addScaledVector(u,.737);
      rod(pot,leaves[i%5],start.toArray(),end.toArray(),.005);
      const q=Q().setFromUnitVectors(V(0,1,0),u.clone().normalize());ball(pot,leaves[i%5],end.x,end.y,end.z,.058,len*.299,.012,q)
    }
  }
  plant(base,-1.683,0,-1.041,1.08);
  const shelf=groupAt(base,1.592,0,-1.131);
  shadow(shelf,0,.119,1.422,1.079);
  for(let y of [.081,.377,.673])plank(shelf,0,y,0,1.073,.514,.024);
  for(let x of [-.524,.524])box(shelf,oak,x,.365,0,.021,.614,.512);
  box(shelf,steel,0,.036,0,1.01,.066,.469);
  for(let j=0;j<2;j++)for(let i=0;i<18;i++){
    const h=.176+.082*rand(),x=-.462+i*.052,y=.096+.296*j;
    box(shelf,palette[(i*3+5*j)%8],x,y+h/2,.09,.049,h,.246,.003);
    box(shelf,white,x,y+.046,.214,.04,.006,.003);
    box(shelf,0xe6e1d5,x,y+h-.042,.214,.03,.046,.003)
  }
  plant(shelf,.284,.685,.009,.494);
  // Wire polyhedron and algebra models
  const form=groupAt(shelf,-.177,.7,.046,.49);
  box(form,steel,0,.022,0,.294,.039,.27,.004);
  const brass=0xc59646;
  for(const x of [-.118,.118])for(const z of [-.118,.118]){
    rod(form,brass,[x,.039,z],[x,.277,z],.008);
    rod(form,brass,[x,.277,z],[0,.508,0],.008);
    for(const y of [.04,.277]){rod(form,brass,[x,y,z],[x,y,-z],.005);rod(form,brass,[x,y,z],[-x,y,z],.005)}
  }

  const pages=surface(320,420,(c,w,h)=>{
    c.fillStyle='#fffefa';c.fillRect(0,0,w,h);
    c.fillStyle='#566572';c.fillRect(20,21,120,10);
    for(let r=0;r<25;r++){c.fillStyle='#798583';c.fillRect(20,49+r*14,r%6?270:95,2.8)}
    c.fillStyle='#aebebf';c.fillRect(161,216,145,129);c.fillStyle='#447298';
    for(let i=0;i<4;i++){let h=20+15*i;c.fillRect(177+i*31,334-h,18,h)}
  });
  function notebook(p,x,y,z,a,style){
    const g=groupAt(p,x,y,z,a);
    box(g,palette[style%8],0,.004,0,.304,.009,.206,.002);
    box(g,white,0,.013,0,.299,.016,.2,.002);
    for(let s of [-1,1])textured(g,pages,.141,.198,s*.075,.022,0,[-pi/2,0,pi],.46)
    rod(g,steel,[-.182,.007,-.082],[-.201,.007,.071],.006);
    rod(g,silver,[-.182,.007,-.082],[-.179,.007,-.096],.006,.001)
  }
  function books(p,x,y,z,n){
    for(let j=0;j<n;j++){
      const g=groupAt(p,x,y+j*.033,z,.18-rand()*.36),c=palette[Math.floor(rand()*8)];
      box(g,ivory,0,.016,0,.129,.028,.192);
      for(let iy of [.002,.031])box(g,c,0,iy,0,.138,.004,.2);
      box(g,c,-.066,.016,0,.006,.032,.2);
      box(g,ivory,.009,.033,.02,.083,.002,.013)
    }
  }
  const lecture=groupAt(base,-.563,0,-.847);
  shadow(lecture,0,0,1.644,.813);plank(lecture,0,.69,0,1.259,.462);
  for(let s of [-1,1])box(lecture,oak,.569*s,.346,0,.035,.674,.414,.003);
  box(lecture,blue,0,.4,.176,1.117,.541,.051);
  for(let i=0;i<21;i++)box(lecture,steel,.148+i*.019,.378,.205,.01,.492,.033);
  box(lecture,silver,0,.606,.207,1.117,.012,.022);
  books(lecture,.46,.706,0,2);notebook(lecture,.117,.707,-.014,-.14,2);
  const laptop=groupAt(lecture,-.302,.71,.032,-.13);
  box(laptop,silver,0,.009,0,.394,.016,.264,.006);
  box(laptop,0x8e999d,0,.132,.159,.391,.242,.015,.007,[.195,0,0]);
  box(laptop,silver,0,.129,.17,.046,.024,.005,.002,[.195,0,0]);
  rod(lecture,steel,[-.555,.71,-.05],[-.555,.833,-.05],.042);for(let i=0;i<5;i++)rod(lecture,palette[i],[-.566,.785,-.05],[-.56+rand()*.065,.901+rand()*.055,-.05+rand()*.039],.006);
  function desk(x,z,r,i){
    const p=groupAt(base,x,0,z,r);
    shadow(p,0,.088,1.044,.962);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        box(p,steel,s*.327,.274,t*.155,.026,.544,.029,.004);
        box(p,ink,s*.327,.018,t*.155,.032,.029,.034,.002)
      }
      box(p,steel,s*.327,.512,0,.026,.047,.351,.003);
      box(p,steel,s*.327,.067,0,.019,.019,.324,.002)
    }
    box(p,steel,0,.459,-.15,.646,.115,.022,.003);
    box(p,0x73818d,0,.412,0,.636,.014,.285);
    plank(p,0,.552,0,.737,.429,.028);
    const chair=groupAt(p,.022,0,.325+rand()*.067,r+rand()*.106);
    for(const s of [-1,1]){
      for(let t of [-1,1])rod(chair,steel,[s*.154,.009,.137*t],[s*.126,.331,.106*t],.012);
      rod(chair,steel,[s*.128,.263,.119],[s*.146,.606,.18],.012)
    }
    box(chair,blue,0,.321,0,.338,.034,.318,.013);
    box(chair,steel,0,.304,0,.312,.018,.287,.005);
    box(chair,0x34566a,0,.559,.161,.358,.164,.032,.011,[.17,0,0]);
    box(chair,steel,0,.563,.178,.118,.021,.016,.007,[.17,0,0]);
    if(i%3!==2)notebook(p,-.052,.567,0,.1-rand()*.18,i);
    if(i%4===0||i%4===2)books(p,.235,.566,-.028,i%3+1);
    if(i===2||i===3){
      rod(p,steel,[-.28,.569,-.09],[-.28,.731,-.09],.033);
      rod(p,silver,[-.28,.706,-.09],[-.28,.713,-.09],.034);
      rod(p,ink,[-.28,.714,-.09],[-.28,.736,-.09],.034)
    }
    if(i===5){
      const ruler=groupAt(p,-.045,.574,.002,-.17);
      for(const [a,b] of [[[-.155,-.092],[.155,-.092]],[[.155,-.092],[-.155,.09]],[[-.155,.09],[-.155,-.092]]])
        rod(ruler,brass,[a[0],0,a[1]],[b[0],0,b[1]],.012,.012,4);
      for(let x=0;x<22;x++)box(ruler,steel,-.129+x*.011,.012,-.092,.002,.001,x%5?.007:.015);
      rod(ruler,ink,[-.31,.007,-.079],[-.276,.007,.09],.007)
    }
  }
  for(let i=0;i<8;i++)desk([-1.49,-.619,.572,1.452][i%4],i<4?-.028:.933,i===6?.057:0,i);
  let mode=-1;
  function setMode(n){
    n=Math.max(0,Math.min(10,Number(n)||0));
    if(mode===n)return;
    mode=n;
    const c=chalkCtx,w=1350,h=500;
    const bg=c.createLinearGradient(0,0,200,h);bg.addColorStop(0,'#152e32');bg.addColorStop(.55,'#254448');bg.addColorStop(1,'#182e30');c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let i=0;i<390;i++){c.fillStyle='rgba(255,255,255,.012)';c.fillRect(rand()*w-100,rand()*h,40+260*rand(),2+rand()*15)}
    c.save();c.translate(676,247);c.lineCap=c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#fffce5';c.fillStyle='#fffce5';
    function line(a,color='#fffce5',weight=6){c.beginPath();c.moveTo(...a[0]);for(const v of a.slice(1))c.lineTo(...v);c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
    const gold='#ffd97a',lt='#a7eae1';
    if(n>=5){
      const msg=['主角是谁？','思维有没有先动？','能不能接上正课？','统一认识 · 学科建模 · 教研跟进','敢说了，会问了','防表演化 · 防碎片化 · 防形式化'][n-5];
      c.font='600 '+(msg.length>10?'78':'115')+'px WSerif,SimSun,serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(msg,0,-8,1200);line([[-301,106],[-21,103],[135,106],[296,101]],gold,6)
    }else if(n===2||n===3){
      c.font=n===2?'134px Georgia':'158px Georgia';c.textAlign='center';c.textBaseline='middle';
      c.fillText(n===2?'25 × 104':'ABC',0,0);
      line([[-238,109],[-37,102],[151,109],[222,103]],gold,8)
    }else if(n===4){
      line([[-83,-131],[-66,-131],[-66,-46],[-162,104],[-157,129],[157,129],[162,104],[66,-46],[66,-131],[83,-131]]);
      line([[-83,-131],[83,-131]]);line([[-107,45],[-33,35],[36,52],[108,45]],lt);
      for(let i=0;i<3;i++){c.beginPath();c.arc(-53+i*53,90-123*(i%2),12+i*3,0,tau);c.strokeStyle=gold;c.stroke()}
    }else if(n===1){
      for(const s of [-1,1]){
        line([[0,-72],[s*53,-100],[s*143,-111],[s*209,-105],[s*209,87],[s*126,82],[s*53,92],[0,113],[0,-72]]);
        line([[0,131],[s*127,110],[s*240,117],[s*240,-75]],lt,7);
        for(let j=0;j<3;j++)line([[s*49,-31+j*31],[s*104,-42+j*31],[s*161,-42+j*31]],gold,6)
      }
    }else{
      c.beginPath();c.arc(-20,-1,124,0,tau);c.lineWidth=12;c.stroke();
      for(let i=0;i<12;i++){const a=i*pi/6;line([[Math.sin(a)*93-20,Math.cos(a)*93],[Math.sin(a)*106-20,Math.cos(a)*106]],lt,6)}
      line([[-20,-82],[-20,0],[45,33]],gold,13);
      for(const s of [-1,1])for(let i=0;i<3;i++)line([[s*145-20,-81+i*41],[s*(191+i*10)-20,-106+i*53]],gold,7)
    }
    if(n<5)for(let i=0;i<3;i++){let x=[-269,268,303][i],y=[99,-89,81][i];line([[x-13,y],[x+13,y]],gold,5);line([[x,y-13],[x,y+13]],gold,5)}
    c.restore();c.fillStyle='#15534a77';for(let i=0;i<14000;i++)c.fillRect(rand()*w,rand()*h,rand()*3,rand()*2);
    chalk.needsUpdate=true
  }

  const second=rotating=groupAt(clock,0,0,.073);
  box(second,0x922321,0,.055,0,.005,.212,.003);
  function tick(t){second.rotation.z=-tau*t/60}
  setMode(0);tick(0);finish();
  return {group,tick,setMode};
};