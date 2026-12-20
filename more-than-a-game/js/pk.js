/* Sports Words • one independent match engine for the lesson and the single file. */
(function(){
'use strict';
const D=window.MeetData,{words,pics,icons}=D,M=window.MeetTeam,T=window.THREE;
const $=(root,s)=>root.querySelector(s),all=(root,s)=>Array.from(root.querySelectorAll(s));
const wordsN=words.length,penalty=1500,lock=240,limit=30000,prep=2700;
const players=[{id:1,name:'蓝队',en:'BLUE',kit:'blue',keys:['A','S','D','F']},{id:2,name:'红队',en:'RED',kit:'red',keys:['J','K','L',';']}];
const codes=['KeyA','KeyS','KeyD','KeyF','KeyJ','KeyK','KeyL','Semicolon'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function clamp(n,a=0,b=1){return Math.min(b,Math.max(a,n))}
function smooth(x){const s=clamp(x);return s*s*(3-2*s)}
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b}
function questions(round){
 const seq=shuffle(Array.from({length:12},(_,i)=>i)),fresh=shuffle([12,13,14]);
 // A balanced first half in timed play. Each illustration occurs once per cycle.
 if(round==='timed'){[1,3,6].forEach((pos,i)=>seq.splice(pos+Math.floor(Math.random()*2),0,fresh[i]))}
 else{seq.push(...fresh);const s=shuffle(seq);seq.splice(0,seq.length,...s)}
 return seq.map(id=>{
  const left=shuffle([id,...shuffle(words[id][3]).slice(0,3)]),j=left.indexOf(id);
  const x=shuffle(left.filter(k=>k!==id)),k=(j+1+Math.floor(Math.random()*3))%4;
  x.splice(k,0,id);return {id,options:[left,x]}
 });
}
function gameLane(p){return {p,score:0,faults:[],block:0,hit:false,stopped:false,last:0,seen:[],phase:0}}
const icon=k=>icons[k]||'';
const fmt=ms=>(Math.max(0,ms)/1000).toFixed(1),pad=n=>String(n).padStart(2,'0');
function sfx(){
 let ac,bus;
 function wake(){
  if(!window.soundOn)return;
  try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.49;bus.connect(ac.destination)}
  if(ac.state==='suspended')ac.resume()}catch{}
 }
 function tone(hz,d=.13,vol=.28,offset=0,type='sine',end){
  if(!window.soundOn||!ac||!bus)return;
  const n=ac.currentTime+offset,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(hz,n);if(end)o.frequency.exponentialRampToValueAtTime(end,n+d);
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.014);g.gain.exponentialRampToValueAtTime(.0001,n+d+.01);
  o.connect(g).connect(bus);o.start(n);o.stop(n+d+.022)
 }
 return {wake,mute(){if(bus)bus.gain.value=window.soundOn?.49:0},
    tick:()=>tone(659,.18,.44),go(){tone(988,.26,.45);tone(1480,.32,.33,.06)},
    hit(i,pass){const f=i?659:784;tone(f,.175);tone(f*1.5,.22,.3,.071);if(pass)tone(f*2,.31,.25,.157)},
    error(){tone(263,.25,.34,0,'triangle',111)},ping(){tone(631,.11,.17)},
    win(){[523,659,784,1046,1318,1568].forEach((f,j)=>tone(f,.47,.3,j*.089));tone(1046,.8,.28,.68)}
 };
}
function confetti(){
 let seed=52;const r=()=>((seed=seed*16807%2147483647)/2147483647);
 return '<div class="pk-confetti" aria-hidden="true">'+Array.from({length:36},(_,i)=>{
  const x=1+r()*98,y=2+64*r();
  return '<b style="left:'+x+'%;top:'+y+'%;--f:'+r().toFixed(3)+';--c:'+['#ffdd14','#fff','#ff5935','#00eac3','#43caff','#ffd92c'][i%6]+';--deg:'+Math.round(r()*318)+'deg"></b>'
 }).join('')+'</div>';
}
function garland(){
 return '<svg class="pk-flags" viewBox="0 0 1600 170" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#f9fcff" stroke-width="3" d="M-25 0 Q 400 229 800 -37 Q 1200 229 1625 0"/>'+
 [0,1].map(side=>Array.from({length:13},(_,i)=>{
  const t=(i+.51)/13,x=-25+850*t-25*t*t,y=458*t-495*t*t,angle=Math.atan2(458-990*t,850-50*t)*57.296;
  return '<path d="M-22 0L22 0L4 46Z" fill="'+['#ffc517','#fff','#ff5933','#02d8b1','#ffdd2f','#eaf7ff','#1986ed'][i%7]+'" transform="translate('+(side?1600-x:x)+' '+y+') rotate('+(side?-angle:angle)+')"/>'
 }).join('')).join('')+'</svg>';
}
const emblem='<svg class="pk-emblem" aria-hidden="true" viewBox="0 0 80 62"><g transform="translate(10 3) skewX(-14)"><rect x="10" width="7" height="54" rx="3" fill="#ffdc32"/><path fill="#fff" d="M17 4H68V37H17z"/><path fill="#102858" d="M17 4h13v11H17zm26 0h13v11H43zM30 15h13v11H30zm26 0h12v11H56zM17 26h13v11H17zm26 0h13v11H43z"/></g></svg>';
function mark(){return '<div class="pk-logo">'+emblem+'<div>SPORTS <i>DAY</i><small>UNIT 8 &nbsp;·&nbsp; MORE THAN A GAME</small></div></div>'}
function barButton(action,ic,title,label=''){return '<button type="button" class="pk-tool" data-pk="'+action+'" aria-label="'+title+'" title="'+title+'">'+icon(ic)+(label?'<span>'+label+'</span>':'')+'</button>'}
function png(key,cls=''){return '<img class="'+cls+'" aria-hidden="true" alt="" draggable="false" src="'+D[key]+'">'}
function keySteps(p){
 const id=players[p];
 return '<div class="pk-key team-'+p+'"><div class="pk-lane-id">P'+id.id+'</div><span>'+id.name+'</span><div class="pk-keyset">'+id.keys.map(k=>'<kbd>'+k+'</kbd>').join('')+'</div></div>';
}
function title(text){return Array.from(text).map((ch,i)=>'<span style="--i:'+i+'">'+ch+'</span>').join('')}
function boot(parent,opts={}){
 const embedded=!!opts.embedded,root=document.createElement('div');
 root.id='relay';root.lang='zh-CN';root.className=embedded?'pk-embedded':'';
 root.innerHTML='<div class="pk-frame"><div class="pk-bg"></div><div class="pk-sky"></div><canvas class="pk-canvas" aria-hidden="true"></canvas><div class="pk-main"></div><header class="pk-head"></header><div class="pk-overlay"></div><div aria-live="polite" class="pk-toast"></div></div>';
 parent.appendChild(root);
 const frame=$(root,'.pk-frame'),bg=$(root,'.pk-bg'),sky=$(root,'.pk-sky'),main=$(root,'.pk-main'),hdr=$(root,'.pk-head'),veil=$(root,'.pk-overlay'),canvas=$(root,'canvas'),toast=$(root,'.pk-toast');
 const effects=sfx(),tts=window.MeetSpeech;
 let active=false,mode='timed',state='home',phaseBeforePause=null,lastShown=-1,startTime=0,accum=0,elapsed=0,cut=0,freezeElapsed=0,won=-1,match=[],quiz=[],hasFrame=0;
 let actorScene,notice,readIndex=0,filter='all',auto=false,readQueue=[],autoTimer,bookReturn='',missed=[],answerDeadline=0;
 const now=()=>performance.now();
 const live=()=>state==='race'||state==='count';
 function fit(){
  const vw=parent.clientWidth||innerWidth,vh=parent.clientHeight||innerHeight;
  const portrait=vw/vh<.95;
  const W=portrait?840:1600,H=portrait?clamp(840*vh/vw,1110,1910):clamp(1600*vh/vw,820,1030);
  const scale=Math.min(vw/W,vh/H);
  frame.style.width=W+'px';frame.style.height=H+'px';frame.style.setProperty('--scale',scale);
  frame.style.setProperty('--height',H+'px');frame.style.transform='translate(-50%,-50%) scale('+scale+')';
  root.classList.toggle('pk-vertical',portrait);root.classList.toggle('pk-short',portrait&&H<1320);
  root.classList.toggle('pk-tall',portrait&&H>1650);if(actorScene)actorScene.size(W,H,scale);
 }
 function inform(s){toast.textContent=s;toast.classList.add('visible');clearTimeout(notice);notice=setTimeout(()=>toast.classList.remove('visible'),1950)}
 function header(){
  const on=window.soundOn!==false;
  let left=mark(),right='';
  if(embedded)left=barButton('previous','arrow-left','上一页','上一页')+barButton('menu','layout-grid','课程目录','课程目录')+'<div class="pk-page">03 / 18</div>';
  if(state==='book')left=barButton('close-book','arrow-left','返回','返回')+'<strong>词汇图鉴</strong>';
  if(live()||state==='pause'||state==='finishing'){
   left=barButton('prompt','home','结束本局，返回起点','起点')+barButton('restart','refresh','重新开始','重开');
   right+=barButton('pause',state==='pause'?'player-play':'player-pause',state==='pause'?'继续比赛':'暂停比赛',state==='pause'?'继续':'暂停');
  }else if(state!=='book')right+=barButton('book','book-2','齐读词汇','齐读词汇');
  right+=barButton('audio',on?'volume':'volume-off',on?'关闭声音':'开启声音')+barButton('screen',document.fullscreenElement?'minimize':'maximize',document.fullscreenElement?'退出全屏':'全屏');
  if(embedded&&!live()&&state!=='pause'&&state!=='book')right+=barButton('next','arrow-right','下一页','下一页');
  hdr.innerHTML='<div>'+left+'</div><div>'+right+'</div>';
 }
 function change(name){
  state=name;root.dataset.state=name;veil.innerHTML='';header();
  toast.classList.remove('visible');sky.innerHTML='';main.inert=false;
  if(name==='home'||name==='result'||name==='book'){
   bg.style.backgroundImage='url('+D.arena+')';
   sky.innerHTML=garland()+confetti();
  }
  if(actorScene)actorScene.show(name);
 }
 function updateMode(){
  all(root,'[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode?'true':'false'));
  const node=$(main,'.pk-rule');
  if(node)node.innerHTML=mode==='timed'?'<b>30 秒</b>内，答对更多的一队获胜':'<b>15 个单词</b>，率先全部答对的一队获胜';
 }
 function home(){
  tts.stop();stopAuto();match=[];quiz=[];missed=[];won=-1;
  change('home');main.innerHTML=
  '<div class="pk-poster"><div class="pk-title">'+
   '<div class="pk-en"><i></i><span>SPORTS WORDS</span><i></i></div>'+
   '<h1 aria-label="单词接力 PK"><span class="pk-type">'+title('单词接力')+'</span><em>PK</em></h1>'+
   '<p>双人对战<span></span>看图选词</p></div>'+
  '<div class="pk-shine left"></div><div class="pk-shine right"></div>'+
  '<div class="pk-hero blue">'+png('sprinter1')+'</div><div class="pk-hero red">'+png('sprinter2m')+'</div>'+
  '<div class="pk-controls">'+
    '<div class="pk-mode" role="group" aria-label="比赛模式"><button data-pk="mode" data-mode="timed">'+icon('clock')+'30 秒挑战</button><button data-pk="mode" data-mode="sprint">'+icon('flag-check')+'15 题竞速</button></div>'+
    '<div class="pk-rule"></div>'+
    '<button class="pk-start" data-pk="start"><span>开始比赛</span>'+icon('chevrons-right')+'</button>'+
  '</div>'+
  '<div class="pk-keys">'+keySteps(0)+keySteps(1)+'</div>'+
  '<div class="pk-tip">'+icon('hand-click')+'可直接点选答案 <i></i> 答错停跑 1.5 秒</div></div>';
  updateMode();fit();
 }
 function buildLane(st){
  const {id,name,keys}=players[st.p],p=st.p;
  return '<section class="pk-panel team-'+p+'" aria-label="P'+id+' '+name+'" data-lane="'+p+'">'+
   '<div class="pk-score"><b>P'+id+'</b><strong>'+name+'</strong><span class="pk-leg"></span><span class="pk-scoreCount"><em>0</em><small></small></span></div>'+
   '<div class="pk-question"><div class="pk-picto"><img alt="请看运动图标" draggable="false"></div><div class="pk-feedback"></div></div>'+
   '<div class="pk-options">'+keys.map((k,i)=>'<button data-player="'+p+'" data-slot="'+i+'"><kbd>'+k+'</kbd><span></span></button>').join('')+'</div></section>';
 }
 function laneMark(p){
  return '<div class="pk-meter team-'+p+'"><b>P'+(p+1)+'</b><div class="pk-road"><i></i><span class="pk-stick" style="--m:26.66%"></span><span class="pk-stick" style="--m:53.33%"></span><span class="pk-stick" style="--m:80%"></span><div class="pk-fallback">'+png('sprinter'+(p+1))+'</div></div><em>0</em></div>';
 }
 function start(){
  stopAuto();tts.stop();effects.wake();
  change('count');missed=[];startTime=now();lastShown=-1;won=-1;elapsed=0;accum=0;
  quiz=questions(mode);match=[gameLane(0),gameLane(1)];
  bg.style.backgroundImage='url('+D.lanes+')';sky.innerHTML='';
  main.innerHTML='<div class="pk-arena"><div class="pk-timer"><small>'+(mode==='sprint'?'15 题竞速':'剩余时间')+'</small><span>00.0</span><b>s</b></div>'+
   '<div class="pk-track">'+laneMark(0)+laneMark(1)+'<div class="pk-finish-line"></div></div>'+
   '<div class="pk-boards">'+match.map(buildLane).join('')+'</div></div>';
  match.forEach(st=>{
   st.el=$(main,'[data-lane="'+st.p+'"]');st.mark=$(main,'.pk-meter.team-'+st.p);st.buttons=all(st.el,'[data-slot]');st.pic=$(st.el,'.pk-picto img');st.msg=$(st.el,'.pk-feedback');st.step=$(st.mark,'.pk-road i');st.proxy=$(st.mark,'.pk-fallback');st.leg=$(st.el,'.pk-leg');
   render(st);score(st)
  });
  updateClock(0);veil.innerHTML='<div class="pk-dim is-count"><div class="pk-count"><b>3</b><p>准备交棒！</p></div></div>';fit();
  if(!actorScene){try{actorScene=trackScene(canvas,frame);fit()}catch(err){console.warn('2D track view',err.message)}}
  if(actorScene){actorScene.show('count');actorScene.reset()}
  startTime=now();tick(startTime);run()
 }
 function render(st){
  if(!quiz[st.score]){
   const next=questions(mode);
   if(next[0].id===quiz[quiz.length-1].id)[next[0],next[1]]=[next[1],next[0]];
   quiz.push(...next);
  }
  const q=quiz[st.score];st.current=q;st.hit=false;st.stopped=false;st.lastMsg=null;
  st.el.classList.remove('pk-hit','pk-miss');st.msg.textContent='';
  st.pic.src=pics[q.id];
  st.buttons.forEach((b,i)=>{
   const k=q.options[st.p][i];$(b,'span').textContent=words[k][0];
   b.className='';b.dataset.q=String(st.score);b.setAttribute('aria-label',players[st.p].keys[i]+' '+words[k][0]);
  });
  if(state==='race'&&!st.seen.includes(q.id))st.seen.push(q.id);
 }
 function score(st){
  $(st.el,'.pk-scoreCount em').textContent=st.score;$(st.el,'.pk-scoreCount small').textContent=mode==='sprint'?' / '+wordsN:' 题';
  $(st.mark,'em').textContent=st.score;
  st.leg.textContent=st.score===wordsN&&mode==='sprint'?'冲线！':(mode==='timed'&&st.score>=wordsN?'第 '+(1+Math.floor(st.score/wordsN))+' 圈 · ':'')+'第 '+Math.min(4,1+Math.floor(st.score%wordsN/4))+' 棒';
  const pc=progress(st.score)*100+'%';st.step.style.width=pc;st.proxy.style.left=pc;
 }
 function progress(score){return mode==='sprint'?clamp(score/wordsN):score>0&&score%wordsN===0?1:score%wordsN/wordsN}
 function choose(p,k){
  if(!active||state!=='race'||!match[p]||!Number.isInteger(k)||k<0||k>3)return;
  const t=now();tick(t);if(state!=='race')return;
  const s=match[p];
  if(s.block>elapsed||s.hit||s.stopped)return;
  const answer=s.current.options[p][k],q=s.current.id;
  if(q===answer){
   s.score++;s.hit=true;s.last=elapsed;s.block=elapsed+lock;
   s.buttons[k].classList.add('is-right');s.el.classList.add('pk-hit');
   const pass=[4,8,12].includes(s.score%wordsN);
   s.msg.innerHTML=icon('check')+(pass?'传棒成功！':'答对了！');
   score(s);effects.hit(p,pass);if(actorScene)actorScene.advance(p,progress(s.score),elapsed,pass,s.score);
   if(s.score===wordsN&&mode==='sprint'){finish(p,elapsed);return}
  }else{
   s.faults.push({q,answer});s.stopped=true;s.block=elapsed+penalty;
   s.el.classList.add('pk-miss');s.buttons[k].classList.add('is-wrong');effects.error();
   s.msg.innerHTML=icon('clock')+'停跑 1.5 秒';
  }
 }
 function updateClock(e){
  const tm=$(main,'.pk-timer');
  if(!tm)return;
  const v=mode==='timed'?Math.ceil(Math.max(0,limit-e)/100)/10:e/1000;
  const s=v.toFixed(1);const counter=$(tm,'span');if(counter.textContent!==s)counter.textContent=s;
  tm.classList.toggle('pk-ending',mode==='timed'&&v<=5)
 }
 function tick(t){
  if(!active)return;
  if(state==='count'){
   const n=accum+Math.max(0,t-startTime),step=Math.floor(n/735);
   if(n>=prep){
    change('race');accum=elapsed=0;startTime=t;
    match.forEach(s=>s.seen.push(s.current.id));return
   }
   if(step!==lastShown){lastShown=step;const num=$(veil,'b');num.textContent=step>=3?'GO!':String(3-step);num.classList.toggle('go',step>=3);
    if(!reduce.matches&&num.animate)num.animate([{transform:'scale(1.23)',opacity:.48},{transform:'scale(.99)',opacity:1}],{duration:220,easing:'ease-out'});
    if(step>=3)effects.go();else effects.tick();
   }
  }else if(state==='race'){
   elapsed=accum+Math.max(0,t-startTime);
   if(mode==='timed'&&elapsed>=limit){
    updateClock(limit);
    const diff=match[0].score-match[1].score;finish(diff===0?-1:diff>0?0:1,limit);return;
   }
   updateClock(elapsed);
   for(const s of match){
    if((s.hit||s.stopped)&&elapsed>=s.block){render(s)}
    else if(s.stopped){
     const mm=(Math.ceil(Math.max(0,s.block-elapsed)/100)/10).toFixed(1);
     if(s.lastMsg!==mm){s.lastMsg=mm;s.msg.innerHTML=icon('clock')+'停跑 '+mm+' 秒'}
    }
   }
  }
 }
 function animate(t){
  hasFrame=0;if(!active)return;
  if(live())tick(t);
  if(actorScene&&['count','race','finishing'].includes(state))actorScene.paint(match,elapsed+(state==='finishing'?now()-cut:0),t/1000,won);
  if(state==='finishing'&&now()-cut>=720)result();
  if(live()||state==='finishing')hasFrame=requestAnimationFrame(animate)
 }
 function run(){if(!hasFrame)hasFrame=requestAnimationFrame(animate)}

 function pause(confirm=false){
  if(!live())return;
  const t=now();tick(t);if(!live())return;
  phaseBeforePause=state;accum+=Math.max(0,t-startTime);state='pause';root.dataset.state=state;header();tts.stop();
  main.inert=true;
  veil.innerHTML='<div class="pk-dim"><div class="pk-pause-box">'+
    png('sprint','pk-pause-pet')+'<h2>'+(confirm?'结束这场比赛？':'比赛暂停')+'</h2><p>'+(confirm?'本局进度将被清除。':'两队的计时和答题进度已暂停。')+'</p>'+
    '<button class="pk-start" data-pk="resume">'+icon('player-play')+'继续比赛</button><div class="pk-more"><button data-pk="restart">'+icon('refresh')+'重开一局</button><button data-pk="home">'+icon('home')+'返回起点</button>'+(embedded?'<button data-pk="menu">'+icon('layout-grid')+'目录</button>':'')+'</div></div></div>';
 }
 function resume(){
  if(state!=='pause')return;
  state=phaseBeforePause;root.dataset.state=state;main.inert=false;header();
  startTime=now();lastShown=-1;effects.wake();
  veil.innerHTML=state==='count'?'<div class="pk-dim is-count"><div class="pk-count"><b></b><p>准备交棒！</p></div></div>':'';
  tick(startTime);run()
 }
 function finish(p,e){
  if(state!=='race')return;
  state='finishing';root.dataset.state=state;elapsed=e;cut=now();won=p;header();main.inert=true;
  hdr.inert=true;missed=Array.from(new Set(match.flatMap(s=>s.faults.map(e=>e.q))));
  effects.win();run()
 }
 function result(){
  hdr.inert=false;change('result');
  const tie=won===-1,champ=tie?'平分秋色！':players[won].name+'获胜！';
  main.innerHTML='<div class="pk-result"><div class="pk-results-title">'+icon('trophy')+'<h2>'+champ+'</h2><p>'+(mode==='sprint'?'15 题竞速 · 冲线用时 '+fmt(elapsed)+' 秒':'30 秒挑战 · '+(tie?'双方答对题数相同':'答对题数最多的一队获胜'))+'</p></div>'+
   '<div class="pk-standings">'+match.map(s=>{
    const count=s.faults.length;
    return '<div class="pk-standing team-'+s.p+(won===s.p?' champ':'')+'">'+png('sprinter'+(s.p+1))+'<div><label>P'+(s.p+1)+' '+players[s.p].name+'</label><div><b>'+s.score+'</b> '+(mode==='sprint'?'/ 15':'题')+'</div><small>答错 '+count+' 次</small></div></div>'
   }).join('')+'</div><div class="pk-review"><strong>'+(missed.length?'错词回顾':'本局回顾')+'</strong>'+(missed.length?'<div>'+missed.map(id=>'<button data-pk="listen-word" data-id="'+id+'">'+icon('volume')+words[id][0]+' <small>'+words[id][1]+'</small></button>').join('')+'</div>':'<span>'+(match.some(s=>s.score>0)?'没有错词！试着用英语介绍你喜欢的运动。':'还没答题。先读一读运动词汇，再来挑战吧。')+'</span>')+'</div>'+
   '<div class="pk-actions"><button class="pk-second" data-pk="home">'+icon('home')+'返回起点</button><button class="pk-start" data-pk="start">'+icon('refresh')+'再来一局</button><button class="pk-second" data-pk="'+(missed.length?'missed':'book')+'">'+icon('book-2')+(missed.length?'复习错词':'全班齐读')+'</button></div></div>';
  fit()
 }
 function idsToRead(){
  if(filter==='missed'&&missed.length)return missed.slice();
  if(filter==='seen'&&match.length)return Array.from(new Set(match.flatMap(s=>s.seen)));
  return words.map((_,i)=>i)
 }
 function book(what='all'){
  if(live()||state==='pause')return;
  if(state!=='book')bookReturn=state;
  stopAuto();filter=what;change('book');let ids=idsToRead();readIndex=ids[0]??0;
  const tab=(k,label)=>'<button data-pk="filter" data-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+label+'</button>';
  main.innerHTML='<div class="pk-book"><div class="pk-book-bar"><div><h2>Sports Words</h2><span>全班齐读</span></div><div class="pk-book-tabs">'+
    tab('all','全部 '+wordsN)+(match.length&&match[0].seen.length?tab('seen','本局出现'):'')+(missed.length?tab('missed','错词 '+missed.length):'')+'</div>'+
    '<button class="pk-second pk-auto" data-pk="auto">'+icon('player-play')+'连续朗读</button></div>'+
    '<div class="pk-library"><div class="pk-grid">'+ids.map(id=>{
     let info='';
     if(filter==='missed')info='<small>'+match.filter(s=>s.faults.some(e=>e.q===id)).map(s=>'P'+(s.p+1)).join(' · ')+'</small>';
     return '<button data-pk="word" data-id="'+id+'"><img alt="" src="'+pics[id]+'"><div><b>'+words[id][0]+'</b><span>'+words[id][1]+'</span></div>'+info+'</button>'
    }).join('')+'</div><div class="pk-example"></div></div></div>';
  showExample(readIndex);fit()
 }
 function showExample(id){
  const ids=idsToRead(),idx=ids.indexOf(id);readIndex=id;
  all(main,'[data-pk=word]').forEach(el=>{el.classList.toggle('is-chosen',+el.dataset.id===id);el.setAttribute('aria-pressed',String(+el.dataset.id===id))});
  const box=$(main,'.pk-example'),w=words[id];if(!box)return;
  const mistaken=filter==='missed'?match.flatMap(s=>s.faults.filter(e=>e.q===id).map(e=>'P'+(s.p+1)+' 误选 '+words[e.answer][0])):[];
  box.innerHTML='<div class="pk-which"><button data-pk="prev-word" aria-label="上一个词">'+icon('chevron-left')+'</button>'+pad(idx+1)+' / '+pad(ids.length)+'<button data-pk="next-word" aria-label="下一个词">'+icon('chevron-right')+'</button></div>'+
   '<img src="'+pics[id]+'" alt="'+w[1]+'"><div class="pk-lexeme"><button data-pk="read-word">'+w[0]+icon('volume')+'</button><p>'+w[1]+'</p></div>'+
   '<button class="pk-sentence" data-pk="read-sentence"><small>'+icon('volume')+' 听例句</small><span>'+w[2]+'</span></button>'+
   (mistaken.length?'<div class="pk-mistaken">'+Array.from(new Set(mistaken)).join(' · ')+'</div>':'');
 }
 function stopAuto(){
  clearTimeout(autoTimer);auto=false;tts.stop();
  const btn=$(main,'.pk-auto');if(btn)btn.innerHTML=icon('player-play')+'连续朗读'
 }
 function play(id,then){
  if(window.soundOn===false){inform('请先开启右上角的声音');stopAuto();return}
  tts.say(id,then)
 }
 function autoRead(){
  if(auto){stopAuto();return}
  auto=true;readQueue=idsToRead();
  const btn=$(main,'.pk-auto');btn.innerHTML=icon('player-stop')+'停止朗读';
  function next(){
   if(!auto||!active||state!=='book')return;
   const id=readQueue.shift();
   if(id==null){stopAuto();return}
   showExample(id);play(id,()=>{if(auto)autoTimer=setTimeout(next,1250)})
  }
  next()
 }
 function manually(step=0,id){
  stopAuto();const ids=idsToRead(),idx=ids.indexOf(readIndex);
  if(id==null)id=ids[(idx+step+ids.length)%ids.length];
  showExample(id);play(id)
 }
 function soundChanged(){
  if(window.soundOn===false){stopAuto();tts.stop()}else effects.wake();
  effects.mute();header()
 }
 function action(el){
  const cmd=el.dataset.pk;
  if(!active||!cmd||state==='finishing')return;
  effects.wake();
  if(cmd==='screen'){
   try{const out=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
    if(out)out.catch(()=>inform('可按 F11 全屏'));else inform('可按 F11 全屏')}catch{inform('可按 F11 全屏')}
  }else if(cmd==='audio'){
   window.soundOn=!window.soundOn;soundChanged();opts.sound?.(window.soundOn);
   if(window.soundOn)effects.ping();
  }else if(cmd==='start'||cmd==='restart'){start()}
  else if(cmd==='mode'){mode=el.dataset.mode;updateMode();effects.ping()}
  else if(cmd==='pause'){if(state==='pause')resume();else pause()}
  else if(cmd==='prompt'){if(state==='pause')home();else pause(true)}
  else if(cmd==='resume'){resume()}
  else if(cmd==='home')home();
  else if(cmd==='menu'){if(live())pause();stopAuto();opts.menu?.()}
  else if(cmd==='previous')opts.prev?.();
  else if(cmd==='next')opts.next?.();
  else if(cmd==='close-book'){stopAuto();if(bookReturn==='result')result();else home()}
  else if(cmd==='book'||cmd==='missed'){book(cmd==='missed'?'missed':'all')}
  else if(cmd==='filter'){book(el.dataset.filter)}
  else if(cmd==='word'){manually(0,+el.dataset.id)}
  else if(cmd==='read-word')manually();
  else if(cmd==='read-sentence'){stopAuto();play(readIndex+wordsN)}
  else if(cmd==='prev-word')manually(-1);
  else if(cmd==='next-word')manually(1);
  else if(cmd==='auto')autoRead();
  else if(cmd==='listen-word')play(+el.dataset.id);
 }
 function canKey(){return active&&!(embedded&&document.getElementById('menu')?.classList.contains('open'))}
 root.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-slot]');if(!b||e.button!==0||!canKey())return;
  e.preventDefault();choose(+b.dataset.player,+b.dataset.slot)
 });
 root.addEventListener('click',e=>{
  if(!canKey())return;
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-slot')){if(e.detail===0)choose(+btn.dataset.player,+btn.dataset.slot)}
  else action(btn)
 });
 function keys(e){
  if(!canKey()||e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.key.toLowerCase(),k=codes.indexOf(e.code);
  const ix=k>=0?k:['a','s','d','f','j','k','l',';'].indexOf(key==='；'?';':key);
  const cancel=()=>{e.preventDefault();e.stopImmediatePropagation()};
  const target=e.target.closest?.('button');
  if(ix>=0){cancel();if(!e.repeat)choose(Math.floor(ix/4),ix%4);return}
  if(key===' '||key==='p'||key==='escape'||key==='r'){
   if(key===' '&&target&&target.matches(':focus-visible')&&!live()&&state!=='pause'){e.stopImmediatePropagation();return}
   cancel();if(e.repeat)return;
   if(key==='escape'&&state==='book'){action($(root,'[data-pk=close-book]'));return}
   if(key==='r'&&state!=='book'&&state!=='finishing'){start();return}
   if((key==='p'||key===' '||key==='escape')&&live())pause();
   else if(state==='pause')resume();
   else if(key===' '&&['home','result'].includes(state))start();
   return;
  }
  if(key==='m'&&embedded){cancel();if(!e.repeat){pause();stopAuto();opts.menu?.()}return}
  if(key.startsWith('arrow')||['pagedown','pageup','home','end'].includes(key)){
   cancel();if(e.repeat)return;
   if(state==='book'){if(key==='arrowright')manually(1);if(key==='arrowleft')manually(-1);return}
   if(live()||state==='pause'||state==='finishing')return;
   if(embedded){if(['arrowright','pagedown'].includes(key))opts.next?.();if(['arrowleft','pageup'].includes(key))opts.prev?.();if(key==='home')opts.home?.()}
  }
 }
 addEventListener('keydown',keys,true);
 addEventListener('resize',fit);document.addEventListener('fullscreenchange',()=>{if(active){header();fit()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stopAuto();pause()}});
 function enter(){active=true;root.hidden=false;hdr.inert=false;effects.mute();home();fit()}
 function leave(){active=false;root.hidden=true;stopAuto();clearTimeout(notice);if(hasFrame)cancelAnimationFrame(hasFrame);hasFrame=0;actorScene?.show('none');main.innerHTML='';sky.innerHTML='';veil.innerHTML='';state='none'}
 return {enter,leave,pause,soundChanged,get state(){return state}}
}

/* The match covers four legs. Each exchange is animated between two independently driven runners. */
function trackScene(canvas,frame){
 if(!M||!T)throw Error('WebGL not available');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'}),scene=new T.Scene(),cam=new T.OrthographicCamera(0,1600,900,0,.1,6400);
 renderer.outputEncoding=T.sRGBEncoding;renderer.setClearColor(0,0);cam.position.z=900;
 let vw=1600,vh=900,vertical=false,ready=true,lastDraw=0;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;frame.classList.remove('pk-3d')});
 canvas.addEventListener('webglcontextrestored',()=>{ready=true;frame.classList.add('pk-3d')});
 const teams=players.map((x,p)=>{
  const members=(p?[4,2,1,4]:[0,3,5,0]).map((style,l)=>{
   const actor=M.runner({kit:x.kit,style,bib:p+1});scene.add(actor);actor.visible=l===0;return actor
  });
  const stick=M.baton(null,x.kit);M.hold(members[0],stick,0);
  return {members,stick,sec:0,from:0,to:0,at:-1000,pass:false,round:0,leg:0,prev:0};
 });
 const pet=M.bunny(scene);pet.rotation.y=-.37;
 function size(w,h,s){
  vw=w;vh=h;vertical=w<1000;
  cam.top=h;cam.right=w;cam.updateProjectionMatrix();
  const ratio=clamp(s*(devicePixelRatio||1),.61,1.35);
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
 }
 function show(state){
  canvas.style.display=['count','race','finishing','pause'].includes(state)?'block':'none';
  frame.classList.toggle('pk-3d',ready);
 }
 function reset(){
  for(const m of teams){
   Object.assign(m,{from:0,to:0,sec:0,at:-2000,leg:0,prev:0,pass:false,round:0});
   m.members.forEach((o,l)=>{o.visible=l===0});M.hold(m.members[0],m.stick,0)
  }
 }
 function position(m,t){
  const u=smooth((t-m.at)/(m.pass?550:352));
  return m.from+(m.to-m.from)*u
 }
 function advance(p,f,t,pass,score){
  const m=teams[p];m.from=f<m.to?0:position(m,t);m.to=f;m.at=t;m.pass=pass;
  m.prev=m.leg;m.leg=score%15===0?3:Math.min(3,Math.floor(score%15/4));
 }
 function paint(match,t,s,won){
  if(!ready||s-lastDraw<(reduce.matches?.084:.024))return;
  lastDraw=s;
  const track=$(frame,'.pk-track');if(!track)return;
  const trackX=track.offsetLeft,trackY=track.offsetTop;
  teams.forEach((m,p)=>{
   const st=match[p],road=$(st.mark,'.pk-road'),d=(t-m.at),pass=m.pass&&d<574&&!reduce.matches;
   const u=clamp(d/550),f=reduce.matches?m.to:position(m,t);
   const x0=trackX+st.mark.offsetLeft+road.offsetLeft,w=road.clientWidth;
   const x=x0+w*f,y=vh-(trackY+st.mark.offsetTop+st.mark.offsetHeight*.95);
   const height=Math.min(vertical?78:99,st.mark.offsetHeight*.89),scale=height/1.925;
   const speed=clamp((m.pass?620:456)-d,0,126)/126;
   const ph=f*w/(scale*2.42)*Math.PI*2+p*.6;
   const currentLeg=pass?m.prev:m.leg,lead=m.members[currentLeg];
   for(const o of m.members)o.visible=false;
   const run=(o,xx,pose,phase,options={})=>{
    o.visible=true;o.position.set(xx,y,p*140);o.scale.setScalar(scale);o.rotation.y=pose==='cheer'?.137:1.152;
    M.pose(o,pose,phase,reduce.matches?0:s,options);
   };
   if(pass){
    const hand=smooth((u-.14)/.46)*(1-smooth((u-.64)/.33));
    const front=m.members[m.leg],base=x+(.84-u)*scale*.47;
    run(lead,base-scale*.34,'run',ph,{arm:0,reach:hand});
    run(front,base+scale*(1.03-.22*hand),'run',ph-2.62,{arm:1,reach:hand,back:true});
    M.hold(u<.56?lead:front,m.stick,u<.56?0:1,u<.73?'pass':'carry');
   }else{
    const pose=won===p&&d>296?'cheer':st.stopped?'stumble':speed>0&&!reduce.matches?'run':'ready';
    run(lead,x,pose,ph);M.hold(lead,m.stick,0);
   }
  });
  pet.position.set(vw-(vertical?43:76),vh-(trackY+track.offsetHeight*.81),2);
  pet.scale.setScalar(vertical?50:81);pet.userData.wave(reduce.matches?0:s);
  renderer.render(scene,cam);
 }
 return {size,show,reset,advance,paint}
}
window.WordRelay={boot,mark,garland,confetti};
if(document.body.hasAttribute('data-pk-only')){
 window.soundOn=true;
 const api=boot(document.body);window.MeetMatch=api;api.enter()
}
})();