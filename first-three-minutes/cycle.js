/* The concentric model follows the four positions on slide 2 of the school deck. */
window.makeCycle=function(T){
 const group=new T.Group(),pi=Math.PI,tau=2*pi,hot=[],tips=[],mat=[],cold='#f4eedb',copper='#f2c589';
 const mk=(p,geo,m,z=0)=>{const obj=new T.Mesh(geo,m);obj.position.z=z;p.add(obj);return obj};
 const paint=(color,s=20)=>new T.MeshPhongMaterial({color:new T.Color(color).convertSRGBToLinear(),shininess:s,side:T.DoubleSide,specular:0x1b2230});
 const brass=paint(0xc7a472,50),slate=paint(0x193043),bronze=paint(0x8c6b45,50);
 function type(str,sx,sy,sz,color){
   const c=document.createElement('canvas');c.width=840;c.height=300;const ctx=c.getContext('2d');
   ctx.font='700 221px WSerif,SimSun,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
   ctx.fillText(str,420,132,824);const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
   const obj=mk(group,new T.PlaneGeometry(sz*2.8,sz),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),.2);
   obj.position.x=sx;obj.position.y=sy;return obj
 }
 function round(r,width,m,z){return mk(group,new T.TorusGeometry(r,width,8,164),m,z)}
 function disk(r,d,m,z){const o=mk(group,new T.CylinderGeometry(r,r,d,160),m,z);o.rotation.x=pi/2;return o}
 disk(2,.135,slate,-.05);round(2,.017,brass,.013);round(1.96,.006,brass,.014);round(2,.019,bronze,-.105);
 disk(1.03,.19,slate,.073);round(1.021,.011,brass,.166);round(.942,.004,bronze,.169);
 type('学生经历',0,.14,.303,cold);type('学习',0,-.25,.244,copper);
 const marks=[];
 for(let i=0;i<120;i++){
   const a=i*tau/120,u=Math.cos(a),v=Math.sin(a),len=i%5?.043:.088,w=i%5?.0026:.0042;
   for(let [r,d] of [[1.921,w],[1.921-len,w],[1.921-len,-w],[1.921,w],[1.921-len,-w],[1.921,-w]])marks.push(r*u-d*v,r*v+d*u,.026)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(marks,3));mk(group,g,new T.MeshBasicMaterial({color:0xb89967,side:T.DoubleSide}));
 const pointer=new T.Group();group.add(pointer);
 const marker=mk(pointer,new T.ConeGeometry(.057,.128,4),brass,.219);marker.position.y=1.13;
 const labels=['历惑','历思','历悟','历创'],words=['困惑','思考','领悟','创造'];
 for(let i=0;i<4;i++){
   const a=pi/2-i*pi/2,start=a-pi/4+.023,stop=a+pi/4-.023;
   const path=new T.Shape();path.absarc(0,0,1.79,start,stop,false);path.absarc(0,0,1.09,stop,start,true);path.closePath();
   const m=paint(0x2a4b5b,26);mat.push(m);
   const arc=mk(group,new T.ExtrudeGeometry(path,{depth:.103,bevelEnabled:true,bevelSegments:3,bevelSize:.014,bevelThickness:.016,curveSegments:54}),m,.027);
   arc.userData.part=i;hot.push(arc);
   const ui=new T.Group();group.add(ui);
   const x=1.45*Math.cos(a),y=1.45*Math.sin(a);
   const lab=type(labels[i],x,y+.099,.319,cold),def=type(words[i],x,y-.178,.191,copper);
   lab.userData.part=def.userData.part=i;tips.push([lab,def]);
 }
 let index=0,angle=0,target=0;
 const base=new T.Color(0x233e50).convertSRGBToLinear(),active=new T.Color(0x346885).convertSRGBToLinear();
 function setStep(i){index=i;let t=-i*pi/2;target=angle+Math.atan2(Math.sin(t-angle),Math.cos(t-angle))}
 function tick(t){
   const k=matchMedia('(prefers-reduced-motion:reduce)').matches?1:.19;
   angle+=(target-angle)*k;pointer.rotation.z=angle;
   hot.forEach((m,i)=>{
     m.position.z+=((index===i?.17:.027)-m.position.z)*k;
     mat[i].color.lerp(index===i?active:base,k);
     tips[i].forEach(o=>o.position.z=m.position.z+.128)
   })
 }
 return {group,setStep,tick}
};
