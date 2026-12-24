/* 25 × 104. The two sliding plates carry 100 × 25 and 4 × 25 unit squares. */
window.makeMath = function makeMath(T) {
  'use strict';
  const group = new T.Group(), pi = Math.PI;
  group.name = '25 × 104';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const makeGroup = (parent,x=0,y=0,z=0) => {
    const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g
  };
  function material(color,roughness=.38,metalness=.06) {
    return new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness,metalness});
  }
  function flat(color) {return new T.MeshBasicMaterial({color:new T.Color(color).convertSRGBToLinear()})}
  const unit = .034, width=104*unit, height=25*unit;
  const graphite=flat(0xc2d6e9), ink=flat(0x132a45), silver=material(0xaabbc6,.22,.47);
  const copper=flat(0xfcaf72);
  const geoCache=new Map();
  function mesh(p,geometry,m,x,y,z,shadow=true) {
    const obj=new T.Mesh(geometry,m);
    obj.position.set(x,y,z);
    obj.castShadow=obj.receiveShadow=shadow;
    p.add(obj);return obj
  }
  function rounded(p,w,h,d,r,m,x,y,z,b=.014) {
    const key=[w,h,d,r,b].join(',');
    let geo=geoCache.get(key);
    if(!geo){
      const W=w/2-b,H=h/2-b,R=Math.min(r-b,W,H);
      const shape=new T.Shape();
      shape.moveTo(-W+R,-H);shape.lineTo(W-R,-H);
      shape.quadraticCurveTo(W,-H,W,-H+R);shape.lineTo(W,H-R);
      shape.quadraticCurveTo(W,H,W-R,H);shape.lineTo(-W+R,H);
      shape.quadraticCurveTo(-W,H,-W,H-R);shape.lineTo(-W,-H+R);
      shape.quadraticCurveTo(-W,-H,-W+R,-H);
      geo=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:7,steps:1});
      geo.translate(0,0,-d/2+b);
      geoCache.set(key,geo);
    }
    return mesh(p,geo,m,x,y,z);
  }
  function texture(w,h,draw) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);
    tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
    return tex
  }
  function print(p,x,y,z,w,h,map,transparent=true) {
    const m=new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent,toneMapped:false});
    return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z,false)
  }
  function numeral(p,label,color,size,x,y,z) {
    const w=size*(.9*label.length+.28);
    const map=texture(Math.round(260*w/size),260,(ctx,W,H)=>{
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=color;ctx.font='bold 244px Arial,sans-serif';
      ctx.fillText(label,W/2,H*.54,W-12);
    });
    return print(p,x,y,z,w,size,map)
  }
  // Laser-engraved optical acrylic plates on a fine instrument scale.
  const body=makeGroup(group,0,.05,0);
  const flip=makeGroup(body,0,1.015,.015);
  const expressions=[
    [['25'],['×'],['104']],
    [['25'],['×'],['('],['100',1],['+'],['4',2],[')']],
    [['25'],['×'],['100',1],['='],['2500',1]],
    [['25'],['×'],['4',2],['='],['100',2]],
    [['2500',1],['+'],['100',2],['='],['2600']],
    [['25'],['×'],['104'],['='],['2600']]
  ];
  const equations=expressions.map(row=>texture(1880,278,(ctx,W,H)=>{
    const colors=['#f6f2e7','#9cd9ff','#ffc18c'];
    ctx.textBaseline='middle';ctx.textAlign='left';
    ctx.font='bold 241px Times New Roman,serif';
    const widths=row.map(([v])=>ctx.measureText(v).width);
    const gap=43, span=widths.reduce((a,b)=>a+b)+gap*(row.length-1);
    const scale=Math.min(1,(W-65)/span);
    ctx.translate((W-span*scale)/2,H*.53);
    ctx.scale(scale,scale);
    row.forEach(([v,t],i)=>{
      ctx.fillStyle=colors[t||0];ctx.fillText(v,0,0);ctx.translate(widths[i]+gap,0);
    })
  }));
  const face=print(flip,0,0,.027,3.99,.59,equations[0]);
  // Surface markings are drawn once at print resolution for older GPUs.
  function squared(cols,warm){
    return texture(cols*20,500,(ctx,W,H)=>{
      const grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,warm?'#f3c7ac':'#bad8e6');
      grad.addColorStop(.7,warm?'#eda379':'#6999b4');
      grad.addColorStop(1,warm?'#cf855b':'#3f6c8c');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      ctx.fillStyle=warm?'#81331149':'#17476247';
      for(let i=0;i<=cols;i++)ctx.fillRect(20*i-1,0,2,H);
      for(let i=0;i<=25;i++)ctx.fillRect(0,20*i-1,W,2);
      ctx.fillStyle=warm?'#813311aa':'#17476298';
      for(let i=0;i<=cols;i+=10)ctx.fillRect(20*i-2,0,4,H);
      for(let i=0;i<=25;i+=5)ctx.fillRect(0,20*i-2,W,4);
      ctx.fillStyle='#ffffff92';
      for(let i=0;i<25;i++)ctx.fillRect(0,20*i+2,W,2);
      for(let i=0;i<cols;i++)ctx.fillRect(20*i+1,0,2,H);
      const sheen=ctx.createLinearGradient(0,0,W>200?W*.8:W,H*.84);
      for(const [i,c] of [[0,0],[.13,.04],[.135,.52],[.18,.15],[.34,.26],[.35,.03],[.53,.0],[.77,.09],[.78,.35],[.81,.16],[1,.02]])sheen.addColorStop(i,'rgba(255,255,255,'+c+')');
      ctx.fillStyle=sheen;ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=warm?'#a95c33':'#2a5875';ctx.lineWidth=5;ctx.strokeRect(0,0,W,H)
    })
  }
  const field=makeGroup(body,0,-.453,.006);
  field.rotation.x=.12;
  const startX=-1.54;
  const left=makeGroup(field,startX+50*unit,0,.09);
  const right=makeGroup(field,startX+102*unit,0,.09);
  const blueGrid=squared(100,false),tailGrid=squared(4,false),goldGrid=squared(4,true);
  const sky=new T.Color(0x91c3db).convertSRGBToLinear(), amber=new T.Color(0xffac76).convertSRGBToLinear();
  function plate(parent,w,grid) {
    const m=rounded(parent,w,height,.288,.014,material(0x91c3db,.15,.23),0,0,0,.009);
    m.material.transparent=true;m.material.opacity=.54;m.material.depthWrite=false;
    m.renderOrder=2;
    const back=rounded(parent,w-.013,height-.013,.045,.016,graphite,0,0,-.119,.01);
    const f=print(parent,0,0,.144,w-.014,height-.014,grid,true);
    f.material.opacity=.955;f.renderOrder=4;
    const board=rounded(parent,w-.016,height-.016,.011,.012,material(0xc6dfe9,.3,.25),0,0,.023,.004);
    const spot=flat(0xebfdff);
    const trim=flat(0x62829a);
    for(const s of [-1,1]){
      mesh(parent,new T.BoxGeometry(w-.02,.004,.008),spot,0,s*(height/2-.005),.133,false);
      mesh(parent,new T.BoxGeometry(.004,height-.02,.008),spot,s*(w/2-.005),0,.133,false);
      mesh(parent,new T.BoxGeometry(w-.02,.005,.008),trim,0,s*height/2,-.065,false);
      mesh(parent,new T.BoxGeometry(.005,height-.02,.008),trim,s*w/2,0,-.065,false);
    }
    const topCut=mesh(parent,new T.BoxGeometry(w-.014,.004,.23),flat(0x8faebf),0,height/2,-.017,false);
    const rim=mesh(parent,new T.BoxGeometry(w-.014,.006,.022),flat(0xfffefa),0,height/2,.084,false);
    return {m,f,back,board,topCut,rim}
  }
  const plateA=plate(left,100*unit,blueGrid);
  const plateB=plate(right,4*unit,tailGrid);
  const thick=.011;
  function bracket(p,length,x,y,vertical,color){
    const b=makeGroup(p,x,y,.12);
    if(vertical)b.rotation.z=pi*.5;
    for(let side of [-1,1]){
      mesh(b,new T.BoxGeometry(thick,.135,.003),color,side*length/2,-.04,0,false);
      mesh(b,new T.BoxGeometry(.018,.082,.004),color,side*length/2,0,.002,false).rotation.z=-pi*.25;
    }
    mesh(b,new T.BoxGeometry(length+.07,thick,.003),color,0,0,0,false)
  }
  const d25=makeGroup(field,startX-.168,0,.13);
  bracket(d25,height,0,0,true,graphite);
  numeral(d25,'25','#f6f2e7',.266,-.207,0,.123);
  const d104=makeGroup(field,startX+width/2,.64,.027);
  bracket(d104,width,0,0,false,graphite);
  numeral(d104,'104','#f6f2e7',.288,0,.177,.12);
  const d100=makeGroup(field,startX+50*unit,.64,.104);
  bracket(d100,100*unit,0,0,false,graphite);
  numeral(d100,'100','#a2d9ff',.288,0,.177,.12);
  const d4=makeGroup(field,startX+102*unit,.64,.104);
  bracket(d4,4*unit,0,0,false,copper);
  numeral(d4,'4','#ffc18c',.288,0,.177,.12);
  const rail=makeGroup(field,.065,-.687,.003);
  const aluminum=texture(2048,120,(ctx,W,H)=>{
    const grad=ctx.createLinearGradient(0,0,W,0);
    for(const [f,c] of [[0,'#c6d3d8'],[.06,'#ffffff'],[.3,'#d0dbe0'],[.46,'#f4f4f2'],[.78,'#d1dbe0'],[.94,'#fcfcf9'],[1,'#c0cbd2']])grad.addColorStop(f,c);
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#42586b';
    for(let i=-60;i<=60;i++){
      ctx.fillRect(W/2+(i*unit/4.358)*W-1,0,i%5===0?5:2.65,i%10===0?75:i%5===0?56:36)
    }
    ctx.fillStyle='#df7b4e';ctx.fillRect(W/2-4,0,8,110);
    ctx.fillStyle='#102c45';ctx.fillRect(0,H-5,W,5)
  });
  rounded(rail,4.41,.161,.441,.018,silver,0,-.006,0,.011);
  rounded(rail,4.375,.048,.353,.013,ink,0,-.087,0,.011);
  rounded(rail,4.39,.025,.417,.009,graphite,0,.074,0,.006);
  print(rail,0,.001,.222,4.358,.138,aluminum,false);
  const softShadow=texture(512,128,(ctx,W,H)=>{
    ctx.scale(W,H);
    const grad=ctx.createRadialGradient(.5,.5,0,.5,.5,.5);
    grad.addColorStop(0,'#17334a8c');grad.addColorStop(.76,'#1c395126');grad.addColorStop(1,'#17365400');
    ctx.fillStyle=grad;ctx.fillRect(0,0,1,1)
  });
  const sh=print(group,0,-1.317,0,4.6,1.58,softShadow);sh.rotation.x=-pi*.48;
  const frames=[
    [0,0,0,1,1],
    [1,0,0,1,1],
    [1,1,0,1,.58],
    [1,0,1,.44,1],
    [0,0,0,1,1],
    [0,0,0,1,1]
  ];
  let at=0,current=frames[0].slice(),from=current.slice(),start=null,progress=1;
  function renderFrame(q,step){
    const [gap,raiseA,raiseB,a,b]=q;
    const shifted=startX+50*unit-gap*.17;
    left.position.x=d100.position.x=shifted;
    d25.position.x=shifted-50*unit-.17;
    right.position.x=d4.position.x=startX+102*unit+gap*.189;
    left.position.z=.0+raiseA*.13;right.position.z=.0+raiseB*.13;
    left.position.y=.01+raiseA*.088;right.position.y=.01+raiseB*.088;
    d100.position.y=.64+raiseA*.088;d100.position.z=.027+raiseA*.13;
    d4.position.y=.64+raiseB*.088;d4.position.z=.027+raiseB*.13;
    d25.position.y=left.position.y;d25.position.z=.048+raiseA*.13;
    d104.visible=gap<.4;d100.visible=d4.visible=!d104.visible;
    const warm=gap>=.23||(step!==0&&step!==5);
    plateB.f.material.map=warm?goldGrid:tailGrid;
    plateB.m.material.color.copy(warm?amber:sky);
    plateB.topCut.material.color.setHex(warm?0xbe7849:0x8faebf).convertSRGBToLinear();
    plateA.f.material.opacity=.955*a;
    plateB.f.material.opacity=.955*b;
  }
  function setStep(value){
    const step=Math.min(5,Math.max(0,Math.round(+value)||0));
    if(at===step)return;
    at=step; from=current.slice();start=null;progress=0;
    if(reduced?.matches)tick(0);
  }
  function tick(t){
    if(progress===1)return;
    if(start===null)start=t;
    progress=reduced?.matches?1:Math.min(1,Math.max(0,(t-start)/.715));
    const k=progress*progress*(3-2*progress);
    current=from.map((v,i)=>v+(frames[at][i]-v)*k);
    const f=Math.min(1,progress*1.45),d=f*f*(3-2*f);
    flip.position.y=1.015+(d<.5?d: d-1)*.145;
    face.material.opacity=Math.abs(Math.cos(pi*d));
    if(d>=.5)face.material.map=equations[at];
    renderFrame(current,at);
  }
  renderFrame(current,at);
  return {group,tick,setStep}
};
