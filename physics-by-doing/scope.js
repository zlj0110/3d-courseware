/* 双通道示波器模型。10 格时间轴，每格 1 ms；归一化幅度 A；复合波保持与正弦相同的峰值。 */
window.makeScope=function(T){
 'use strict';
 const group=new T.Group(),pi=Math.PI,tau=2*pi;
 group.name='双通道数字示波器';
 const rubber=coating(0x111922),graph=coating(0x1e2c3a),body=coating(0x34455b),case2=coating(0x263646),
 dark=coating(0x080e15),slate=coating(0x43596c),white=plain(0xd0deee),orange=coating(0xe96e14),blue=coating(0x0ba797),lit=plain(0x55fff2),warm=plain(0xff9245);
 function coating(c){return new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear().multiplyScalar(.68),roughness:.44,metalness:.09})}
 function plain(c){return new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear()})}
 const metal=new T.ShaderMaterial({
  vertexShader:'varying vec3 N,P;void main(){N=normalMatrix*normal;P=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(P,1.);}',
  fragmentShader:[
   'varying vec3 N,P;void main(){vec3 n=normalize(N);vec3 v=normalize(-P),e=reflect(-v,n);',
   'float z=dot(e,normalize(vec3(.31,.83,.29)));',
   'float a=.077+.44*smoothstep(-.15,.62,z)+.21*(1.-smoothstep(-.89,-.34,z));',
   'a+=.79*(1.-smoothstep(.025,.096,abs(z-.68)))+.55*(1.-smoothstep(.026,.078,abs(z+.47)));',
   'a+=.31*pow(1.-max(0.,dot(v,n)),4.);gl_FragColor=vec4(vec3(.81,.9,.99)*a,1.);',
   '#include <encodings_fragment>','}'].join('\n')
 });
 function mesh(geo,mat,x=0,y=0,z=0,parent=group){
  let m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 function softbox(w,h,d,r,b,mat,x,y,z,parent=group){
  let s=new T.Shape(),a=w/2-b,c=h/2-b;
  r=Math.max(.001,Math.min(r,a,c));
  s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,-c+r);s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);
  s.lineTo(-a+r,c);s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,-c+r);s.quadraticCurveTo(-a,-c,-a+r,-c);
  const geo=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:6});
  return mesh(geo,mat,x,y,z-d/2+b,parent)
 }
 function cyl(x,y,z,r,h,mat,parent=group,seg=48,ratio=1){
  const g=new T.CylinderGeometry(r*ratio,r,h,seg);g.rotateX(pi/2);return mesh(g,mat,x,y,z,parent)
 }
 function tor(x,y,z,r,t,mat,parent=group){return mesh(new T.TorusGeometry(r,t,8,56),mat,x,y,z,parent)}
 function copies(geo,mat,n,fn,parent=group){
  const m=new T.InstancedMesh(geo,mat,n),dummy=new T.Object3D();
  for(let i=0;i<n;i++){dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);fn(i,dummy);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}
  parent.add(m);return m
 }
 function texture(width,height){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;map.anisotropy=4;
  return [ctx,map];
 }
 function drawLabel(c,text,x,y,size,color='#e3eef8',weight=600,align='center',family='Arial'){
  c.font=weight+' '+size+'px '+family+', "Microsoft YaHei", sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);
 }
 function line(c,x,y,u,v,color,wd=1){
  c.beginPath();c.strokeStyle=color;c.lineWidth=wd;c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function round(c,x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();
  c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill();
 }
 // Powder-coated chassis and protective bumpers.
 softbox(7.63,4.13,2.12,.29,.09,body,0,0,-.03);
 softbox(7.7,4.175,.11,.3,.02,rubber,0,0,.71);
 softbox(7.85,4.22,.35,.27,.055,case2,0,0,.906);
 softbox(7.64,4.14,.1,.25,.024,body,0,0,1.055);
 softbox(7.55,4.06,.048,.25,.015,graph,0,0,1.095);
 for(let side of [-1,1]){
  softbox(.33,4.25,2.29,.13,.062,rubber,side*3.87,0,-.029);
  softbox(.28,3.74,2.35,.102,.07,case2,side*3.927,.035,-.026);
  softbox(.09,1.22,.084,.033,.016,side<0?orange:graph,side*3.925,-.91,1.168);
  for(let j of [-1,1]){
   softbox(.51,.218,.61,.04,.04,rubber,side*3.155,-2.15,j*.729);
   softbox(.365,.135,.477,.025,.02,dark,side*3.155,-2.23,j*.729)
  }
  copies(new T.BoxGeometry(.018,.067,1.28),dark,19,(i,d)=>d.position.set(side*4.071,-.88+i*.124,-.112));
  copies(new T.BoxGeometry(.067,.014,1.02),dark,14,(i,d)=>d.position.set(side*(.49+i*.13),2.038,-.273));
  softbox(.405,.145,.67,.047,.03,rubber,side*2.377,2.095,-.24)
 }
 softbox(4.72,.164,.499,.081,.035,dark,0,2.142,-.241);
 softbox(3.35,.087,.419,.03,.018,case2,0,2.229,-.241);
 // Inset screen with machined bezel.
 const sx=-1.256,sy=.155;
 softbox(4.855,3.26,.153,.14,.044,case2,sx,sy,1.158);
 softbox(4.765,3.167,.126,.127,.035,dark,sx,sy,1.212);
 softbox(4.646,3.058,.037,.076,.008,plain(0x091722),sx,sy,1.274);
 const [screen,map]=texture(1024,666);
 map.minFilter=T.LinearFilter;map.generateMipmaps=false;
 const display=mesh(new T.PlaneGeometry(4.549,2.956),new T.MeshBasicMaterial({map}),sx,sy,1.297);display.name='合成波形 · 10 ms';
 const [plot]=texture(1024,666);
 {
  let c=plot,g=c.createLinearGradient(0,0,180,666);
  g.addColorStop(0,'#0c2432');g.addColorStop(.5,'#04121b');g.addColorStop(1,'#0b1b28');c.fillStyle=g;c.fillRect(0,0,1024,666);
  g=c.createLinearGradient(0,0,880,370);g.addColorStop(0,'#31506b52');g.addColorStop(.82,'#17334800');c.fillStyle=g;c.fillRect(0,0,1024,666);
  round(c,0,0,1024,66,10,'#172e3f');round(c,13,12,113,42,7,'#38efdc');drawLabel(c,'CH 1',70,34,29,'#072b30',800);
  drawLabel(c,'AC',178,34,29,'#65f8e0',700);
  drawLabel(c,'1 ms / div',451,34,28,'#c2deeb',500);
  drawLabel(c,'模拟信号',993,34,27,'#e0eef7',600,'right');
  c.fillStyle='#68f2bc';c.beginPath();c.arc(831,33,7,0,tau);c.fill();
  let L=42,Y=92,W=940,H=475;
  for(let i=0;i<=50;i++)line(c,L+W*i/50,Y,L+W*i/50,Y+H,i%5?'#18415360':'#376375c8',i%5?1:1.7);
  for(let j=0;j<=40;j++)line(c,L,Y+H*j/40,L+W,Y+H*j/40,j%5?'#18415360':'#376375c8',j%5?1:1.7);
  line(c,L,Y+H*.5,L+W,Y+H*.5,'#7198a8',1.8);line(c,L+W*.5,Y,L+W*.5,Y+H,'#7198a8',1.9);
  for(let i=0;i<=50;i++)line(c,L+W*i/50,Y+H*.5-6,L+W*i/50,Y+H*.5+6,'#87aabe',1.8);
  for(let i=0;i<=40;i++)line(c,506,Y+H*i/40,518,Y+H*i/40,'#87aabe',1.6);
  c.fillStyle='#4ef4df';c.beginPath();c.moveTo(11,315);c.lineTo(34,329);c.lineTo(11,344);c.fill();
  c.fillStyle='#ffac61';c.beginPath();c.moveTo(500,76);c.lineTo(512,96);c.lineTo(524,76);c.fill();
  line(c,0,590,1024,590,'#2d5568',2);
  drawLabel(c,'f',31,628,37,'#7ea6b7');drawLabel(c,'A',390,628,33,'#7ea6b7')
 }
 // Knobs and pointer markings are anchored to the secondary control panel.
 const [labels,legend]=texture(2000,1050),P=labels;
 const lab=(s,x,y,size=.103,color='#c1d4e8',weight=600,align='center')=>drawLabel(P,s,(4+x)*250,(2.1-y)*250,size*250,color,weight,align);
 const ln=(x,y,u,v,color='#426074',wd=2)=>line(P,(x+4)*250,(2.1-y)*250,(u+4)*250,(2.1-v)*250,color,wd);
 const disk=(x,y,r,c)=>{P.fillStyle=c;P.beginPath();P.arc((x+4)*250,(2.1-y)*250,r*250,0,tau);P.fill()};
 lab('DSO',-3.58,1.907,.16,'#7ef6eb',800,'left');
 lab('DIGITAL   OSCILLOSCOPE',-3.143,1.908,.112,'#d5e0ee',600,'left');
 lab('TWO CHANNEL',1.08,1.914,.09,'#adc4d0',600,'right');
 lab('HORIZONTAL',1.852,1.761,.107,'#ffb870',700);lab('VERTICAL',3.069,1.761,.107,'#7df3e5',700);
 const tick=(x,y,r,m=26)=>{
  for(let i=0;i<=m;i++){
   const a=pi*(1.278-i*1.556/m),cx=Math.cos(a),cy=Math.sin(a),o=r+(i%5?.028:.058);
   ln(x+r*cx,y+r*cy,x+o*cx,y+o*cy,'#afc6d5',i%5?1.8:3.2)
  }
 };
 function knob(x,y,r,m,label,shade){
  tick(x,y,r+.057);cyl(x,y,1.173,r+.027,.097,dark);
  const g=new T.Group();g.position.set(x,y,1.217);group.add(g);
  cyl(0,0,.054,r,.16,graph,g);
  copies(new T.BoxGeometry(.018,.023,.14),slate,Math.round(r*98),(i,d)=>{
   const a=tau*i/Math.round(r*98);d.position.set(r*Math.cos(a),r*Math.sin(a),.051);d.rotation.z=a;
  },g);
  cyl(0,0,.17,r,.087,shade?slate:metal,g,52,.892);
  tor(0,0,.2,r*.877,.017,m,g);cyl(0,0,.219,r*.83,.049,case2,g,46,.92);
  cyl(0,0,.244,r*.705,.012,graph,g);
  mesh(new T.BoxGeometry(.028,.116,.014),m,0,r*.615,.257,g);
  if(label)lab(label,x,y-r-.161,.099,'#b1cbdb');
  return g
 }
 const freq=knob(1.864,1.08,.362,warm,'FREQ',false), amp=knob(3.06,1.08,.362,lit,'AMPL',false);
 ln(1.378,.452,3.544,.452);
 knob(1.688,-.009,.189,white,'POS',true).rotation.z=.97;
 knob(2.459,-.009,.189,white,'LEVEL',true).rotation.z=-.33;
 knob(3.216,-.009,.189,white,'POS',true).rotation.z=-.94;
 for(let i=0;i<3;i++){
  const x=1.694+i*.762;
  softbox(.575,.282,.12,.055,.025,rubber,x,-.657,1.177);
  softbox(.517,.215,.116,.052,.021,[blue,slate,orange][i],x,-.657,1.237);
  lab(['RUN','AUTO','STOP'][i],x,-.913,.091,'#d6e5ef')
 }
 ln(1.368,-1.068,3.55,-1.068);
 // Circular input terminals with collars, locking posts and recessed centers.
 for(let i=0;i<2;i++){
  const x=i?3.037:1.86,y=-1.504,m=i?orange:blue;
  lab(i?'CH 2':'CH 1',x,-1.897,.112,i?'#ffc479':'#85ffed',780);
  cyl(x,y,1.164,.297,.086,rubber);tor(x,y,1.199,.254,.042,m);
  cyl(x,y,1.241,.212,.114,metal,group,6);
  cyl(x,y,1.34,.172,.142,metal);
  tor(x,y,1.426,.163,.017,metal);
  cyl(x,y,1.419,.147,.018,dark);cyl(x,y,1.429,.085,.012,white);
  cyl(x,y,1.438,.051,.011,orange);cyl(x,y,1.444,.03,.01,dark);
  mesh(new T.BoxGeometry(.437,.047,.056),metal,x,y,1.327)
 }
 // Bottom instrument controls and low-profile rubber feet.
 lab('POWER',-3.326,-1.943,.083);
 cyl(-3.33,-1.702,1.164,.161,.078,dark);tor(-3.33,-1.702,1.216,.122,.014,lit);cyl(-3.33,-1.702,1.219,.108,.031,graph);
 for(let i=0;i<5;i++){
  let x=-2.577+i*.833;
  lab(['MENU','MEASURE','SCALE','MATH','DISPLAY'][i],x,-1.936,.081);
  softbox(.654,.231,.11,.038,.029,dark,x,-1.692,1.164);
  softbox(.592,.182,.103,.036,.018,i===2?blue:slate,x,-1.685,1.204);
 }
 // Recessed case screws
 for(let x of [-3.693,3.69])for(let y of [-1.823,1.818]){
  cyl(x,y,1.135,.058,.025,metal);cyl(x,y,1.151,.027,.021,dark,group,6)
 }
 legend.needsUpdate=true;
 mesh(new T.PlaneGeometry(8,4.2),new T.MeshBasicMaterial({map:legend,transparent:true,depthWrite:false}),0,0,1.127);
 let key='',last=-1;
 function update(t=0,state={}){
  const hz=Math.min(880,Math.max(110,Number(state.frequency)||440)),amp0=Math.min(1,Math.max(.1,Number(state.amplitude)||.55)),noise=!!state.noise;
  let id=hz+'-'+amp0+'-'+noise;
  if(key===id&&t>=last&&t-last<.05)return;
  key=id;last=t;
  freq.rotation.z=2.32-(hz-110)*4.64/770;amp.rotation.z=2.32-(amp0-.1)*4.64/.9;
  const c=screen,L=42,Y=329.5,W=940;
  c.drawImage(plot.canvas,0,0);
  c.save();c.beginPath();c.rect(L,91,W,477);c.clip();
  const phase=t*tau*.62;
  function wave(i){
   let a=i/W*hz*.010*tau-phase;
   return Y-226*amp0*(noise?(Math.sin(a)+.42*Math.sin(2*a)+.25*Math.sin(3*a)+.13*Math.sin(5*a))/1.229287091:Math.sin(a))
  }
  c.lineCap='round';c.lineJoin='round';c.beginPath();
  for(let i=0;i<=W;i++)c.lineTo(L+i,wave(i));
  c.strokeStyle='#00ceb566';c.lineWidth=15;c.stroke();c.strokeStyle='#00f6c8ac';c.lineWidth=8;c.stroke();c.strokeStyle='#96fff5';c.lineWidth=3.9;c.stroke();
  const x=(t*.77%1)*W,y=wave(x);
  const halo=c.createRadialGradient(x+L,y,1,x+L,y,32);halo.addColorStop(0,'#c1ffee');halo.addColorStop(.19,'#20fddcb0');halo.addColorStop(1,'#14fbe200');
  c.fillStyle=halo;c.fillRect(x+L-32,y-32,64,64);c.restore();
  drawLabel(c,Math.round(hz)+' Hz',70,626,42,'#68fae1',700,'left');
  drawLabel(c,amp0.toFixed(2),436,626,42,'#68fae1',700,'left');
  drawLabel(c,noise?'复合波':'正弦波',986,626,33,'#ffba72',600,'right');
  map.needsUpdate=true;
 }
 update();
 return {group,update,handles:{frequency:freq,amplitude:amp}}
};