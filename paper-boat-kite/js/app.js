(() => {
  'use strict';
  const $ = (s,root=document)=>root.querySelector(s);
  const all = (s,root=document)=>[...root.querySelectorAll(s)];
  const el = id=>document.getElementById(id);
  const pages=all('.slide'), dialog=el('contents'), valley=window.Valley;
  const available=!!valley?.ready;
  const menu=$('nav',dialog);
  let current, sceneMode=false, sceneVersion=0, view, hanging=0, boats=0;
  const side=()=>sceneMode?0:current.classList.contains('paired') ? Number(current.dataset.side) : current.classList.contains('left') ? .91 : Number(current.dataset.side||0);
  const layout=()=>document.documentElement.style.setProperty('--top',($('header').offsetHeight+5)+'px');
  addEventListener('resize',layout);
  document.addEventListener('DOMContentLoaded',layout);
  layout();

  // Contents use neutral prompts only. No original answers are placed in the blanks.
  pages.forEach((s,i)=>{
    const b=document.createElement('button');
    b.textContent=String(i+1).padStart(2,'0')+'　'+s.dataset.title;
    b.onclick=()=>{dialog.close();go(i+1)};
    menu.append(b);
  });
  function closeReading(){
    for(const media of all('audio,video')){
      media.pause();
      if(media.currentTime)media.currentTime=0;
    }
    clearInterval(interval);
    el('time').value='03:00';
    left=180;
    el('start-time').textContent='开始计时';
  }
  function go(n){
    n=Math.max(1,Math.min(pages.length,n));
    closeReading();
    el('player').hidden=true;
    if(dialog.open)dialog.close();
    current=pages[n-1];
    document.body.dataset.page=String(n);
    for(const b of all('.gift-demo'))b.hidden=n!==9||!available;
    document.body.classList.toggle('showtime',current.classList.contains('show'));
    document.body.classList.remove('travelling');
    pages.forEach((p,i)=>{
      p.classList.toggle('on',p===current);
      if(i===n-1)menu.children[i].setAttribute('aria-current','page');
      else menu.children[i].removeAttribute('aria-current');
    });
    el('prev').disabled=n===1;
    el('next').disabled=n===pages.length;
    el('count').textContent=n+' / '+pages.length;
    el('progress').style.width=n/pages.length*100+'%';
    if(location.hash!=='#'+n) history.replaceState(null,'','#'+n);
    current.querySelectorAll('.sheet').forEach(a=>a.scrollTop=0);
    for(const b of all('[data-reveal]'))setReveal(b,false);
    for(const b of all('[data-answer]'))setAnswer(b,false);
    for(const b of all('#deck [aria-pressed]'))b.setAttribute('aria-pressed','false');
    el('interview').textContent=interviewStart;
    if(current.contains(el('passage'))){el('passage').scrollTop=0;$('.read-task').scrollTop=0;}
    clearInk();changePen('line');known.clear();setWords('chars');
    hanging=0;boats=0;
    
    if(current.classList.contains('show')){
      const forest=$('video',current);
      forest.muted=true; forest.play().catch(()=>{});
    }
    if(available){
      ++sceneVersion;
      valley.clearWishes();valley.reset();valley.hangKites(0);valley.roofBoats(0);
      valley.mood(current.dataset.mood||'day',true);
      valley.chars(n===12||n===13?'sad':n===9?'happy':'normal');
      valley.onPick=pickScene;
    }
    setScene(false);
    if(available)valley.cut(view,side());
  }
  function setScene(on){
    sceneMode=on&&available;
    el('views').hidden=!sceneMode;
    document.body.classList.toggle('in-scene',sceneMode);
    el('deck').hidden=sceneMode;
    el('view-mode').setAttribute('aria-pressed',sceneMode);
    el('view-mode').textContent=sceneMode?'返回课文':'3D 山谷';
    el('view-mode').hidden=!available || current.classList.contains('film');
    el('no3d').hidden=available || current.classList.contains('film');
    document.body.classList.toggle('static',!available||current.classList.contains('film'));
    view=current.dataset.view||'overview';
    if(available)valley.view(view,side());
  }
  function move(delta){go(pages.indexOf(current)+1+delta)}
  el('prev').onclick=()=>move(-1);
  el('next').onclick=()=>move(1);
  el('list').onclick=()=>{dialog.showModal();$('[aria-current]',menu).focus()};
  el('exit-list').onclick=()=>dialog.close();
  el('again').onclick=()=>go(pages.indexOf(current)+1);
  el('view-mode').onclick=()=>setScene(!sceneMode);
  el('back').onclick=()=>setScene(false);
  all('[data-jump]').forEach(b=>b.onclick=()=>go(+b.dataset.jump));
  el('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{el('full').textContent='请按 F11'}
  };
  document.addEventListener('fullscreenchange',()=>{
    el('full').textContent=document.fullscreenElement?'退出全屏':'全屏';
    layout();
  });
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.target.closest('textarea,input,video,#type-panel'))return;
    if(e.key==='Escape'&&sceneMode){setScene(false);return}
    if(e.key===' '&&e.target.closest('button'))return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();move(1)}
    if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();move(-1)}
    if(e.key.toLowerCase()==='m')el('list').click();
    if(e.key==='Home')go(1);
    if(e.key==='End')go(pages.length);
  });
  window.addEventListener('hashchange',()=>go(parseInt(location.hash.slice(1))||1));
  function active(group,b){
    group.forEach(a=>a.setAttribute('aria-pressed',a===b));
  }
  // Oral responses are confirmed by the teacher, one blank at a time.
  // The full sentence endings come from slide 6.
  const answers={
    meet:'成为好朋友',fight:'吵架了',makeUp:'和好了'
  };
  function setAnswer(b,open){
    const value=answers[b.dataset.answer];
    b.setAttribute('aria-expanded',String(open));
    b.setAttribute('aria-label',b.dataset.prompt+(open?'，'+value+'，点击收起':'，显示答案'));
    b.firstElementChild.textContent=open?value:b.dataset.placeholder;
    if(b.dataset.answer==='makeUp')el('card3').classList.toggle('unmasked',open);
  }
  for(const b of all('[data-answer]')){
    b.dataset.prompt=b.textContent;
    b.dataset.placeholder='显示答案';
    b.replaceChildren(document.createElement('span'));
    b.onclick=()=>setAnswer(b,b.getAttribute('aria-expanded')!=='true');
  }
  function setReveal(b,open){
    const dest=el(b.dataset.reveal);
    dest.hidden=!open;
    b.setAttribute('aria-expanded',String(open));
    b.textContent=open?'收起':b.dataset.caption;
  }
  all('[data-reveal]').forEach(b=>{
    const dest=el(b.dataset.reveal);
    b.dataset.caption=b.textContent;
    b.setAttribute('aria-controls',dest.id);
    b.onclick=()=>{
      setReveal(b,dest.hidden);
      if(dest.hidden&&b.dataset.motion)focusOn(current.dataset.view);
      if(!dest.hidden){
        if(b.dataset.motion)travel(b.dataset.motion);
        const scroll=b.closest('.sheet');
        if(dest.getBoundingClientRect().top>scroll.getBoundingClientRect().bottom-90){
          b.scrollIntoView({block:'start',behavior:'smooth'});
        }
      }
    };
  });

  // PPT 1, 4 and 6
  let interval,left=180,endAt=0;
  const start=el('start-time');
  start.onclick=()=>{
    if(start.textContent==='暂停'){
      clearInterval(interval);start.textContent='继续计时';return;
    }
    if(left===0)left=180;
    endAt=Date.now()+left*1000;
    start.textContent='暂停';
    function refresh(){
      left=Math.max(0,Math.ceil((endAt-Date.now())/1000));
      el('time').value='0'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      if(!left){clearInterval(interval);start.textContent='重新计时'}
    }
    refresh();interval=setInterval(refresh,250);
  };
  const groups={chars:['漂','愿','但','抓','取','哭'],words:['飘哇飘','愿意','幸福','但是','抓住','哭了']};
  const known=new Set();
  function setWords(group){
    const cards=el('word-cards'), isChar=group==='chars';
    cards.replaceChildren(); cards.dataset.group=group;
    active(all('[data-set]'),$('[data-set='+group+']'));
    groups[group].forEach((text,index)=>{
      const key=group+index, label=(isChar?'纸船':'风筝')+' '+(index+1);
      const b=document.createElement('button'), picture=new Image(), answer=document.createElement('span');
      b.style.setProperty('--delay',(-.55*index)+'s');
      picture.src=isChar?'assets/cartoon.webp':'assets/kite.webp';
      picture.draggable=false;picture.alt='';
      b.append(picture,answer);
      function render(){
        const open=known.has(key);
        b.setAttribute('aria-expanded',String(open));
        b.setAttribute('aria-label',open?text+'，点击收起':label+'，点击揭开');
        answer.textContent=open?text:'';
      }
      b.onclick=()=>{if(known.has(key))known.delete(key);else known.add(key);render();};
      render();cards.append(b);
    });
  }
  all('[data-set]').forEach(b=>b.onclick=()=>setWords(b.dataset.set));

  // PPT 7. Transcribed from the supplied textbook image, with no pre-marked text.
  const source=[
    '松鼠折了一只纸船，放在小溪里。纸船漂哇漂，漂到了小熊家门口。',
    '小熊拿起纸船一看，乐坏了。纸船里放着一个小松果，松果上挂着一张纸条，上面写着：“祝你快乐！”',
    '小熊也想折一只纸船送给松鼠，可是纸船不能漂到山上去。怎么办呢？他想了想，就扎了一只风筝。风筝乘着风，飘哇飘，飘到了松鼠家门口。',
    '松鼠一把抓住风筝的线一看，也乐坏了。风筝上挂着一个草莓，风筝的翅膀上写着：“祝你幸福！”',
    '纸船和风筝让他们俩成了好朋友。'
  ];
  const passage=el('passage'),letters=[];
  let pen,stroke=null;
  source.forEach((text,k)=>{
    const para=document.createElement('p'),num=document.createElement('i'),line=document.createElement('span');
    line.className='text';num.textContent=String(k+2);
    [...text].forEach(ch=>{
      const c=document.createElement('span');
      c.textContent=ch;c.dataset.index=letters.length;letters.push(c);line.append(c);
    });
    // 祝福语保持完整，圈画时仍按字定位。
    if(text.endsWith('！”')){
      const quote=document.createElement('span');
      quote.style.whiteSpace='nowrap';
      quote.append(...Array.from(line.children).slice(text.indexOf('“')));
      line.append(quote);
    }
    para.append(num,line);passage.append(para);
  });
  function clearInk(){letters.forEach(c=>c.className='');stroke=null}
  function changePen(p){pen=p;passage.classList.toggle('scroll',p==='scroll');active(all('[data-pen]'),$('[data-pen='+p+']'))}
  el('clear-ink').onclick=clearInk;
  all('[data-pen]').forEach(b=>b.onclick=()=>changePen(b.dataset.pen));
  function mark(i){
    if(!stroke||!Number.isInteger(i))return;
    const [a,b]=[stroke.start,i].sort((a,b)=>a-b);
    letters.forEach((c,j)=>{c.className=j<a||j>b?stroke.previous[j]:pen==='line'?'underline':pen==='ring'?'circle':''});
  }
  passage.addEventListener('pointerdown',e=>{
    if(pen==='scroll'||e.target.dataset.index==null||!e.isPrimary)return;
    stroke={start:+e.target.dataset.index,previous:letters.map(c=>c.className)};
    passage.setPointerCapture(e.pointerId);mark(stroke.start);
  });
  passage.addEventListener('pointermove',e=>{
    if(stroke)mark(Number(document.elementFromPoint(e.clientX,e.clientY)?.dataset.index));
  });
  passage.addEventListener('lostpointercapture',()=>stroke=null);
  // 先通读整句，再轻点一次同时强调两个叠词。
  const phrase=el('travel');
  function emphasise(){phrase.setAttribute('aria-pressed','true')}
  document.addEventListener('click',e=>{
    if(current?.contains(phrase) && !sceneMode && !dialog.open &&
       !e.target.closest('button,header,dialog,#type-panel,#player,#views'))emphasise();
  });
  phrase.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();emphasise();}
  });

  // 3D journeys: actions never insert an answer or open a prompt automatically.
  function focusOn(name){
    if(!available)return;
    el('player').hidden=true; document.body.classList.remove('travelling');
    valley.reset();sceneVersion++;view=name;
    valley.view(name,side());
  }
  function pickScene(name){
    if(name==='bear'||name==='bearHouse')focusOn('bear');
    if(name==='squirrel'||name==='squirrelHouse')focusOn('squirrel');
    if(name==='tree')focusOn('tree');
    if(name==='stream')focusOn('stream');
  }
  all('[data-look]').forEach(b=>b.onclick=()=>focusOn(b.dataset.look));
  let paused=false;
  function pause(value){
    paused=value;
    valley.pauseRoute(paused);
    el('play-pause').textContent=paused?'继续':'暂停';
  }
  el('play-pause').onclick=()=>pause(!paused);
  el('stop-trip').onclick=()=>focusOn(current.dataset.view||'overview');
  el('route').oninput=()=>{
    pause(true);
    valley.seek(el('route').valueAsNumber/1000);
  };
  if(available)valley.onProgress=k=>el('route').value=Math.round(k*1000);
  async function travel(kind){
    if(!available)return;
    valley.reset();
    el('route').value=0;
    el('player').hidden=false; document.body.classList.add('travelling');
    pause(false);
    valley.view(view,side());
    const turn=++sceneVersion;
    const byWater=['boat','pine','letter'].includes(kind);
    const opts={ms:byWater?8200:7500};
    if(kind==='pine')Object.assign(opts,{gift:'pinecone',note:'祝你快乐！'});
    if(kind==='berry')Object.assign(opts,{gift:'strawberry',wing:'祝你幸福！'});
    if(kind==='letter')opts.note='如果你愿意和好，\n就放一只风筝吧。';
    if(byWater)await valley.sendBoat(opts);
    else await valley.flyKite(opts);
    if(turn!==sceneVersion)return;
    document.body.classList.remove('travelling');
    el('player').hidden=true;
    view=byWater?'foot':'summit';
    valley.view(view,side());
    if(kind==='pine'||kind==='berry')valley.chars('happy');
  }
  all('[data-motion]:not([data-reveal])').forEach(b=>b.onclick=()=>travel(b.dataset.motion));
  if(!available)all('[data-motion]:not([data-reveal]),[data-hang]').forEach(b=>b.hidden=true);
  all('[data-hang]').forEach(b=>b.onclick=()=>{
    if(b.dataset.hang==='kite'){
      focusOn('tree');hanging=hanging%7+1;valley.hangKites(hanging);
    }else{
      focusOn('roof');boats=boats%7+1;valley.roofBoats(boats);
    }
  });

  // PPT 10–13. Keep the sound effects, narration cues and interviewing questions separate.
  all('[data-sound]').forEach(b=>{
    const audio=el(b.dataset.sound),normal=b.textContent;
    b.onclick=()=>audio.paused?audio.play().catch(()=>{b.textContent='重新播放'}):audio.pause();
    audio.addEventListener('pause',()=>b.textContent=normal);
    audio.addEventListener('play',()=>b.textContent='暂停');
  });
  const interviewStart=el('interview').textContent;
  all('[data-role]').forEach(b=>b.onclick=()=>{
    active(all('[data-role]'),b);
    const bear=b.dataset.role==='bear';
    el('interview').textContent=bear?'小熊小熊，你们都吵架了，你为什么还要每天扎风筝呀？':'松鼠松鼠，你们都吵架了，你为什么还要每天折纸船呀？';
    focusOn(bear?'bear':'squirrel');
  });
  const homework=all('.homework button');
  homework.forEach(b=>b.onclick=()=>active(homework,b));
  go(parseInt(location.hash.slice(1))||1);
})();
