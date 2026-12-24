(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),ic=k=>window.symbols[k]||'',no=n=>('0'+n).slice(-2),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const main=$('#show'),dialog=$('#overlay'),area=$('#detail'),tour=$('#tour'),font=$('#sizeBox'),range=$('#typeSize'),body=document.body;
const read=()=>clamp(parseInt(location.hash.slice(1))||1,1,16),src=i=>asset((i<0?'v'+(-i):'p'+i)+'.webp');
const groupWords=text=>text.replace(/梳理人物性格|熟悉讲解词|体会故事情感|调整语气|课余时间|敢于展示|每一个角色|登台演绎|强大的对手|退缩、害怕失败|提问与交流/g,'<span class="phrase">$&</span>');
const clock=['','00:08','00:30','02:27','02:17','00:02'];
let n=0,q,slot=0,tab=0,sceneNo=0,timer,notice,vidURL='',gPos=0,open=1,lamp=1,x=0,y=0,near=0,touch=null;
const remember=program.map(()=>[0,0]);
all('[data-icon]').forEach(e=>e.outerHTML=ic(e.dataset.icon));
const key='wbyx.buddingTheatre.scale';
function resize(p,save=true){
 range.value=Number.isFinite(+p)?+p:100;
 const val=+range.value;
 document.documentElement.style.setProperty('--size',val/100);
 body.classList.toggle('large',val>=130);
 $('#percent').textContent=val+'%';range.setAttribute('aria-valuetext',val+'%');
 all('[data-val]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.val===val));
 if(save)try{localStorage.setItem(key,String(val))}catch{}
}
let type;try{type=localStorage.getItem(key)}catch{}
resize(type||100,false);
range.oninput=()=>resize(range.value);
all('[data-add]').forEach(b=>b.onclick=()=>resize(+range.value+Number(b.dataset.add)));
all('[data-val]').forEach(b=>b.onclick=()=>resize(b.dataset.val));
function fontPanel(show){font.hidden=!show;$('#scaleBtn').setAttribute('aria-expanded',show);if(show)range.focus({preventScroll:true})}
$('#scaleBtn').onclick=()=>fontPanel(font.hidden);
$('#closeFont').onclick=()=>fontPanel(false);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sizeBox,#scaleBtn'))fontPanel(false)},true);
function message(s){let node=$('#notice');node.textContent=s;node.hidden=false;clearTimeout(notice);notice=setTimeout(()=>node.hidden=true,2600)}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('可按 F11 全屏显示')}};
document.addEventListener('fullscreenchange',()=>{const e=$('#full');e.innerHTML=ic(document.fullscreenElement?'minimize':'maximize');e.title=document.fullscreenElement?'退出全屏':'全屏';e.setAttribute('aria-label',e.title)});
const theatre=createTheatre($('#venue'),$('#standin'));
const btn=(cmd,label,k='',cls='lineAction')=>'<button class="'+cls+'" data-cmd="'+cmd+'">'+ic(k)+label+'</button>';
const big=s=>'<h1 class="heroTitle">'+Array.from(s).map(c=>'<span>'+c+'</span>').join('')+'</h1>';
const brow=s=>'<div class="eyebrow">'+s+'</div>';
const tabs=()=>q.tabs.length<2?'':'<div class="tabs">'+q.tabs.map(([txt],i)=>'<button data-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+txt+'</button>').join('')+'</div>';
const glow=(node,delay=0,dist=10,ms=500)=>{if(!node||reduced.matches)return;node.animate([{opacity:0,transform:'translateY('+dist+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.23,.78,.28,1)'})};
function topLine(){
 let s=q.tag;
 return '<div class="kicker">'+s+'</div><h2>'+(q.title||q.name)+'</h2>'
}
function panel(){
 let b=topLine();
 if(q.body)b+='<p>'+groupWords(q.body)+'</p>';
 if(q.tabs){
  if(q.tabs.length===1)b+='<div class="single">'+q.tabs[0][0]+'</div>';else b+=tabs();
  b+='<p id="detailLine" class="detailLine">'+groupWords(q.tabs[tab][1])+'</p>'
 }
 if(q.questions)b+='<div class="questionList">'+q.questions.map((t,i)=>'<button data-question="'+i+'" aria-pressed="'+(i===tab)+'"><b>'+no(i+1)+'</b>'+t+'</button>').join('')+'</div>';
 if(q.end)b+='<blockquote '+(n===6&&tab!==2?'hidden':'')+'>'+q.end+'</blockquote>';
 if(q.act===6)b+='<p class="motto">阅读改变气质 · 舞台改变性格 · 体验成就人生</p>';
 if(q.extra)b+=btn('extra',q.extra,'book-2','tabAction');
 return '<article class="words"><div class="copy">'+b+'</div></article>'
}
function filmButton(i,label){
 return '<button class="media" aria-label="'+(i<0?'播放':'放大')+label+'" data-cmd="display"><img src="'+src(i)+'" alt="'+label+'">'+(i<0?'<span class="play">'+ic('player-play')+'</span>':'<span class="more">'+ic('zoom-in')+'</span>')+'</button>'
}
function roll(){
 return '<div class="roll"><div class="rollIn" id="projection"></div><div class="picNav"></div>'+(q.m.length>1?'<div class="thumbs">'+q.m.map((v,i)=>'<button data-pic="'+i+'" title="'+q.labels[i]+'" aria-label="'+q.labels[i]+'"><img alt="" src="'+src(v)+'">'+(v<0?'<span>'+ic('player-play')+'</span>':'')+'</button>').join('')+'</div>':'')+'</div>'
}
function pick(k,animate=true){
 slot=(k+q.m.length)%q.m.length;remember[n][0]=slot;
 let i=q.m[slot],label=q.labels[slot],many=q.m.length>1;
 $('#projection').innerHTML=filmButton(i,label);
 const arrow=dir=>many?'<button data-cmd="'+(dir===1?'forward':'back')+'" class="circle" aria-label="'+(dir===1?'下一个素材':'上一个素材')+'">'+ic(dir===1?'chevron-right':'chevron-left')+'</button>':'';
 $('.picNav').innerHTML=arrow(-1)+btn('display',label+(i<0?'　'+clock[-i]:many?'　'+(slot+1)+' / '+q.m.length:''),i<0?'player-play':'zoom-in',many?'picTitle':'lineAction')+arrow(1);
 all('[data-pic]').forEach((b,j)=>b.setAttribute('aria-pressed',j===slot));
 if(!reduced.matches&&animate)$('#projection button').animate([{opacity:.2,transform:'translate3d(0,-12px,-100px) rotateX(-6deg)'},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.22,.75,.23,1)'})
}
function select(i){
 tab=i;remember[n][1]=i;
 all('[data-tab],[data-question]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 theatre.focus(i<2?-1:1);
 if(n===11){
  modal('question','复盘沉淀　·　第 '+(i+1)+' 问','<h3>'+q.questions[i]+'</h3><div class="qControls">'+btn('qPrev','上一问','arrow-left')+btn('qNext','下一问','arrow-right')+'</div>');
  glow($('#detail h3'));return
 }
 let d=$('#detailLine');d.innerHTML=groupWords(q.tabs[tab][1]);glow(d,0,6,340);
 if(n===6){$('blockquote').hidden=i!==2;if(i===2)glow($('blockquote'))}
 const route={4:[0,4,2],6:[0,1,0],7:[1,0,1,0],8:[2,0,3,0],9:[0,1,1],12:[1,0]};
 if(route[n])pick(route[n][tab]);
}
function paint(){
 switch(n){
  case 1:return '<section class="solo">'+brow('融合课程实践分享')+big('演绎经典')+'<div class="sub">让童心在舞台成长</div><div class="by"><span>萌芽公司 · 萌芽剧场</span><span>汇报人　杨红妮</span></div><button class="ticket" data-cmd="start">开幕'+ic('arrow-right')+'</button></section>';
  case 2:return '<section class="prologue">'+brow('萌芽剧场')+'<h2><b>4月23日</b><br>一场演出的回响</h2>'+tabs()+'<p id="detailLine">'+q.tabs[tab][1]+'</p>'+btn('premiere','两场演出合影','photo')+'</section>';
  case 3:return '<section class="screening"><h2>《夏洛的网》</h2>'+filmButton(-1,q.labels[0])+btn('display','播放开篇　00:08','player-play')+'</section>';
  case 15:return '<section class="finale">'+brow(q.tag)+'<h2>让每一颗小萌芽</h2><div class="sub">在书香里扎根，在舞台上绽放</div><p>'+q.body+'</p>'+btn('seed','萌芽','photo')+'</section>';
  case 16:return '<section class="finish">'+brow('萌芽剧场')+big('谢谢聆听')+'<div class="by">萌芽公司出品</div>'+btn('display','播放原片片尾','player-play')+btn('home','回到开场','arrow-back-up','tabAction')+'</section>';
  default:return '<section class="scene">'+panel()+roll()+'</section>';
 }
}
function go(to,first=false){
 const old=n;clearTimeout(timer);fontPanel(false);
 if(dialog.open)close();
 if(!tour.hidden)exitTour(false);
 n=clamp(to,1,16);q=program[n];
 [slot,tab]=remember[n];body.dataset.page=n;
 if(!first&&old===n&&!main.classList.contains('changing')){theatre.go(n,false,true);return}
 let cue=old>0&&program[old].act!==q.act;
 const delay=theatre.go(n,cue,first);
 history.replaceState(null,'','#'+n);
 $('#prev').disabled=n===1;
 $('#next').disabled=n===16;
 $('#count').innerHTML='<b>'+no(n)+'</b><i>/</i>16';
 $('#acts').innerHTML=chapters.map((a,i)=>'<button data-go="'+[2,4,6,8,9,11,12,15][i]+'" '+(q.act===i?'aria-current="step"':'')+'>'+a+'</button>').join('');
 main.classList.toggle('changing',delay>0);main.inert=delay>0;
 body.classList.toggle('centered',[1,2,3,15,16].includes(n));
 body.classList.remove('run');
 const stamp=++sceneNo;
 function enter(){
  if(stamp!==sceneNo)return;
  body.classList.toggle('run',n!==1&&n!==16);
  main.innerHTML=paint();main.scrollTop=0;
  main.setAttribute('aria-label','第'+n+'页　'+q.name);
  if($('#projection'))pick(slot,false);
  main.classList.remove('changing');main.inert=false;
  let nodes=all('.solo>*,.finish>*,.prologue>*,.finale>*,.screening>*,.copy>*');
  nodes.forEach((el,i)=>glow(el,i*65,11,550));
  all('.heroTitle span').forEach((el,i)=>glow(el,100+i*108,18,740));
  glow($('.roll'),45,-32,690);
 }
 if(delay)timer=setTimeout(enter,delay);else enter();
}
function modal(kind,label,markup){
 fontPanel(false);dialog.className=kind;$('#caption').textContent=label;area.innerHTML=markup;
 if(!dialog.open)dialog.showModal();area.scrollTop=0;$('#close').focus({preventScroll:true})
}
function close(){
 let film=$('#film');
 if(film){film.pause();film.removeAttribute('src');film.load()}
 if(vidURL){URL.revokeObjectURL(vidURL);vidURL=''}
 if(dialog.open)dialog.close();
 area.replaceChildren();theatre.request()
}
function showList(){modal('listingBox','萌芽剧场　·　节目单','<nav class="listing">'+program.slice(1).map((e,i)=>'<button data-go="'+(i+1)+'" '+(i+1===n?'aria-current="page"':'')+'><b>'+no(i+1)+'</b><span>'+e.name+'</span></button>').join('')+'</nav>')}
function photo(i){
 if(!q.m)return;
 gPos=(i+q.m.length)%q.m.length;
 const v=q.m[gPos];
 if(v<0)return play(-v);
 const arr=dir=>q.m.length===1?'':'<button class="goPhoto" aria-label="'+(dir===1?'下一项':'上一项')+'" data-cmd="'+(dir===1?'more':'less')+'">'+ic(dir===1?'arrow-right':'arrow-left')+'</button>';
 modal('gallery',q.labels[gPos]+(q.m.length>1?'　'+(gPos+1)+' / '+q.m.length:''),arr(-1)+'<img id="lightImage" alt="'+q.labels[gPos]+'" src="'+src(v)+'">'+arr(1));
 glow($('#lightImage'))
}
function play(id){
 const title=q.labels[q.m.indexOf(-id)];
 modal('movie',title,'<video id="film" controls playsinline preload="metadata" poster="'+src(-id)+'"></video>');
 const v=$('#film');
 v.addEventListener('error',()=>{if(v.getAttribute('src')&&v.isConnected)$('#caption').textContent='暂时无法播放，请使用新版 Edge 或 Chrome 打开'});
 const chunks=all('script[data-film="'+id+'"]');
 if(chunks.length){
  const parts=chunks.map(a=>{const s=a.textContent;if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const raw=atob(s),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);return u});
  vidURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));v.src=vidURL
 }else if(id===4){
  $('#caption').textContent=title+'　·　正在加载视频…';
  loadCourseMovie('assets/v4-parts',19).then(blob=>{
   if(!v.isConnected)return;
   $('#caption').textContent=title;
   vidURL=URL.createObjectURL(blob);v.src=vidURL;
   v.play().catch(()=>{});
  }).catch(()=>{if(v.isConnected)$('#caption').textContent='视频加载失败，请关闭后重试'});
  return;
 }else v.src=asset('v'+id+'.mp4');
 v.play().catch(()=>{})
}
function enterTour(){
 fontPanel(false);tour.hidden=false;body.classList.add('explore');main.inert=true;
 x=y=near=0;lamp=1;open=1;aim(1080);$('#leave').focus({preventScroll:true})
}
function exitTour(goBack=true){
 tour.hidden=true;body.classList.remove('explore');touch=null;main.inert=false;
 if(goBack){theatre.go(n);$('#visit').focus({preventScroll:true})}
}
function aim(ms=630){
 theatre.pan(x,y,near,open,lamp,ms);
 $('#pull').textContent=open?'合幕':'开幕';
 $('#lamp').textContent=lamp>.5?'暗场':'亮灯';
 all('[data-seat]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.seat===(near?2:Math.round(x))))
}
function seat(i){x=i===2?0:i;y=0;near=i===2?1:0;aim()}
tour.addEventListener('pointerdown',e=>{if(e.target.closest('button')||theatre.flat)return;touch={px:e.clientX,py:e.clientY,x,y,id:e.pointerId};tour.setPointerCapture(e.pointerId)});
tour.addEventListener('pointermove',e=>{if(touch&&e.pointerId===touch.id){x=clamp(touch.x+(touch.px-e.clientX)*3/innerWidth,-1.27,1.27);y=clamp(touch.y+(e.clientY-touch.py)*2/innerHeight,-.67,.72);aim(0)}});
tour.onlostpointercapture=tour.onpointercancel=tour.onpointerup=()=>touch=null;
tour.addEventListener('wheel',e=>{e.preventDefault();near=e.deltaY<0?1:0;aim()},{passive:false});
const actions={qPrev:()=>select((tab+3)%4),qNext:()=>select((tab+1)%4),start:()=>go(2),home:()=>go(1),forward:()=>pick(slot+1),back:()=>pick(slot-1),display:()=>photo(slot),less:()=>photo(gPos-1),more:()=>photo(gPos+1),premiere:()=>photo(0),seed:()=>photo(0),extra:()=>modal('reading',q.extra,'<p>'+q.note+'</p><blockquote>'+q.source+'</blockquote>')};
document.addEventListener('click',e=>{
 const a=e.target.closest('button');if(!a)return;
 const d=a.dataset;
 if(main.classList.contains('changing')&&main.contains(a))return;
 if('go' in d)go(+d.go);
 if('tab' in d)select(+d.tab);
 if('question' in d)select(+d.question);
 if('pic' in d)pick(+d.pic);
 if('seat' in d)seat(+d.seat);
 if('cmd' in d)actions[d.cmd]?.()
});
$('#close').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
$('#directory').onclick=showList;$('#visit').onclick=enterTour;$('#leave').onclick=()=>exitTour();
$('#swapSet').onclick=()=>{open=1;$('#pull').textContent='合幕';theatre.swapSet(x,y,near,lamp)};
$('#pull').onclick=()=>{open=1-open;aim(1520)};
$('#lamp').onclick=()=>{lamp=lamp>.5?.025:1;aim(920)};
$('#prev').onclick=()=>go(n-1);$('#next').onclick=()=>go(n+1);
window.addEventListener('hashchange',()=>{if(n!==read())go(read())});
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key;
 if(dialog.open){if(dialog.classList.contains('question')&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();select((tab+(k==='ArrowLeft'?3:1))%4)}else if(dialog.classList.contains('gallery')&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();photo(gPos+(k==='ArrowLeft'?-1:1))}return}
 if(!font.hidden){if(k==='Escape')fontPanel(false);return}
 if(!tour.hidden){if(k==='Escape')exitTour();if(k==='ArrowLeft'||k==='ArrowRight')seat(clamp(Math.round(x)+(k==='ArrowLeft'?-1:1),-1,1));return}
 if(k===' '&&e.target.closest('button'))return;
 if([' ','PageDown','PageUp','ArrowLeft','ArrowRight','Home','End'].includes(k)){e.preventDefault();go(k==='Home'?1:k==='End'?16:n+(['PageUp','ArrowLeft'].includes(k)?-1:1))}
 if(k.toLowerCase()==='m')showList()
});
go(read(),true)
})();