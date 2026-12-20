/* Keyboard, original teaching materials, live stage, and accessibility. */
(function(){
'use strict';
const seen=new Set(),D=window.MeetData,P=window.WordRelay,S=window.Stadium;
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const ic=k=>D.icons[k]||'';
const little=(action,i,label,txt='')=>'<button data-kit="'+action+'" title="'+label+'" aria-label="'+label+'">'+ic(i)+txt+'</button>';
const ctrl=document.createElement('div');ctrl.id='stage-kit';document.body.appendChild(ctrl);
const shutter=$('#zoom'),art=$('#zoom img');
const pathToName={'cover':'Unit 8','w-start':'Starting line','w-pass':'Pass the baton','w-handoff':'Handoff','w-finish':'Finish line','w-judge':'Judge','w-champion':'Champion','letswatch':'4 × 100 m relay','mixed':'Mixed zone','reporter':'Reporter','live':'Commentator','anchors':'Meimei & Adam','commentators':'Sports report','thinker':'Think it over'};
const slidePictures=$$('.slide').map(sl=>Array.from(sl.querySelectorAll('img[data-original]')).map(el=>[el.dataset.original,el.alt]));
let images=[],imageIndex=0;
const gallery=document.createElement('div');gallery.className='image-controls';shutter.appendChild(gallery);
function zoom(id=0){
 if(!images.length)return;
 imageIndex=(id+images.length)%images.length;
 const [src,name]=images[imageIndex];art.src=src;art.alt=name;
 gallery.innerHTML=(images.length>1?little('prev-img','chevron-left','上一张'):'')+'<span>'+(name||'教材配图')+'　'+(imageIndex+1)+' / '+images.length+'</span>'+(images.length>1?little('next-img','chevron-right','下一张'):'')+little('close-img','x','关闭原图');
 shutter.style.display='flex'
}
gallery.addEventListener('click',e=>{
 e.stopPropagation();
 const k=e.target.closest('button')?.dataset.kit;
 if(k==='prev-img')zoom(imageIndex-1);
 if(k==='next-img')zoom(imageIndex+1);
 if(k==='close-img')shutter.style.display='none'
});
addEventListener('keydown',e=>{
 if(shutter.style.display!=='flex')return;
 if(['Escape',' ','ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.key==='Escape')shutter.style.display='none';
  else if(images.length>1)zoom(imageIndex+(['ArrowLeft','PageUp'].includes(e.key)?-1:1))
 }
},true);
window.showOriginal=(id=0)=>zoom(id);
window.showOriginalFor=el=>{let j=images.findIndex(i=>i[0]===el.dataset.original);if(j>=0)zoom(j);else{images=[[el.src,el.alt]];zoom()}};
const mark=$('.cover-mark');if(mark)mark.innerHTML=P.mark();
$('.cover-weather').innerHTML=P.confetti();
$('.quick-game').insertAdjacentHTML('afterbegin',ic('flag-check'));
$('.onair-link').insertAdjacentHTML('beforeend',ic('chevrons-right'));
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.icon)));
$$('#nav button:not(.cnt)').forEach((el,i)=>{
 const [name,label]=[['volume','音效与朗读'],['layout-grid','课程目录 (M)'],['chevron-left','上一页'],['chevron-right','下一页'],['maximize','全屏']][i];
 el.innerHTML=ic(name);el.setAttribute('aria-label',label);el.title=label
});
const closeFull=document.createElement('button');closeFull.id='close-theatre';closeFull.innerHTML=ic('arrows-maximize')+' 返回课件';closeFull.onclick=()=>{S.full(false);rebuild()};document.body.appendChild(closeFull);
let stage=0,playing=false,paused=false;
function rebuild(){
 const show=stage!==2&&!document.body.classList.contains('cinema');
 const show3D=![0,1,2,3,7,12,17].includes(stage),replay=stage===10||stage===14;
 ctrl.hidden=!show;
 ctrl.innerHTML=(images.length?little('photo','book-2','教材原图','原图'):'')+
 (show3D?little('theatre','arrows-maximize','只看场景','看全景')+little('reset','rotate-clockwise','复位镜头'):'')+
 (replay&&playing?little('pause',paused?'player-play':'player-pause',paused?'继续':'暂停',paused?'继续':'暂停'):'');
 if(!ctrl.children.length)ctrl.hidden=true
}
ctrl.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.kit;
 if(k==='photo')zoom(0);
 if(k==='theatre'){S.full(true);rebuild()}
 if(k==='reset')S.resetLook();
 if(k==='pause'){paused=S.race.togglePause();rebuild()}
});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('cinema')){e.preventDefault();e.stopImmediatePropagation();closeFull.click()}
},true);
window.setCourseStage=k=>{
 stage=k;playing=paused=false;images=slidePictures[k];S?.setStage(k);
 document.body.classList.toggle('is-word-pk',k===2);
 $('#zoom').style.display='none';$('#hint').classList.remove('on');rebuild();
 if(k!==2)document.querySelectorAll('.slide')[k].querySelectorAll('.script').forEach(n=>n.scrollTop=0);
};
window.addEventListener('meet-play',e=>{
 playing=e.detail;paused=false;
 document.body.classList.toggle('meet-show',playing);rebuild();
 if(!playing)document.querySelector('.onair')?.classList.remove('rec')
});
$$('.slide [data-k]').forEach(b=>{if(b.classList.contains('wc'))b.setAttribute('aria-label',b.innerText)});
document.addEventListener('fullscreenchange',()=>{$('[data-act=fs]').innerHTML=ic(document.fullscreenElement?'minimize':'maximize')});
window.courseSound=on=>{
 const b=$('[data-act=snd]');b.innerHTML=ic(on?'volume':'volume-off');b.style.opacity=on?1:.77;b.setAttribute('aria-label',on?'关闭音效与朗读':'开启音效与朗读');
 if(!on)window.MeetSpeech.stop();S?.sfx.mute()
};
window.onSlideReady=()=>{
 const st=window.Stadium;
 if(!st.ready&&window.MeetFrames)st.fallbacks=window.MeetFrames;
};
$$('.blank,.reveal,.slot,.stars i').forEach(el=>{
 el.setAttribute('tabindex','0');el.setAttribute('role','button');
 if(el.matches('.blank,.slot'))el.setAttribute('aria-label','点击填入答案');
 el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.click()}});
 el.addEventListener('click',()=>{if(el.classList.contains('show')||el.classList.contains('ok'))el.setAttribute('aria-label',el.textContent.trim())});
});
})();
(function(){
const $=s=>document.querySelector(s);
document.querySelectorAll('video[data-poster]').forEach(v=>v.poster=MeetFrames[v.dataset.poster]);
const recap=$('.reprise'),recapVideo=recap.querySelector('video');
function closeRecap(){recapVideo.pause();recap.hidden=true;recap.classList.remove('playing')}
$('.recap').onclick=()=>{recap.hidden=false;recapVideo.currentTime=0;recap.querySelector('.play').click()};
recap.querySelector('.video-close').onclick=closeRecap;
recapVideo.addEventListener('ended',closeRecap);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!recap.hidden){e.stopImmediatePropagation();closeRecap()}},true);
const intro=$('.intro-audio'),a=$('[data-root=tf] audio');
const alt=a.cloneNode(false);alt.preload='none';alt.removeAttribute('src');alt.removeAttribute('data-media-id');
const stop=()=>{alt.pause();intro.lastChild.textContent='听开场'};
intro.onclick=()=>{if(!alt.paused){stop();return}
 MeetSpeech.stop();alt.src=a.currentSrc||a.src;alt.currentTime=0;alt.play().then(()=>{intro.lastChild.textContent='暂停'}).catch(()=>stop())
};
alt.ontimeupdate=()=>{if(alt.currentTime>=11)stop()};
const set=window.setCourseStage;
window.setCourseStage=k=>{stop();closeRecap();set(k)};
document.querySelectorAll('.vid:not(.reprise)').forEach(v=>{
 const video=v.querySelector('video');
 const close=document.createElement('button');close.className='video-close';close.setAttribute('aria-label','收起视频');close.textContent='×';
 close.onclick=()=>{video.pause();v.classList.remove('playing');video.controls=false};v.appendChild(close);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&v.classList.contains('playing')&&!document.fullscreenElement)close.click()},true);
});
})();