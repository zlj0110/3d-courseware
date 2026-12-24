(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),main=$('#main'),box=$('#modal'),pane=$('#pane'),panel=$('#fontBox');
const icon=k=>symbols[k]||'',two=n=>String(n).padStart(2,'0');
let n=1,mode='',picIndex=0,film='',size=100,touch=null,currentZoom=1;
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
$('#school img').src=asset('school.webp');
$('#chapters').innerHTML=Report.anchors.map(([t,s])=>'<button data-jump="'+t+'">'+s+'</button>').join('');
function fontsize(v){
 size=Math.min(160,Math.max(100,+v||100));
 document.documentElement.style.setProperty('--size',size/100);
 document.body.classList.toggle('large',size>=135);document.body.classList.toggle('bigger',size>=120);
 $('#range').value=size;$('#viewSize').textContent=size+'%';
 all('[data-set]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.set===size));
 try{localStorage.setItem('physics-report-font',size)}catch{}
}
try{size=localStorage.getItem('physics-report-font')||100}catch{}
fontsize(size);
function setPanel(s){panel.hidden=!s;$('#type').setAttribute('aria-expanded',s)}
$('#range').oninput=e=>fontsize(e.target.value);
$('#type').onclick=()=>setPanel(panel.hidden);
$('#hideType').onclick=()=>setPanel(false);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#fontBox,#type'))setPanel(false)});
function clean(){
 let v=pane.querySelector('video');
 if(v){v.pause();v.removeAttribute('src');v.load()}
 if(film.startsWith('blob:'))URL.revokeObjectURL(film);film='';pane.replaceChildren();
}
function close(){
 if(box.open)box.close();clean();mode=''
}
function show(name,title,html){
 Workshop.stopSound();setPanel(false);clean();mode=name;box.className=name;$('#modalTitle').textContent=title;pane.innerHTML=html;
 if(!box.open)box.showModal();pane.scrollTop=0
}
box.oncancel=e=>{e.preventDefault();close()};box.onclick=e=>{if(e.target===box&&(!e.target.getBoundingClientRect().width||e.clientX<box.getBoundingClientRect().left||e.clientX>box.getBoundingClientRect().right||e.clientY<box.getBoundingClientRect().top||e.clientY>box.getBoundingClientRect().bottom))close()};
$('#close').onclick=close;
function notes(){
 show('speech','本页讲稿 · '+two(n),'<h3>'+deck[n].title+'</h3>'+deck[n].note.map(i=>'<p>'+notesText[i]+'</p>').join('')+(Report.safe[n]?'<p class="caution">'+Report.safe[n]+'</p>':''))
}
function menu(){
 let items=deck.slice(1).map(({title},i)=>'<button data-jump="'+(i+1)+'" aria-current="'+(i+1===n)+'"><b>'+two(i+1)+'</b>'+title+'</button>').join('');
 show('toc','报告目录','<div class="tocGrid">'+items+'</div>');pane.querySelector('[aria-current="true"]').scrollIntoView({block:'center'})
}
function navPic(d){const a=deck[n].items.length;media((picIndex+d+a)%a)}
function pictureZoom(z){
 const img=$('#viewer img');if(!img)return;
 currentZoom=Math.max(1,Math.min(4,z));
 img.classList.toggle('zoomed',currentZoom>1);
 img.style.width=currentZoom===1?'':(currentZoom-1)*100+'%';
 const vp=img.closest('#viewer');if(n===33&&z>1)vp.scrollTop=img.clientHeight*.18;else vp.scrollTo({left:0,top:0});
 $('#zoomPic').innerHTML=icon(currentZoom===1?'zoom-in':'zoom-out')+(currentZoom===1?'放大':'适应');
 $('#zoomMore').hidden=currentZoom===1||currentZoom>=4
}
function media(i){
 const items=deck[n].items,[id,v]=items[i];picIndex=i;currentZoom=1;
 const buttons='<button id="zoomPic">'+icon('zoom-in')+'放大</button><button id="zoomMore" hidden aria-label="继续放大">'+icon('plus')+'</button>';
 const arrows=items.length>1?'<button id="beforePic" aria-label="上一个">'+icon('arrow-left')+'</button><b>'+two(i+1)+' / '+two(items.length)+'</b><button id="afterPic" aria-label="下一个">'+icon('arrow-right')+'</button>':'';
 show('lightbox',deck[n].title,'<div id="viewer">'+(v?'<video controls playsinline preload="auto" controlslist="nodownload" aria-label="实验录像"></video>':'<img alt="原图 '+(i+1)+'">')+'</div><div class="mediaNav">'+(Report.safe[n]?'<span>'+Report.safe[n]+'</span>':'')+(v?'':buttons)+arrows+'</div>');
 if(items.length>1){$('#beforePic').onclick=()=>navPic(-1);$('#afterPic').onclick=()=>navPic(1)}
 if(v){
  let el=$('#viewer video');el.poster=asset('p'+id+'.webp');film=asset('v'+v+'.mp4');el.src=film;el.volume=.72;el.play().catch(()=>{});
 }else{
  const el=$('#viewer img');el.src=asset('p'+id+'.webp');el.onclick=$('#zoomPic').onclick=()=>pictureZoom(currentZoom===1?2:1);$('#zoomMore').onclick=()=>pictureZoom(currentZoom+.5);
  if(n===29||n===33)pictureZoom(2);
  if(n===33)el.decode().then(()=>{if(el.isConnected&&currentZoom===2)$('#viewer').scrollTop=el.clientHeight*.18}).catch(()=>{})
 }
}
function render(target){
 n=Math.min(deck.length-1,Math.max(1,Math.round(+target||1)));
 close();setPanel(false);if(Workshop.active)Workshop.leave();Workshop.detach();
 document.body.dataset.page=n;
 main.innerHTML=Report.page(n);main.scrollTop=0;
 const area=main.querySelector('.modelArea');
 if(area)Workshop.mount(area,area.dataset.device);
 $('#count b').textContent=two(n);$('#prev').disabled=n===1;$('#next').disabled=n===deck.length-1;
 $('#rail').style.width=(100*n/(deck.length-1))+'%';
 all('#chapters button').forEach(b=>b.setAttribute('aria-current',Report.section(n)[0]===+b.dataset.jump));
 if(location.hash!=='#'+n)try{history.replaceState(null,'','#'+n)}catch{}
}
function defaultKind(){return Workshop.key||([14,16].includes(n)?'tester':[18,19,32].includes(n)?'scope':'optics')}
$('#lab').onclick=()=>{if(Workshop.active)Workshop.leave();else Workshop.enter(defaultKind())};
$('#leave').onclick=()=>Workshop.leave();
$('#prev').onclick=()=>render(n-1);$('#next').onclick=()=>render(n+1);$('#notes').onclick=notes;$('#school').onclick=()=>render(1);$('#menu').onclick=menu;
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('compact')}};
document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=icon(document.fullscreenElement?'minimize':'maximize')});
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 const d=t.dataset;
 if(d.jump)render(+d.jump);
 if(d.set)fontsize(+d.set);if(d.by)fontsize(size+ +d.by);
 if(d.tab!==undefined){
  all('#main [data-tab]').forEach(b=>b.setAttribute('aria-pressed',b===t));
  $('#tabBody').innerHTML=Report.tabBody(n,+d.tab)
 }
 if(d.media!==undefined)media(+d.media);
 if(d.openNews!==undefined)media(0);
});
window.addEventListener('hashchange',()=>render(location.hash.slice(1)));
window.addEventListener('keydown',e=>{
 const k=e.key;
 if(k==='Escape'){
  if(box.open){e.preventDefault();close()}else if(!panel.hidden)setPanel(false);else if(Workshop.active)Workshop.leave();
  return
 }
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('video')||e.target.matches('input')&&k.startsWith('Arrow'))return;
 const dir=['ArrowRight','PageDown'].includes(k)?1:['ArrowLeft','PageUp'].includes(k)?-1:0;
 if(box.open){if(mode==='lightbox'&&dir){e.preventDefault();navPic(dir)}return}
 if(Workshop.active)return;
 if(dir){e.preventDefault();if(n+dir>0&&n+dir<deck.length)render(n+dir)}
 else if(k==='Home')render(1);else if(k==='End')render(deck.length-1);
 else if(k===' '&&!e.target.closest('button')&&n<34){e.preventDefault();render(n+1)}
 else if(k.toLowerCase()==='m')menu();else if(k.toLowerCase()==='n')notes();
});
main.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest('#apparatus,input,button,.tabs')?e.touches[0]:null},{passive:true});
main.addEventListener('touchend',e=>{if(!touch)return;const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.8)render(n+(x<0?1:-1));touch=null},{passive:true});
render(location.hash.slice(1));
})();