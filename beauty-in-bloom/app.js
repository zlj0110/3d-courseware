(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement,main=$('#page'),panel=$('#panel'),inside=$('#inside'),body=document.body;
const nums=n=>String(n).padStart(2,'0'),plain=s=>s.replace(/<(?:w?br)>/g,''),image=i=>srcFor('p'+i+'.webp');
const glyphs={
mountain:'M2 18 9 6l5 8 3-5 5 9H2ZM16 5a1.7 1.7 0 1 0 .01 0',page:'M3 5q5-2.4 9 1 4-3.4 9-1v14q-4-2.4-9 0-4-2.4-9 0V5ZM12 6v13',
text:'M2 8V5h12v3M8 5v14m-3 0h6M14 13v-2h8v2m-4-2v8m-2 0h4',
full:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4',
list:'M8 6h13M8 12h13M8 18h13M3 6h.75M3 12h.75M3 18h.75',close:'M5 5l14 14M19 5 5 19',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
plus:'M5 12h14m-7-7v14',minus:'M5 12h14',play:'M6 3v18l14-9Z',reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7',
zoom:'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0M15 15l6 6M10 7v6M7 10h6',chev:'M9 5l7 7-7 7',
note:'M5 3h14v18H5zM9 8h6M9 12h6m-6 4h3'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[n]+'"/></svg>';
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));$('#mark').src=image(2);$('#school').src=image(3);
let n=0,q,j=0,size=100,modalType='',slides=[],cap=[],idx=0,version=0;
const chapters=[[1,'序章'],[7,'发现美'],[11,'欣赏美 · 创造美'],[15,'兴趣长成能力'],[19,'尾声']];
const label=k=>'<div class="eyeline">'+k+'</div>',h=t=>'<h2>'+t+'</h2>',p=s=>s?'<p>'+s+'</p>':'',quote=s=>s?'<blockquote>'+s+'</blockquote>':'';
const goBtn=(i,text)=>'<button data-go="'+i+'">'+text+'</button>';
$('#chapters').innerHTML=chapters.map(([i,t])=>goBtn(i,t)).join('');
const button=(i,v,cls='')=>'<button class="'+cls+'" data-pick="'+i+'" aria-pressed="'+(j===i)+'">'+v+'</button>';
const btn=(act,t,cls='')=>'<button '+(act==='less'||act==='previous'?'aria-label="上一张"':act==='more'||act==='following'?'aria-label="下一张"':act==='film'?'aria-label="播放鼓乐视频"':'')+' class="'+cls+'" data-act="'+act+'">'+t+'</button>';
const tabs=(texts,cls='choices')=>'<div class="'+cls+'">'+texts.map((v,i)=>button(i,v)).join('')+'</div>';
const getTitle=()=>plain(q.title);
const corner=()=>'<span class="zoomMark">'+icon('zoom')+'</span>';
const galleryBtn=(id,s,extra='')=>btn('photo','<img draggable="false" src="'+image(id)+'" alt="'+s+'">'+corner(),'frame '+extra);
const copy=s=>'<article class="copy">'+s+'</article>';
function dots(count,current){
 return '<div class="dots">'+Array.from({length:count},(_,i)=>'<button data-pick="'+i+'" aria-label="第 '+(i+1)+' 张" aria-pressed="'+(i===current)+'"></button>').join('')+'</div>'
}
function galleryControls(s){
 const N=q.photos.length;
 return '<div class="photoNav">'+(N>1?btn('less',icon('left'),'round'):'')+'<div class="caption">'+(s?'<span>'+s+'</span>':'')+(N>1?'<small>'+nums(j+1)+'  /  '+nums(N)+'</small>':'')+'</div>'+(N>1?btn('more',icon('right'),'round'):'')+'</div>'
}
function artPosters(){
 let N=q.photos.length;
 return '<div class="posters">'+[-2,-1,0,1,2].map(i=>{
  let k=(j+i+N)%N;
  return '<button class="poster" style="--order:'+i+';--dist:'+Math.abs(i)+'" '+(i?'data-pick="'+k+'"':'data-act="photo"')+'><img draggable="false" alt="'+q.cap[k]+'" src="'+image(q.photos[k])+'">'+(!i?corner():'')+'</button>'
 }).join('')+'</div>'
}
function yearText(){return j<5?'歌手大赛、舞蹈大赛、器乐大赛、艺术展演。':'个人画展、静态作品展、AIGC 艺术创作大赛、班级合唱比赛。'}
function photo(){
 const id=q.photos[j],k=q.cap?.[j]||'',name=k||getTitle();
 if(n===14)return '<figure class="film">'+btn('film','<img src="'+image(47)+'" alt="王淇同学的鼓乐表演"><em>'+icon('play')+'</em>','frame')+btn('film',icon('play')+'鼓乐现场 <small>00:21</small>','action')+'</figure>';
 if(n===13)return '<figure class="album" data-swipe>'+artPosters()+galleryControls(k)+dots(q.photos.length,j)+'</figure>';
 if(n===18)return '<figure class="memories" data-swipe>'+galleryBtn(id,name)+galleryControls('')+'<div class="strip">'+q.photos.map((v,i)=>button(i,'<img src="'+image(v)+'" alt="第 '+(i+1)+' 张">')).join('')+'</div></figure>';
 let info='';
 if(n===12)info='<div class="legend"><b>'+q.lines[j][0]+'</b>'+q.lines[j][1]+'</div>';
 else if(n===8)info='<div class="legend">'+q.lines[j][2]+'　<b>'+q.lines[j][3]+'</b></div>';
 else if(q.photos.length>1)info=n===3?dots(q.photos.length,j):galleryControls(k);
 return '<figure class="shots" data-swipe>'+galleryBtn(id,name,([7,11,15,19].includes(n)?'roundPhoto ': '')+([12,16].includes(n)?'entire':''))+info+'</figure>';
}
function stamp(){return '<span class="seal">美<br>育</span>'}
function ink(text){return [...text].map((c,i)=>'<span style="--i:'+i+'">'+c+'</span>').join('')}
function hero(){
 return '<section class="hero"><h1><span>'+ink('向美而生')+'</span><span>'+ink('以美致远')+stamp()+'</span></h1><div class="sub">为孩子铺就人生底色</div>'+btn('start','展开长卷'+icon('right'),'primary')+'</section>'
}
function chapter(){
 return '<section class="chapter">'+copy(label(q.chapter)+'<h2>'+ink(q.title)+'</h2>'+p(q.body)+btn('start','继续'+icon('right'),'action'))+photo()+'</section>'
}
function course(){
 return '<section class="course">'+label(q.k)+h(q.title)+'<div class="streams">'+q.lines.map(([k,v],i)=>button(i,'<strong>'+k+'</strong><span>'+v+'</span>')).join('')+'</div><article id="item">'+courseText()+'</article>'+quote(q.body)+'</section>';
}
function courseText(){return p(q.lines[j][2])+'<strong>'+q.lines[j][3]+'</strong>'}
function wheel(){
 return '<section class="layout subjects">'+copy(h(q.title)+p(q.body)+'<div id="poet">'+subjectText()+'</div>')+'<div class="dial"><div class="orbit"></div><span class="center">美</span>'+q.lines.map(([a],i)=>button(i,a,'discipline at'+i)).join('')+'</div></section>'
}
function subjectText(){return '<b>'+q.lines[j][0]+'</b><span>'+q.lines[j][1]+'</span><em>'+q.lines[j][2]+'</em>'}
function sectionText(){
 let a=(q.k?label(q.k):'')+h(q.title),l=q.lines;
 switch(n){
  case 3:return a+p(q.body)+tabs(q.cap,'hearing')+quote(q.q);
  case 4:return a+'<div class="pair">'+l.map(([k,t,s])=>'<div><b>'+k+'</b><div>'+t+'<strong>'+s+'</strong></div></div>').join('')+'</div>'+p(q.body);
  case 5:return a+l.map(([k,v])=>'<div class="thought"><strong>'+k+'</strong>'+p(v)+'</div>').join('');
  case 8:return a+tabs(l.map(([i,u,v,s])=>'<b>'+i+'</b><small>'+u+'</small><span>'+v+'</span>'+icon('chev')),'daily')+quote(q.q);
  case 10:return a+'<div class="talk">'+l.map(([i,t],k)=>'<div><strong>'+i+'</strong><p>'+t+'</p></div>').join('')+'</div>'+quote(q.q);
  case 12:return a+tabs(l.map(([k])=>k),'festivals')+p(q.body);
  case 13:return a+'<div class="choices years">'+button(0,'首届艺术节')+button(5,'第二届艺术节')+'</div>'+p(yearText())+quote(q.q);
  case 14:return a+'<p class="poem">'+q.poem.join('<br>')+'</p>'+quote(q.q);
  case 16:return a+'<div class="numbers"><span><b>60<sup>+</sup></b> 门社团课程</span><span><b>20<sup>+</sup></b> 项精品课程</span></div>'+l.map(([k,v])=>'<div class="team"><b>'+k+'</b><span>'+v+'</span></div>').join('')+quote(q.q);
  case 17:return a+tabs(l.map(([k,v],i)=>'<b>'+nums(i+1)+'</b><strong>'+k+'</strong>'+icon('chev')),'timeline')+'<div id="step">'+quote(l[j][1])+'</div>';
  case 19:return label(q.k)+'<h2>向美而生<br>以美致远</h2>'+p(q.body)+quote(q.q)+btn('cover','回到封面'+icon('reset'),'action');
  default:return a+p(q.body)+quote(q.q)
 }
}
function paint(){
 if(n===1)return hero()+'<button class="enterFlower" aria-label="进入 3D 玉兰赏景" title="进入 3D 玉兰赏景" data-act="bloom"></button>';
 if(q.chapter)return chapter();
 if(n===6)return course();
 if(n===9)return wheel();
 return '<section class="layout">'+copy(sectionText())+photo()+'</section>'
}
function refresh(i){
 const len=n===17||n===6||n===9?q.lines.length:q.photos.length;
 j=(i+len)%len;
 if(n===13)$('.copy>p').textContent=yearText();
 if(n===6)$('#item').innerHTML=courseText();
 else if(n===9)$('#poet').innerHTML=subjectText();
 else if(n===17)$('#step').innerHTML=quote(q.lines[j][1]);
 else if($('figure')){
   $('figure').outerHTML=photo();
   $('figure').classList.add('swap');
 }
 all('main [data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.closest('.years')?((+b.dataset.pick===0)===(j<5)):(+b.dataset.pick===j)));
 let t=$('#poet')||$('#step')||$('#item');
 if(t&&!matchMedia('(prefers-reduced-motion:reduce)').matches)t.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400})
}
function go(to){
 let i=Math.max(1,Math.min(book.length-1,Number(to)||1));
 if(!Number.isInteger(i))i=1;
 if(panel.open)panel.close();closeSize();
 if(valley.active)valley.into(false);
 const back=n>i;
 n=i;q=book[n];j=0;version++;
 body.dataset.page=n;
 body.classList.toggle('cover',n===1);
 body.classList.toggle('divider',!!q.chapter);
 body.classList.toggle('reading',n!==1&&!q.chapter);
 let ch=chapters.filter(a=>n>=a[0]).pop()[0];
 body.dataset.ch=ch;
 main.innerHTML=paint();main.setAttribute('aria-label','第'+n+'页　'+getTitle());
 main.scrollTop=0;
 main.firstChild.style.setProperty('--enter',back?'-1':'1');
 $('#count b').textContent=nums(n);$('#prev').disabled=n===1;$('#next').disabled=n===book.length-1;
 all('#chapters button').forEach(b=>b.setAttribute('aria-current',+b.dataset.go===ch?'page':'false'));
 if(location.hash!=='#'+n)history.replaceState(null,'','#'+n);
 valley.choose(n);
}
function open(type,title,contents){
 closeSize();modalType=type;panel.className=type;$('#panelTitle').textContent=title;inside.innerHTML=contents;inside.scrollTop=0;
 if(!panel.open)panel.showModal();valley.pause(true);
}
function menu(){
 open('listing','长卷目录',book.slice(1).map((v,i)=>'<button data-go="'+(i+1)+'" aria-current="'+(i+1===n?'page':'false')+'"><i>'+nums(i+1)+'</i>'+plain(v.title)+'</button>').join(''));
 let here=$('#inside [aria-current="page"]');here.scrollIntoView({block:'nearest'})
}
function notes(){
 open('speech','讲稿　'+nums(n)+' / 19',h(getTitle())+q.notes.map(k=>p(manuscript[k])).join('')+(n===1?btn('artwork','查看原封面作品展'+icon('zoom'),'action'):''))
}
function view(i){
 idx=(i+slides.length)%slides.length;
 let t=cap[idx]||getTitle(),s=slides.length>1;
 open('light',t+(s?'　'+nums(idx+1)+' / '+nums(slides.length):''),'<div class="wide" data-swipe>'+(s?btn('previous',icon('left'),'round'):'')+'<div class="photoBig"><img alt="'+t+'" src="'+image(slides[idx])+'"></div>'+(s?btn('following',icon('right'),'round'):'')+'</div>')
}
function film(){
 open('light','鼓乐现场','<video controls playsinline preload="metadata" poster="'+image(47)+'"></video>');
 const el=$('video');el.src=srcFor('drum.mp4');el.play().catch(()=>{})
}
function closeSize(){$('#sizePanel').hidden=true;$('#type').setAttribute('aria-expanded','false')}
function setSize(val,save=true){
 size=Math.max(100,Math.min(160,Math.round(+val/5)*5||100));
 root.style.setProperty('--size',size/100);
 body.classList.toggle('large',size>120);
 $('#pct').value=size+'%';$('#textRange').value=size;
 all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===size));
 if(save)try{localStorage.setItem('mei-type',size)}catch{}
}
$('#textRange').oninput=e=>setSize(e.target.value);
$('#type').onclick=()=>{let el=$('#sizePanel');el.hidden=!el.hidden;$('#type').setAttribute('aria-expanded',!el.hidden)};
$('#shutType').onclick=closeSize;
$('#menu').onclick=menu;$('#notes').onclick=notes;
$('#brand').onclick=()=>go(1);$('#look').onclick=()=>{closeSize();valley.into(true,q.photos?.[j])};
addEventListener('viewart',e=>{let a=e.detail;go(a.page);if(a.k&&a.page!==17)refresh(a.k);if(a.page===1){slides=q.photos;cap=q.cap;view(0)}});
$('#fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{$('#fs').innerText='F11'}};
$('#prev').onclick=()=>go(n-1);$('#next').onclick=()=>go(n+1);
$('#close').onclick=()=>panel.close();
panel.onclose=()=>{if(panel.open)return;let v=$('video');if(v){v.pause();v.removeAttribute('src');v.load()}inside.innerHTML='';valley.pause(false);modalType=''};
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)panel.close()};
let drag=null,skip=0;
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#type,#sizePanel'))closeSize();
 if(e.isPrimary&&e.target.closest('[data-swipe]')&&!e.target.closest('.photoBig.full'))drag=[e.clientX,e.clientY];
});
document.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('pointerup',e=>{
 if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;
 if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.5)return;
 if($('.photoBig.full'))return;let i=dx>0?-1:1;
 if(panel.open&&modalType==='light')view(idx+i);else if(!panel.open&&q.photos?.length>1)refresh(j+i);else return;
 skip=performance.now()+200
});
document.addEventListener('click',e=>{
 if(e.target.closest('.photoBig img')&&performance.now()>=skip){
   const frame=e.target.closest('.photoBig'),r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   if(frame.classList.toggle('full')){frame.scrollTo(x*frame.scrollWidth-frame.clientWidth/2,y*frame.scrollHeight-frame.clientHeight/2)}
   return
 }
 const b=e.target.closest('button');if(!b||performance.now()<skip)return;
 const {go:to,step,size:s,pick,act}=b.dataset;
 if(to)return go(to);if(step)return setSize(size+(+step));if(s)return setSize(s);
 if(pick!=null)return refresh(+pick);
 if(act==='start')go(n+1);
 if(act==='bloom')$('#look').click();
 if(act==='cover')go(1);
 if(act==='film')film();
 if(act==='photo'||act==='artwork'){slides=q.photos;cap=q.cap||(n===12?q.lines.map(l=>l.join('　')):n===8?q.lines.map(l=>l[2]):[]);view(n===17?0:j)}
 if(act==='previous')view(idx-1);
 if(act==='following')view(idx+1);
 if(act==='less')refresh(j-1);
 if(act==='more')refresh(j+1);
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 let k=e.key,nav=['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(k),delta=k==='ArrowLeft'||k==='PageUp'?-1:1;
 if(panel.open){if(nav&&modalType==='light'&&!$('video')&&slides.length>1){e.preventDefault();view(idx+delta)}return}
 if(k==='Escape'){if(valley.active)valley.into(false);closeSize();return}
 if(e.target.matches('input,video')||valley.active)return;
 if(nav){e.preventDefault();go(n+delta)}
 if(k.toLowerCase()==='m')menu();if(k.toLowerCase()==='n')notes();
 if(k==='Home'||k==='End'){e.preventDefault();go(k==='Home'?1:19)}
});
addEventListener('hashchange',()=>go(+location.hash.slice(1)));
try{setSize(localStorage.getItem('mei-type'),false)}catch{setSize(100,false)}
go(+location.hash.slice(1));
})();
