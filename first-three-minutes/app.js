(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const icon=k=>window.symbols[k]||'';
all('[data-ic]').forEach(el=>el.outerHTML=icon(el.dataset.ic));
const main=$('#content'),overlay=$('#overlay'),detail=$('#detail'),tools=$('#modelTools'),world=$('#world');
const id=n=>String(n).padStart(2,'0'),safe=n=>Math.max(0,Math.min(8,n)),motion=matchMedia('(prefers-reduced-motion:reduce)');
const pages=['课前三分钟','学习的起点，一定要等铃声吗？','三把尺子','同一范式，四种表达','口算打卡与说题','定、备、展、问、接','教研与课堂现场','成效与反思','让学习主动开始'];
const checks=[
 ['看主角是谁','三分钟里，是学生在经历，还是学生在等待？教师退后一步、学生站到前面，哪怕只是讲一道题、提一个问题、做一个演示，学习的性质就变了。','从“被组织者”到“主讲人”'],
 ['看思维有没有先动','三分钟最容易被矮化成“活跃气氛”。学力课堂追求的是“思维预热”。语文组织表达、数学暴露思路、英语调用语言、科学遭遇问题。','看学生想清楚了什么'],
 ['看能不能接上正课','三分钟装不下完整历程，但可以做正课深度学习的第一棒。学生讲完思路，教师追问“还有不一样的想法吗”，三分钟就汇入正课的“历思”。','为正课接上第一棒']
];
const subjects=[
 ['语文','讲一个故事，分享一段表达','选材—试讲—调整语气—面对听众','学生讲述、同伴点评','接阅读表达、习作'],
 ['数学','说一道题，讲一个思路','选题—理思路—说过程—应对追问','学生说题、暴露思维','接探究、历思'],
 ['英语','用英语完成一件小事','组织句子—练习发音—站到台前—互动','话题展示、角色扮演','接语用任务'],
 ['科学','呈现一个“为什么”','选现象—做演示—提问题—猜解释','小实验、小现象、小问题','接探究、历悟']
];
const keepSteps=s=>s.replace(/[^—]+—?/g,'<span class="phrase">$&</span>');
const headings=['学科','微任务','学生经历链','三分钟样态','正课承接'];
const steps=[
 ['定任务','对着正课目标设计一个微任务','一个故事、一道说题、一个话题展示、一个小现象。任务不求大，但要有经历空间。'],
 ['备经历','选材、理思路、组织语言、试讲','学生课前选材、理思路、组织语言、试讲试演。准备的过程本身就是一次经历。'],
 ['展过程','展示“怎么想”','学生站到前面，讲自己怎么想、怎么说清楚、怎么用英语完成任务、怎么发现问题。'],
 ['问思维','同伴质疑，教师追问一句','“还有不一样的想法吗？”“你为什么这样想？”让展示走向思维互动。'],
 ['接正课','把问题和思路接入“历思”“历悟”','教师顺势把三分钟里的问题、思路、现象接入正课，让三分钟成为正课第一棒。']
];
const work=[['25 × 104','我第一步先做什么？为什么这样做？'],['25 × (100 ＋ 4)','我把 104 拆成 100 ＋ 4。'],['25 × 100 ＝ 2500','先算 25 × 100。'],['25 × 4 ＝ 100','再算 25 × 4。'],['2500 ＋ 100 ＝ 2600','最后相加。当学生把“怎么想的”说出来，他才真正在经历自己的思维。']];
const results=[
 ['三件事','统一认识、学科建模、教研跟进','<ul><li>统一认识，提出“三不看、三看”。</li><li>学科建模，形成四科基本范式。</li><li>教研跟进，通过课例研磨、微环节观察、课后复盘持续改进。</li></ul>'],
 ['两年成效','从“等上课”到“先学习”','<p>学生敢说了、会问了，教师更愿意退后一步了。课前三分钟从“等上课”走向“先学习”。</p>'],
 ['三个警惕','把学习历程前置','<ul><li><b>防表演化</b>，不能变成少数学生的舞台。</li><li><b>防碎片化</b>，不能三分钟热闹、正课照旧。</li><li><b>防形式化</b>，不能为做而做。</li></ul>']
];
const photos=['教研讨论','围桌交流','小组研讨','学生说题','学生展示《四季》','学生站到台前','小组展示','教研交流'];
const state=[0,0,0,0,0,0,0,0,0],readPage=()=>safe((parseInt(location.hash.slice(1),10)||1)-1);
let page=-1,cycle=0,calc=0,see=false,photo=0,notifyTimer,opener;
world.addEventListener('cycle-select',e=>{if(page===1){cycle=e.detail;updateModel()}});
world.addEventListener('book-select',e=>{if(page===5)setTab(e.detail)});
const notify=s=>{let n=$('#notice');n.textContent=s;n.hidden=false;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>n.hidden=true,2600)};
let ms=180000,end=0,lastSec=-1;
function paintTime(){
 if(end){ms=Math.max(0,end-Date.now());if(!ms){end=0;notify('三分钟时间到');studio.ring();}}
 const s=Math.ceil(ms/1000);
 const code=id(Math.floor(s/60))+':'+id(s%60);
 if(s!==lastSec){$('#digital').textContent=$('#timerNumber').textContent=code;lastSec=s}
 $('#timer').classList.toggle('counting',!!end);
 $('#timer').classList.toggle('over',s===0);
 $('#timeLine').style.transform='scaleX('+ms/180000+')';
 const mark=end?'running':ms===180000?'start':ms===0?'finished':'continue';
 if($('#runTimer').dataset.mark===mark)return;
 $('#runTimer').dataset.mark=mark;
 $('#runTimer').innerHTML=icon(end?'player-pause':'player-play')+(end?'暂停':!s?'重新计时':ms===180000?'开始计时':'继续');
}
function timerTime(){return {ms:end?Math.max(0,end-Date.now()):ms,active:!!end}}
const studio=window.createStudio(world,timerTime);
$('#runTimer').onclick=()=>{if(end){ms=Math.max(0,end-Date.now());end=0}else{if(!ms)ms=180000;end=Date.now()+ms;studio.ring()}paintTime();studio.invalidate()};
$('#resetTimer').onclick=()=>{ms=180000;end=0;paintTime();studio.invalidate()};
paintTime();setInterval(()=>{if(end)paintTime()},200);
const scaleKey='wbyx.classroom.textPercent';
function scale(v,save=false){
 const range=$('#font');range.value=Number.isFinite(+v)?+v:100;
 let val=+range.value;
 document.documentElement.style.setProperty('--scale',val/100);
 document.body.classList.toggle('large',val>=130);
 $('#percent').textContent=val+'%';range.setAttribute('aria-valuetext',val+'%');
 all('[data-size]').forEach(e=>e.setAttribute('aria-pressed',Number(e.dataset.size)===val));
 if(save)try{localStorage.setItem(scaleKey,String(val))}catch{}
}
let pct;try{pct=localStorage.getItem(scaleKey)}catch{}
scale(pct||100);
$('#font').oninput=e=>scale(e.target.value,true);
all('[data-by]').forEach(b=>b.onclick=()=>scale(+$('#font').value+Number(b.dataset.by),true));
all('[data-size]').forEach(b=>b.onclick=()=>scale(+b.dataset.size,true));
function closePop(focus=false){
 all('.pop').forEach(e=>e.hidden=true);
 if(opener){opener.setAttribute('aria-expanded','false');if(focus)opener.focus({preventScroll:true});opener=null}
}
for(const [a,b] of [['#type','#sizePane'],['#timer','#timePane']]){
 $(a).onclick=()=>{const closed=$(b).hidden;closePop();if(!closed)return;opener=$(a);opener.setAttribute('aria-expanded','true');$(b).hidden=false;$(a==='#type'?'#font':'#runTimer').focus({preventScroll:true})};
 $(a).setAttribute('aria-expanded','false')
}
all('[data-close]').forEach(b=>b.onclick=()=>closePop(true));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pop,#type,#timer')) closePop()},true);
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('可按 F11 进入全屏')}};
document.addEventListener('fullscreenchange',()=>{const b=$('#full');b.innerHTML=icon(document.fullscreenElement?'minimize':'maximize');b.title=document.fullscreenElement?'退出全屏':'全屏';b.setAttribute('aria-label',b.title)});
const btn=(act,label,ic='',cls='text')=>'<button class="'+cls+'" data-action="'+act+'">'+icon(ic)+label+'</button>';
function tabs(names,act='sel',cls=''){
 return '<div class="tabs '+cls+'" role="group">'+names.map((name,i)=>'<button data-'+act+'="'+i+'" aria-pressed="'+(i===state[page])+'">'+name+'</button>').join('')+'</div>';
}
const head=(label,title)=>'<div class="kicker">'+label+'</div><h2>'+title+'</h2>';
const quote=s=>'<div class="quote">'+s+'</div>';
const swap=s=>'<div class="swap">'+s+'</div>';
const note=(text)=>'<div class="model-note">'+text+'</div>';
function textBody(){
 let i=state[page];
 switch(page){
  case 1: return '<div class="subhead">'+['从“老师开始讲”算起？','把学习的起点向前移'][i]+'</div><p>'+['把“开始学习”等同于“老师开始讲”，课前三分钟常常只用来维持纪律、收心、备文具。','如果“经历”是课堂的正中央，学习的发生就不该等到教师开讲之后。课前三分钟装不下完整历程，但能装下历程的开端。'][i]+'</p>'+quote(i?'课前三分钟，是被低估的“学力起点”。':'学生是否真正经历了困惑、思考、领悟与创造？');
  case 2:return '<div class="subhead">'+checks[i][0]+'</div><p>'+checks[i][1]+'</p>'+quote(checks[i][2]);
  case 3:return '<dl>'+subjects[i].slice(1).map((x,k)=>'<div><dt>'+headings[k+1]+'</dt><dd>'+(k===1?keepSteps(x):x)+'</dd></div>').join('')+'</dl>'+btn('compare','四科对照','table');
  case 4:return (i===0?'<div class="subhead">结果的训练</div><p>口算打卡，效果看得见、操作简单。但三分钟里只有“算对了几道”，没有“想清楚了什么”，就仍然停留在训练。</p>'+quote('关注答案是否正确。')+btn('explain','看学生怎样说题','arrow-right','primary forward'):'<div class="subhead">过程的可视化</div><p>“我第一步先做什么，为什么这样做？”<br>“我原来怎么想，后来怎么改？”</p><div id="mathText"></div>');
  case 5:return '<div class="subhead">'+steps[i][1]+'</div><p>'+steps[i][2]+'</p>'+quote('老师退后一步，学生向前一步。<br>三分钟不求完整，但求接得上。');
  case 7:return '<div class="subhead">'+results[i][1]+'</div>'+results[i][2]+(i===0?btn('look','三不看、三看','list'):quote(i===1?'学生敢说了、会问了。':'三分钟要接得上正课。'));
  default:return '';
 }
}
function content(){
 switch(page){
  case 0:return '<div class="hero"><div class="kicker">学力课堂的校本小切口</div><h1 aria-label="课前三分钟"><span>课前</span><em>三分钟</em></h1><div class="subtitle">学力课堂的第一个发生点</div><div class="by"><strong>宝鸡市渭滨第一学校　邵晓强</strong><span>2026 年 12 月 25 日</span></div>'+btn('begin','开始分享','arrow-right','primary forward begin')+'</div>';
  case 1:return head('从理念到落点','学习的起点，<br>一定要等铃声吗？')+tabs(['传统惯性','我们的追问'])+swap(textBody());
  case 2:return head('三把尺子','这三分钟，有没有<br>“学力含量”？')+tabs(['01　主角','02　思维','03　承接'])+swap(textBody());
  case 3:return head('四科贯通','同一范式，四种表达')+tabs(subjects.map(x=>x[0]))+swap(textBody());
  case 4:return head('数学课前三分钟','口算打卡 <i class="neq">≠</i> 说题')+tabs(['口算打卡','说题'])+swap(textBody());
  case 5:return head('五步落地','定、备、展、问、接')+tabs(steps.map(x=>x[0]),'sel','five')+swap(textBody());
  case 6:return '<div class="photoTop">'+head('两年实践','教研与课堂现场')+'</div><div class="album"><button data-action="enlarge" class="mainPhoto" aria-label="放大当前照片"><img id="bigPhoto" alt=""><span>'+icon('zoom-in')+'</span></button><div class="strip">'+photos.map((x,i)=>'<button data-photo="'+i+'" aria-label="'+x+'"><img src="assets/p'+(i+1)+'.webp" alt="'+x+'"><b>'+id(i+1)+'</b></button>').join('')+'</div></div><div class="photoFoot"><button data-action="backpic" aria-label="上一张">'+icon('chevron-left')+'</button><span id="photonum"></span><button data-action="nextpic" aria-label="下一张">'+icon('chevron-right')+'</button></div>';
  case 7:return head('两年实践','成效与反思')+tabs(results.map(x=>x[0]))+swap(textBody());
  case 8:return '<div class="closing">'+head('结语','三分钟很短，<br>三分钟也可以很长。')+'<p>短到装不下一个完整教学环节，长到足以让一个孩子第一次站上讲台，说出自己的思路。</p>'+quote('让课前三分钟成为学力的第一个发生点，<br>而不是课堂的第一个过场。')+'<p class="fine">一个微环节的改变，可以撬动课堂生态的变化。每一位老师，都可以从下一节课开始做这件事。</p>'+btn('beginning','回到封面','arrow-back-up')+'</div>';
 }
}
function showPicture(i){
 photo=(i+8)%8;
 const img=$('#bigPhoto'),src='assets/p'+(photo+1)+'.webp';
 if(img){
   img.src=src;img.alt=photos[photo];
   all('[data-photo]').forEach((b,j)=>b.setAttribute('aria-pressed',j===photo));
   $('#photonum').textContent=id(photo+1)+' / 08';
   if(!motion.matches)img.animate([{opacity:.35,transform:'translate3d(8px,0,0) rotateY(6deg)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'});
 }
 if(overlay.open && $('#lightbox')){$('#lightbox').src=src;$('#lightbox').alt=photos[photo];$('.dialogbar h2').textContent='教研与课堂现场　'+id(photo+1)+' / 08'}
}
function mathUpdate(){
 if(!$('#mathText'))return;
 $('#mathText').innerHTML='<div class="expr">'+work[calc][0]+'</div><p>'+work[calc][1]+'</p>';
 const hint=['拆分 104','先算 25 × 100','再算 25 × 4','最后相加','重新演示'];
 tools.innerHTML='<div class="stepper"><button data-action="backcalc" aria-label="退回一步" '+(calc?'':'disabled')+'>'+icon('chevron-left')+'</button><span>'+(calc+1)+' / 5</span>'+btn('advance',hint[calc],calc===4?'refresh':'arrow-right','primary forward')+'</div>';
}
function updateModel(){
 let i=state[page];
 tools.innerHTML='';
 if(page===0 || page===8)tools.innerHTML=btn('turn','拖动旋转','rotate-360','direction');
 if(page===1)tools.innerHTML='<div class="four">'+['历惑','历思','历悟','历创'].map((x,j)=>'<button data-cycle="'+j+'" aria-pressed="'+(cycle===j)+'">'+x+'</button>').join('')+'</div>';
 if(page===2)tools.innerHTML=note('价值在于它是否为正课接上了第一棒。');
 if(page===3)tools.innerHTML=note('学生带任务准备、带经历展示、带问题回课堂。<br>教师退后一步、追问一句、接上一棒。');
 if(page===4){
    if(i)mathUpdate();else tools.innerHTML=btn('answer',see?'收起结果':'显示口算结果',see?'refresh':'calculator','outline');
 }
 if(page===5)tools.innerHTML='<span class="booktip">点击书脊切换</span>'+btn('nextstep',i===4?'回到定任务':'下一步　'+steps[i+1][0],i===4?'refresh':'arrow-right','outline forward');
 if(page===7)tools.innerHTML=note('统一认识　·　学科建模　·　教研跟进');
 if(page===6)showPicture(photo);
 studio.change(page,page===1?cycle:i,page===4&&i?calc:0,page===4&&!i&&see);
}
function setTab(i){
 if(!$('.swap'))return;
 state[page]=i;
 if(page===4){calc=0;see=false}
 all('[data-sel]').forEach((e,k)=>e.setAttribute('aria-pressed',k===i));
 $('.swap').innerHTML=textBody();
 if(!motion.matches)$('.swap').animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
 updateModel()
}
function go(n){
 closePop();
 if(overlay.open)overlay.close();
 page=safe(n);document.body.dataset.page=page+1;
 history.replaceState(null,'','#'+(page+1));
 $('#prev').disabled=page===0;$('#next').disabled=page===8;
 $('#count').innerHTML='<b>'+id(page+1)+'</b><i>/</i>09';
 $('#progress').innerHTML=pages.map((p,i)=>'<button aria-label="第'+(i+1)+'页 '+p+'" data-go="'+i+'" class="'+(i<page?'past':i===page?'now':'')+'" title="'+p+'"></button>').join('');
 main.innerHTML='<div class="inner">'+content()+'</div>';
 main.scrollTop=0;$('#stage').scrollTop=0;main.setAttribute('aria-label',pages[page]);
 if(!motion.matches){
   [...main.querySelectorAll('.hero>*,.closing>*,.inner>:not(.hero,.closing)')].forEach((node,i)=>node.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:550,delay:i*78,fill:'backwards',easing:'cubic-bezier(.22,.8,.2,1)'}));
 }
 updateModel()
}
function pop(title,body,kind=''){
 closePop();overlay.className=kind;$('.dialogbar h2').textContent=title;detail.innerHTML=body;
 overlay.showModal();detail.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#menu').onclick=()=>pop('分享目录','<div class="contents">'+pages.map((name,i)=>'<button data-go="'+i+'" aria-current="'+(page===i?'page':'false')+'"><b>'+id(i+1)+'</b><span>'+name+'</span>'+icon('arrow-right')+'</button>').join('')+'</div>');
$('#close').onclick=()=>overlay.close();
overlay.addEventListener('click',e=>{if(e.target===overlay){const r=overlay.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close()}});
const actions={
 begin:()=>go(1),beginning:()=>go(0),turn:()=>studio.turn(),answer:()=>{see=!see;updateModel()},explain:()=>setTab(1),
 compare:()=>pop('同一范式，四种表达','<table><thead><tr>'+headings.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+subjects.map((a,i)=>'<tr>'+a.map((x,k)=>'<td>'+(k===2?keepSteps(x):k?x:'<button data-topic="'+i+'">'+x+icon('arrow-up-right')+'</button>')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+quote('形式不同，本质相同。学生先经历，课堂再从经历处开始。'),'compare'),
 look:()=>pop('三不看、三看','<div class="criteria">'+[['场面多热闹','学生是否真经历'],['形式多花哨','思维是否被启动'],['三分钟多完整','是否接得上正课']].map(a=>'<div><span>不看'+a[0]+'</span>'+icon('arrow-right')+'<b>看'+a[1]+'</b></div>').join('')+'</div>'),
 nextstep:()=>setTab((state[5]+1)%5),
 advance:()=>{calc=(calc+1)%5;updateModel()},backcalc:()=>{calc=Math.max(0,calc-1);updateModel()},
 enlarge:()=>{pop('教研与课堂现场','<div class="light">'+btn('backpic','','chevron-left')+'<img id="lightbox" alt="">'+btn('nextpic','','chevron-right')+'</div>','lightbox');showPicture(photo);all('.light button').forEach((e,i)=>e.setAttribute('aria-label',i?'下一张':'上一张'))},
 backpic:()=>showPicture(photo-1),nextpic:()=>showPicture(photo+1)
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('go' in d)go(+d.go);
 if('sel' in d)setTab(+d.sel);
 if('cycle' in d){cycle=+d.cycle;updateModel()}
 if('topic' in d){overlay.close();setTab(+d.topic)}
 if('photo' in d)showPicture(+d.photo);
 if(d.action)actions[d.action]?.();
});
$('#prev').onclick=()=>go(page-1);$('#next').onclick=()=>go(page+1);
addEventListener('hashchange',()=>{if(readPage()!==page)go(readPage())});
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const key=e.key;
 if(overlay.open){if(overlay.classList.contains('lightbox') && (key==='ArrowLeft'||key==='ArrowRight')){e.preventDefault();showPicture(photo+(key==='ArrowLeft'?-1:1))}return}
 if(opener){if(key==='Escape'){closePop(true);e.preventDefault()}return}
 if(key===' '&&e.target.closest('button'))return;
 if(['ArrowRight','PageDown',' ','ArrowLeft','PageUp','Home','End'].includes(key)){
    e.preventDefault();go(key==='Home'?0:key==='End'?8:page+(['ArrowLeft','PageUp'].includes(key)?-1:1))
 }else if(key.toLowerCase()==='m')$('#menu').click();
});
go(readPage());
})();
