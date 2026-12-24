/* 画室中的每一件作品都是有厚度的独立画框。纹理按需载入，只保留镜头附近的作品。 */
window.makeExhibit=function(T,scene,cam,invalidate){
 const $=s=>document.querySelector(s), el=$('#painting'), group=new T.Group(), cast=new T.Raycaster();
 scene.add(group);group.visible=false;
 const ord=[1,7,8,9,10,11,12,13,21,22,24,23,27,28,30,31,32,37,33,34,35,36,42,38,41,39,40,46,45,44,43,47,48,49,50,51,52,53,54,55,56,57,58,59];
 let all=[],base=0,pos=0,finger=null,dragging=false,want=0,frameID=0;
 const mod=n=>((n%all.length)+all.length)%all.length;
 function record(){
  all=ord.map(id=>{
    const page=book.findIndex(q=>q?.photos?.includes(id)),q=book[page],k=q.photos.indexOf(id);
    const title=(q.cap?.[k]||(page===12?q.lines[k][0]:page===8?q.lines[k][2]:page===14?'鼓乐现场':q.title)).replace(/<w?br>/g,'');
    return {id,page,k,title}
  });
 }
 const cube=new T.BoxGeometry(1,1,1),board=new T.PlaneGeometry(1,1);
 const edge=new T.MeshStandardMaterial({color:0x936940,roughness:.56,metalness:.1});
 const paper=new T.MeshBasicMaterial({color:0xfffaeb});
 const plan=new Map();
 function build(i){
  const a=all[i],frame=new T.Group();group.add(frame);
  const art=new T.MeshBasicMaterial({color:0xffffff}),mat=new T.Mesh(cube,paper),outline=new T.Mesh(cube,edge),pic=new T.Mesh(board,art);
  frame.add(outline,mat,pic);
  pic.position.z=.092;mat.position.z=.047;frame.userData.index=i;
  const o={frame,art,ratio:1.5};plan.set(i,o);
  const img=new Image();
  img.onload=()=>{
   if(plan.get(i)!==o)return;
   const can=document.createElement('canvas'),s=Math.min(1,1340/Math.max(img.width,img.height));
   can.width=Math.round(img.width*s);can.height=Math.round(img.height*s);
   const c=can.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(img,0,0,can.width,can.height);
   const map=new T.CanvasTexture(can);map.encoding=T.sRGBEncoding;map.anisotropy=4;
   art.map=map;art.needsUpdate=true;
   o.ratio=img.width/img.height;invalidate()
  };
  img.src=srcFor('p'+a.id+'.webp');
  return o
 }
 function arrange(x){
  const phone=cam.aspect<1.09,sc=phone?Math.min(1,cam.aspect*1.39):Math.min(cam.aspect/1.78,1.18);
  const iw=phone?4.27:5.82,ih=phone?5.04:3.60;
  let c=Math.round(x),stay=new Set();
  for(let z=c-3;z<=c+3;z++){
   let i=mod(z),d=z-x,dist=Math.abs(d);
   stay.add(i);
   let {frame,ratio}=plan.get(i)||build(i);
   const width=Math.min(iw,ih*ratio),height=width/ratio;
   frame.children[0].scale.set(width+.31,height+.31,.12);
   frame.children[1].scale.set(width+.236,height+.236,.07);
   frame.children[2].scale.set(width,height,1);
   const a=Math.min(2.63,dist*1.09);
   frame.position.set(Math.sign(d)*(iw+.24)*(.61*Math.sin(a)+.36*dist)*sc,(phone?.11:.035)+.2*Math.sin(Math.min(2*dist,3.14)),.46-sc*3.36*(1-Math.cos(a)));
   frame.rotation.y=-Math.sign(d)*Math.min(1,dist)*.74;
   frame.scale.setScalar(sc);
   frame.visible=dist<2.57
  }
  for(const [i,o] of plan)if(!stay.has(i)){group.remove(o.frame);o.art.map?.dispose();o.art.dispose();plan.delete(i)}
 }
 function title(){
  let a=all[mod(base)];$('#artLabel').textContent=a.title;$('#artJump').textContent='前往第 '+a.page+' 页';$('#artCount').textContent=String(mod(base)+1).padStart(2,'0')+' / '+all.length
 }
 function select(p,id){
  if(!all.length)record();
  let q=all.findIndex(x=>x.id===id);if(q<0)q=all.findIndex(x=>x.page>=p&&x.page!==1);
  pos=base=want=q<0?0:q;group.visible=true;arrange(base);title();invalidate()
 }
 function leave(){
  group.visible=false;finger=null;dragging=false;
  for(const o of plan.values()){group.remove(o.frame);o.art.map?.dispose();o.art.dispose()}
  plan.clear()
 }
 function spin(d){if(!group.visible)return;base+=d;want=base;title();invalidate()}
 function jump(){if(!group.visible)return;const a=all[mod(base)];window.dispatchEvent(new CustomEvent('viewart',{detail:a}))}
 el.addEventListener('pointerdown',e=>{
   if(!group.visible||!e.isPrimary)return;
   dragging=false;el.setPointerCapture(e.pointerId);
   finger={x:e.clientX,y:e.clientY,pos}
 });
 el.addEventListener('pointermove',e=>{
   if(!finger||!e.isPrimary)return;
   let x=e.clientX-finger.x;if(Math.abs(x)>6)dragging=true;
   if(dragging){want=finger.pos-x/Math.min(innerWidth*.54,innerHeight*.55);base=Math.round(want);title();invalidate()}
 });
 el.addEventListener('pointerup',e=>{
   if(!finger||!e.isPrimary)return;
   const dx=finger.x-e.clientX;
   if(dragging||Math.abs(dx)>9){
    if(Math.abs(dx)>28&&base===Math.round(finger.pos))base+=Math.sign(dx);
    spin(0)
   }else{
    cast.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
    const hit=cast.intersectObjects(group.children.filter(x=>x.visible),true)[0];
    if(hit){const k=hit.object.parent.userData.index,delta=mod(k-base+all.length/2)-all.length/2;if(!delta)jump();else spin(delta)}
   }
   finger=null;dragging=false
 });
 el.addEventListener('pointercancel',()=>{if(group.visible){spin(0);dragging=false;finger=null}});
 $('#artPrev').onclick=()=>spin(-1);$('#artNext').onclick=()=>spin(1);$('#artJump').onclick=jump;
 document.addEventListener('keydown',e=>{if(!group.visible)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();spin(e.key==='ArrowLeft'?-1:1)}});
 return {select,leave,get active(){return group.visible},get moving(){return Math.abs(pos-want)>.0001},draw(dt,reduced){if(!group.visible)return;pos+=((reduced||Math.abs(pos-want)<.001)?1:1-Math.exp(-dt*(dragging?20:8)))*(want-pos);arrange(pos)}}
};