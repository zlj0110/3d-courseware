window.Workshop=(()=>{
 const get=s=>document.querySelector(s),wrap=get('#apparatus'),canvas=get('#gl'),back=get('#backup');
 const diagram=document.createElement('canvas');diagram.id='diagram';diagram.hidden=true;wrap.append(diagram);
 const init=()=>({lens:'convex',distance:20,lit:true,cutaway:false,frequency:440,amplitude:.65,noise:false});
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let state=init(),kind='',renderer,camera,scene,model,W=0,H=0,id=0,then=0,lastTouch=0,tilt=0,turn=0,zoom=1,drag=null,live=true,sound,osc,gain,active=false;
 const models={},reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const icon=k=>symbols[k]||'';
 function setup(){
  const T=THREE;
  const opts={alpha:true,antialias:true,depth:true,stencil:true,powerPreference:'high-performance'};
  const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!context)throw new Error('WebGL 不可用');
  renderer=new T.WebGLRenderer({canvas,context,...opts});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));scene=new T.Scene();camera=new T.PerspectiveCamera(27,1,.1,140);
  scene.add(new T.HemisphereLight(0xffffff,0x667e9c,1.25));
  const light=(c,p,x,y,z)=>{const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)};
  light(0xffffff,1.3,-5,6,6);light(0x76baff,1,4,2,-6);
 }
 function trace(){
  if(diagram.hidden||!kind||!wrap.clientWidth||!wrap.clientHeight)return;
  const w=Math.round(wrap.clientWidth*Math.min(devicePixelRatio,2)),h=Math.round(wrap.clientHeight*Math.min(devicePixelRatio,2));
  if(diagram.width!==w||diagram.height!==h){diagram.width=w;diagram.height=h}
  diagram.style.transform='scale('+zoom+')';
  drawLabFallback(diagram,kind,state,reduced?0:performance.now()/1000)
 }
 function fallback(){
  live=false;leader.hidden=true;canvas.hidden=true;back.hidden=false;wrap.classList.add('flat');document.body.classList.add('flatMode');
  diagram.hidden=kind==='tester'||(!active&&!get('.instrument'));back.hidden=!diagram.hidden;
  if(!diagram.hidden){trace();return}
  const w=kind==='tester'?(state.cutaway?(state.lit?'cut':'darkcut'):(state.lit?'on':'off')):kind==='scope'&&state.noise?'mixed':kind;
  if(back.dataset.w!==w){back.src=asset(w+'.webp');back.dataset.w=w}
  back.style.transform='scale('+zoom+')';
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(kind){fallback();sync()}});
 function resize(){
  if(!kind)return;if(!live){trace();return}
  const w=wrap.clientWidth,h=wrap.clientHeight;
  if(!w||!h)return;
  W=w;H=h;
  if(live&&renderer){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw(performance.now())}
 }
 new ResizeObserver(resize).observe(wrap);
 function draw(ms){
  if(!live||!kind||!W||!H||!model)return;
  const group=model.group,a=kind==='optics',b=kind==='tester',f=W/H,t=ms*.001;
  const idle=(!active&&!reduced&&ms-lastTouch>6000&&!drag)?Math.min((ms-lastTouch-6000)/1500,1)*Math.sin(.48*t)*.065:0;
  const base=a?Math.min(.92,f*.645):b?Math.min(1.24,f*.638):Math.min(1.01,f*.66);
  camera.position.set(a?3:1,b?2:a?3:1.55,14);camera.lookAt(0,0,0);
  group.rotation.set(tilt,turn+(a?-.37:b?-.08:-.16)+idle,b?.09:0,'YXZ');
  group.scale.setScalar(base*zoom);group.position.y=a?.23:0;
  model.update(reduced?0:t,state);
  renderer.render(scene,camera);annotate();
 }
 function animate(ms){
  if(!kind)return;if(!live){if(!diagram.hidden&&!reduced){id=requestAnimationFrame(animate);if(ms-then>48&&!document.hidden&&!get('#modal').open){trace();then=ms}}return}
  id=requestAnimationFrame(animate);
  if(document.hidden||get('#modal').open||!wrap.isConnected)return;
  if(!reduced&&ms-then>(drag?16:kind==='tester'?65:39)){then=ms;draw(ms)}
 }
 function resetView(){tilt=turn=0;zoom=1;lastTouch=performance.now();if(live)draw(lastTouch);else fallback()}
 function detach(){
  stopSound();cancelAnimationFrame(id);if(model&&scene)scene.remove(model.group);kind='';model=null;
  wrap.remove();W=H=0;drag=null;wrap.style.cursor='';
 }
 function mount(target,key){
  detach();kind=key;target.append(wrap);
  if(live){
   try{
    if(!renderer)setup();
    model=models[kind]||(models[kind]=({optics:makeOptics,tester:makeTester,scope:makeScope})[kind](THREE));
    scene.add(model.group);resize();id=requestAnimationFrame(animate)
   }catch(e){console.info('设备使用备用仪器图',e.message);fallback()}
  }else fallback();
  if(!live)id=requestAnimationFrame(animate);
  resetView();lastTouch=-10000;sync()
 }
// Project a model-space point onto the visible part of the bench.
 function project(x,y,z){
  const p=new THREE.Vector3(x,y,z).applyMatrix4(model.group.matrixWorld).project(camera);
  return [(p.x+1)*W/2,(1-p.y)*H/2]
 }
 function pick(e){
  if(!live||!model||!model.handles||(!active&&!get('#main .instrument')))return null;
  const r=wrap.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(kind==='optics'){
   const ray=new THREE.Raycaster();
   ray.setFromCamera(new THREE.Vector2(2*x/W-1,1-2*y/H),camera);
   if(ray.intersectObject(model.handles.screen).length){
    const a=project(-.8+.148*state.distance,.54,0),b=project(-.8+.148*(state.distance+1),.54,0);
    const dx=b[0]-a[0],dy=b[1]-a[1];
    if(dx*dx+dy*dy>1)return {key:'distance',dx,dy};
   }
  }else if(kind==='scope'){
   const face=new THREE.Vector3(0,0,1).transformDirection(model.group.matrixWorld);
   if(face.z<.24)return null;
   for(const [key,knob] of Object.entries(model.handles)){
    const a=project(knob.position.x,knob.position.y,1.46),b=project(knob.position.x+.48,knob.position.y,1.46);
    if(Math.hypot(a[0]-x,a[1]-y)<=Math.max(13,Math.abs(a[0]-b[0])))return {key}
   }
  }
  return null
 }
 const labels=[[-3.85,-1,'金属笔尖'],[-.07,1,'高阻值电阻'],[1.72,-1,'氖管'],[3.4,1,'弹簧']];
 const leader=document.createElement('div');leader.id='leader';leader.hidden=true;
 for(const [x,d,text] of labels){
  const el=document.createElement('div');el.innerHTML='<span>'+text+'</span>';el.className=d===1?'below':'above';leader.appendChild(el)
 }
 wrap.append(leader);
 function annotate(){
  const on=live&&kind==='tester'&&state.cutaway&&W>=480&&H>200;
  leader.hidden=!on;if(!on)return;
  const a=project(-4.6,0,0),b=project(4.6,0,0);
  if(Math.abs(a[0]-b[0])<360){leader.hidden=true;return}
  labels.forEach(([x,d],i)=>{
   const [u,v]=project(i===0?-4.47:x,0,0),el=leader.children[i],h=Math.max(44,Math.min(H*.26,120)),m=Math.min(W-60,Math.max(60,u));
   el.hidden=u<0||u>W||v<5||v>H-5||(d<0?v-h<27:v+h>H-27);
   el.style.cssText='left:'+u+'px;top:'+v+'px;height:'+h+'px;--dx:'+(m-u)+'px'
  })
 }
 wrap.onpointerdown=e=>{
  if(e.button!==0||!live||drag)return;
  const h=pick(e);wrap.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,turn,tilt,id:e.pointerId,h,start:h&&state[h.key]};lastTouch=performance.now()
 };
 wrap.onpointermove=e=>{
  if(!drag){
   const h=pick(e);wrap.style.cursor=h?(h.key==='distance'?'ew-resize':'ns-resize'):'';
   return
  }
  if(drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y,h=drag.h;lastTouch=performance.now();
  if(h){
   if(h.key==='distance')state.distance=clamp(Math.round(2*(drag.start+(x*h.dx+y*h.dy)/(h.dx*h.dx+h.dy)))/2,10,35);
   if(h.key==='frequency')state.frequency=clamp(Math.round((drag.start-y*4)/5)*5,110,880);
   if(h.key==='amplitude')state.amplitude=clamp(Math.round(20*(drag.start-y*.005))/20,.1,1);
   sync()
  }else{turn=drag.turn+x*.01;tilt=clamp(drag.tilt+y*.008,-1.2,1.2);draw(lastTouch)}
 };
 wrap.onlostpointercapture=()=>{drag=null;wrap.style.cursor=''};
  function magnify(d){zoom=clamp(zoom+d,.62,1.85);if(live)draw(performance.now());else fallback()}
 wrap.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();magnify(-Math.sign(e.deltaY)*.08)},{passive:false});
 function tune(){
  if(!osc)return;
  if(state.noise)osc.setPeriodicWave(sound.createPeriodicWave(new Float32Array(6),Float32Array.from([0,1,.42,.25,0,.13])));
  else osc.type='sine';
  osc.frequency.setTargetAtTime(state.frequency,sound.currentTime,.025);
  gain.gain.setTargetAtTime(.045*state.amplitude,sound.currentTime,.02)
 }
 function stopSound(){
  if(osc){gain.gain.setTargetAtTime(0,sound.currentTime,.008);osc.stop(sound.currentTime+.055);osc=null}
  document.querySelectorAll('[data-act="audio"]').forEach(e=>e.innerHTML=icon('volume')+'试听')
 }
 function play(){
  if(osc){stopSound();return}
  try{
   sound=sound||new AudioContext();sound.resume();osc=sound.createOscillator();gain=sound.createGain();
   gain.gain.value=0;osc.connect(gain);gain.connect(sound.destination);tune();osc.start();
   get('[data-act="audio"]').innerHTML=icon('volume-off')+'停止试听'
  }catch(e){stopSound();get('[data-act="audio"]').textContent='当前设备无法试听'}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()});
 const btn=(name,label)=>'<button data-act="'+name+'">'+label+'</button>';
 const slide=(key,title,min,max,step)=>'<label class="slide"><span>'+title+'<b data-value="'+key+'"></b></span><input aria-label="'+title+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-param="'+key+'"></label>';
 const toggles=(...items)=>'<div class="toggles">'+items.map(e=>btn(...e)).join('')+'</div>';
 function controls(k){
  return '<div class="instruments">'+(k==='optics'?toggles(['convex','凸透镜'],['concave','凹透镜'])+slide('distance','镜屏距离',10,35,.5)+btn('focus','回到焦点'):
   k==='tester'?toggles(['normal','外观'],['cut','内部结构'])+toggles(['lit','氖管亮'],['dark','氖管灭']):
   toggles(['sine','正弦波'],['mix','复合波'])+slide('frequency','频率',110,880,5)+slide('amplitude','相对振幅',.1,1,.05)+btn('audio',icon('volume')+'试听'))+
   '</div><div class="reading" aria-live="polite"></div>'
 }
 function sync(){
  if(!kind)return;
  if(!live)fallback();else draw(performance.now());
  const s=state,ui=active?get('#bench'):get('#main');
  const choices=[s.lens,s.cutaway?'cut':'normal',s.lit?'lit':'dark',s.noise?'mix':'sine'];
  ui.querySelectorAll('.toggles button').forEach(b=>b.setAttribute('aria-pressed',choices.includes(b.dataset.act)));
  ui.querySelectorAll('[data-param]').forEach(el=>{
   const key=el.dataset.param;el.value=s[key];
   ui.querySelector('[data-value="'+key+'"]').textContent=key==='distance'?s[key]+' cm':key==='frequency'?s[key]+' Hz':s[key].toFixed(2);
  });
  const read=ui.querySelector('.reading');
  if(read)read.textContent=kind==='optics'?(s.lens==='concave'?'凹透镜使平行光发散，屏上没有会聚点。':s.distance===20?'光屏在焦点处，光斑最小、最亮。':s.distance<20?'光屏在焦点前，光束仍在会聚。':'光屏在焦点后，光束重新发散。'):
   kind==='tester'?(s.cutaway?'笔尖金属体 → 高阻值电阻 → 氖管 → 弹簧 → 笔尾金属体':'氖管'+(s.lit?'发光，提示可能带电。':'不亮，不能据此判断安全。')):
   '合成信号示意 · 横向 10 ms 内约 '+(s.frequency/100).toFixed(2)+' 个周期，不采集现场声音。';
  if(!live&&read&&kind!=='tester')read.textContent+='（当前设备使用二维动态示意）';
  if(osc)tune()
 }
 function enter(k){
  active=true;
  document.body.classList.add('working');get('#bench').hidden=false;
  get('#main').hidden=true;
  document.querySelectorAll('[data-model]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.model===k));
  get('#labCaption').innerHTML='<span>'+({optics:(live?'拖动光屏调距，拖动其他位置旋转。':'移动滑块调距。')+'凸透镜焦距 20 cm，请勿对日直视或聚光引火。',tester:'氖管式验电笔 · 仅限模拟，严禁学生接触市电或自行改装。',scope:(live?'上下拖动右上方两枚旋钮调节频率和振幅。':'移动滑块调节频率和振幅。')+'切换波形，比较听感。'})[k]+'</span><div class="viewTools">'+btn('out',icon('zoom-out'))+btn('in',icon('zoom-in'))+btn('home',icon('refresh')+'复位')+'</div>';
  get('[data-act="out"]').setAttribute('aria-label','缩小');get('[data-act="in"]').setAttribute('aria-label','放大');
  get('#labControls').innerHTML=controls(k);
  mount(get('#work'),k);get('#bench').scrollTop=0
 }
 function leave(){
  active=false;detach();get('#bench').hidden=true;get('#main').hidden=false;get('#labControls').innerHTML='';document.body.classList.remove('working');
  const area=get('#main .modelArea');if(area)mount(area,area.dataset.device)
 }
 document.addEventListener('input',e=>{if(e.target.dataset.param){state[e.target.dataset.param]=+e.target.value;sync()}});
 document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const a=t.dataset.act,k=t.dataset.model||t.dataset.lab;
  if(k){enter(k);return}
  if(!a)return;
  if(a==='in'||a==='out'){magnify(a==='in'?.12:-.12);return}
  if(a==='home'){state=init();stopSound();resetView()}
  if(a==='audio'){play();return}
  if(a==='convex'||a==='concave')state.lens=a;
  if(a==='focus'){state.lens='convex';state.distance=20}
  if(a==='cut'||a==='normal')state.cutaway=a==='cut';
  if(a==='lit'||a==='dark')state.lit=a==='lit';
  if(a==='sine'||a==='mix')state.noise=a==='mix';
  sync()
 });
 return {mount,detach,controls,enter,leave,stopSound,get active(){return active},get key(){return kind}}
})();