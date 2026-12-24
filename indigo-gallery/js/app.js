/* =========================================================
   蓝染世界 · 主程序
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const MISSIONS = ['序厅','工艺与审美','传承与创新','实践与表达','结语'];
  const ROMAN = ['I','II','III','IV','V'];
  window.soundOn = true;

  function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); stage.style.transform = `translate(${-800*s}px,${-450*s}px) scale(${s})`; }
  addEventListener('resize', fit); fit();

  document.querySelectorAll('.fx-split').forEach(el=>{ let i = 0; const walk = n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const fr = document.createDocumentFragment(); [...c.textContent].forEach(ch=>{ const s = document.createElement('span'); s.className='ch'; s.style.setProperty('--c', i++); s.textContent = ch; fr.appendChild(s); }); c.replaceWith(fr); } else if(c.nodeType===1) walk(c); }); }; walk(el); });
  slides.forEach(s=>s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }));

  // 顶部导览
  const trail = document.getElementById('trail');
  trail.innerHTML = `<div class="logo">靛蓝美术馆<small>INDIGO GALLERY</small></div>` + MISSIONS.map((m,i)=>`<span class="st" data-m="${i}"><i>ROOM ${ROMAN[i]}</i>${m}</span>`).join('');
  trail.onclick = e=>{ const b = e.target.closest('.st'); if(!b) return; const i = slides.findIndex(s=>+s.dataset.m===+b.dataset.m); if(i>=0) go(i); };
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${String(i+1).padStart(2,'0')} · ${MISSIONS[+s.dataset.m]||'封面'}</b><span>${s.dataset.title}</span></button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  const cnt = document.querySelector('#nav .cnt'), prog = document.getElementById('progress'), ink = document.getElementById('ink');
  const hintEl = document.getElementById('hint'); let hintT;
  window.showHint = t=>{ if(!t) return; hintEl.textContent = t; hintEl.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(()=>hintEl.classList.remove('on'), 4600); };
  let cur = -1, busy = false; const inited = new Set();
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const audios = [...document.querySelectorAll('audio')];

  /* ---------- 策展笔记：点击 3D 展品 ---------- */
  const INFO = {
    songlan:['菘蓝','songlan','十字花科植物，叶可制靛，根就是常见的中药“板蓝根”。'],
    malan:['马蓝','malan','爵床科植物，喜欢温暖湿润的山林，是南方制靛的主要蓝草。'],
    liaolan:['蓼蓝','liaolan','蓼科一年生草本，是我国最古老的蓝草之一。“青出于蓝”的“蓝”，说的就是这类蓝草。'],
    zharan:['扎染 · 绞缬','zharan','用线把布捆扎、缝绞，扎紧处染料进不去，形成自然晕染的花纹。'],
    jiaran:['夹染 · 夹缬','jiaran','用两块雕刻对称花纹的木版夹紧布匹入染，夹住的部分不着色。'],
    laran:['蜡染 · 蜡缬','laran','用蜡刀蘸蜡液在布上描绘，蜡封处防染，常出现独特的“冰纹”。'],
    lanyin:['型糊染 · 灰缬（蓝印花布）','lanyin','镂空花版 + 石灰黄豆粉防染浆，刮浆、浸染、除灰，蓝白分明。2006 年列入首批国家级非遗名录。'],
    bigcloth:['蓝印花布','lanyin','型糊染作品。深蓝为“地”，白花为“图”，纹样饱满而有秩序。'],
    menlian:['多子多福门帘','menlian','蓝印花布作品。以多籽的果实与花卉寄托家族兴旺、子孙绵延的愿望。'],
    doudou:['长命百岁肚兜','doudou','蓝印花布作品。为孩童祈福，寓意健康成长、长命百岁。'],
    fangjin:['富贵长寿方巾','fangjin','蓝印花布作品。花卉与吉祥纹样团团相聚，寓意富贵长寿。'],
    clay1:['凤翔泥塑 · 羊','clay-sheep','宝鸡凤翔的传统彩绘泥塑。造型夸张、纹样繁复、色彩浓烈。'],
    clay2:['凤翔泥塑 · 猫','clay-cat','圆浑的身形、大大的眼睛，墨线勾勒，红绿黄相映。'],
    clay3:['凤翔泥塑 · 虎','clay-tiger','最具代表性的凤翔泥塑形象之一，常作镇宅辟邪、祈福纳祥之用。'],
    zodiac:['十二生肖新解','zodiac','借助 AI，把凤翔泥塑的十二生肖转译成蓝印花布的视觉语言。'],
    practice:['课堂染色实践','practice','同学们用已上浆晾干的布，亲手完成浸染、漂洗与除灰。']
  };
  const info = document.getElementById('info');
  info.querySelector('.x').onclick = ()=>info.classList.remove('on');
  function showInfo(k){ const d = INFO[k]; if(!d) return; info.querySelector('h3').textContent = d[0]; info.querySelector('img').src = AP(d[1]+'.jpg'); info.querySelector('.txt').innerHTML = `<p>${d[2]}</p>`; info.classList.add('on'); }
  const zoom = document.getElementById('zoom'); zoom.onclick = ()=>zoom.style.display = 'none';

  // 每页只运行一个演示。翻页换掉当前任务，不给上一页留下计时器。
  const autoBtn = document.querySelector('#nav [data-act=auto]');
  const pauseBtn = document.querySelector('#nav [data-act=pause]');
  let guide=null, auto=true, paused=false, finished=false, once=false, lastTick=null;
  const Demo = window.Demo = {
    get enabled(){ return auto || once; },
    get paused(){ return paused; },
    get finished(){ return finished; },
    refresh(){
      autoBtn.setAttribute('aria-checked',String(auto));
      pauseBtn.hidden = !guide || guide.media || !(this.enabled || guide.running);
      pauseBtn.textContent = finished ? '重播' : paused ? '继续' : '暂停';
      pauseBtn.title = pauseBtn.textContent+'本页演示';
      guide?.sync?.();
    },
    pause(value=true){
      if(!guide || finished || guide.media || paused===value) return;
      paused=value; lastTick=null; this.refresh();
    },
    finish(){ finished=true; paused=false; this.refresh(); },
    reset(){ finished=paused=once=false; lastTick=null; this.refresh(); },
    replay(){ this.reset(); once=!auto; guide?.start?.(); this.refresh(); },
    leave(){ guide?.leave?.(); guide=null; this.reset(); },
    enter(s){
      const root = s.querySelector('[data-root]');
      guide = root?._guide || null;
      guide?.start?.(); this.refresh();
    }
  };
  autoBtn.onclick=()=>{
    auto=!auto; once=false; paused=false; lastTick=null;
    if(auto && finished) Demo.replay();
    else { guide?.mode?.(auto); Demo.refresh(); }
  };
  pauseBtn.onclick=()=>finished ? Demo.replay() : Demo.pause(!paused);
  // 讲解时点选展项可暂时接管，下一页仍遵循总开关。
  function takeOver(e){
    if(!e.isTrusted || !guide || guide.media || !Demo.enabled || slides[cur]?.dataset.mod==='dye') return;
    if(e.target.closest('.slide.on button:not(.trans-play),.slide.on .ticks,.slide.on .slider,.slide.on .reveal,#gl')) Demo.pause();
  }
  document.addEventListener('pointerdown',takeOver,true);
  document.addEventListener('click',takeOver,true);
  document.addEventListener('input',takeOver,true);
  const blocked = ()=>document.hidden || busy || menu.classList.contains('open') || info.classList.contains('on') || zoom.style.display==='flex';
  function runGuide(now){
    requestAnimationFrame(runGuide);
    if(!guide || finished || paused || (!Demo.enabled && !guide.running)){ lastTick=null; return; }
    if(blocked()){ guide.suspend?.(); lastTick=null; return; }
    const dt=lastTick===null ? 0 : Math.max(0,now-lastTick);
    lastTick=now; guide.tick?.(dt,Demo.enabled);
  }
  document.addEventListener('visibilitychange',()=>{ lastTick=null; if(document.hidden && Demo.enabled) guide?.suspend?.(); });
  requestAnimationFrame(runGuide);
  let coverHint;
  function activate(i){
    Demo.leave();
    clearTimeout(hintT); clearTimeout(coverHint); hintEl.classList.remove('on');
    zoom.style.display='none'; stage.querySelectorAll('.petal').forEach(p=>p.remove());
    const s = slides[i];
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    info.classList.remove('on');
    document.querySelectorAll('video').forEach(v=>{ if(!s.contains(v)){ v.pause(); v.closest('.vid')?.classList.remove('playing'); } });
    audios.forEach(a=>a.pause());
    const Gl = window.Gallery;
    if(Gl && Gl.ready){ Gl.onPick = null; Gl.reset(); Gl.view(s.dataset.view||'cover'); if(Gl.curate) Gl.curate.open(s.dataset.mod==='curate' && Gl.curate.count()>0 && Gl.curate._opened); }
    const m = s.dataset.m!=null ? +s.dataset.m : -1;
    trail.querySelectorAll('.st').forEach(x=>{ const k = +x.dataset.m; x.classList.toggle('on', k===m); x.classList.toggle('done', k<m); });
    cnt.textContent = `${i+1} / ${N}`; prog.style.width = ((i+1)/N*100)+'%';
    history.replaceState(null,'','#'+(i+1));
    const mod = s.dataset.mod;
    if(mod){ mod.split(',').forEach(name=>{ const root = s.querySelector(`[data-root="${name}"]`)||s;
      if(!inited.has(i+name)){ inited.add(i+name); try{ Mods[name](root); root.addEventListener('ok', e=>cheer(e.detail)); }catch(e){ console.error(e); } }
      else if(root._enter) root._enter(); }); }
    if(Gl && Gl.ready){ const mp = Gl.onPick; Gl.onPick = k=>{ if(mp && mp(k)) return; if(Gl.hasClose(k)) Gl.close(k); showInfo(k); }; }
    if(i===0) coverHint=setTimeout(()=>showHint('拖动画面环顾展厅 · 滚轮前后移动 · 点击展品查看策展笔记 · ←/→ 翻页'), 2600);
    cur = i; Demo.enter(s);
  }
  async function go(i){
    i = Math.max(0, Math.min(N-1, i)); if(i===cur || busy) return;
    const a = slides[cur], b = slides[i]; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(cur>=0 && !reduce && a.dataset.m !== b.dataset.m){
      busy = true; ink.classList.remove('go'); void ink.offsetWidth; ink.classList.add('go'); await wait(450); activate(i); window.Gallery?.snap?.(); await wait(550); busy = false;
    } else activate(i);
  }
  window.goSlide = go;
  const act = n => document.querySelector(`#nav [data-act=${n}]`);
  act('prev').onclick = ()=>go(cur-1);
  act('next').onclick = ()=>go(cur+1);
  act('menu').onclick = ()=>menu.classList.toggle('open');
  act('fs').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  act('snd').onclick = ()=>{ window.soundOn = !window.soundOn; act('snd').style.opacity = window.soundOn ? 1 : .4; if(!window.soundOn) audios.forEach(a=>a.pause()); };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(e.key===' ' && (document.activeElement.matches('video,button:focus-visible') || e.target.type==='checkbox')) return;
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type!=='range' && document.activeElement.type!=='checkbox') return;
    if(document.activeElement.type==='range' && /Arrow/.test(e.key)) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m'||e.key==='M') menu.classList.toggle('open');
    if(e.key==='Escape'){ menu.classList.remove('open'); info.classList.remove('on'); zoom.style.display = 'none'; }
  });
  document.addEventListener('click', e=>{ const b = e.target.closest('.blank'); if(b) b.classList.add('show'); const r = e.target.closest('.reveal'); if(r) r.classList.add('open'); });
  // 保留工艺片的原声。浏览器限制有声自动播放时，沿用原有播放按钮。
  document.querySelectorAll('.vid').forEach(v=>{
    const video = v.querySelector('video');
    v.querySelector('.play').onclick = ()=>{
      audios.forEach(a=>a.pause()); video.muted = !window.soundOn;
      video.play().catch(()=>showHint('请再次点击播放，或用 Chrome、Edge 打开课件'));
    };
    video.addEventListener('play', ()=>{
      if(!v.closest('.slide').classList.contains('on')) return video.pause();
      video.controls=true; v.classList.add('playing');
    });
    video.addEventListener('ended', ()=>{ v.classList.remove('playing'); video.controls=false; });
  });
  act('snd').addEventListener('click',()=>{
    document.querySelectorAll('video').forEach(v=>v.muted=!window.soundOn);
  });

  function petals(n=46){
    const cols = ['#1b2a4a','#24407a','#3d63a8','#8fb0cc','#f4f1ea','#a8864f'];
    for(let i=0;i<n;i++){ const c = document.createElement('div'); c.className = 'petal'; c.style.left = (Math.random()*1600)+'px'; c.style.background = cols[i%6];
      c.style.setProperty('--dx',(Math.random()*260-130)+'px'); c.style.setProperty('--r',(Math.random()*720)+'deg'); c.style.animationDuration = (2.6+Math.random()*2)+'s'; c.style.animationDelay = (Math.random()*.6)+'s';
      const s = 8+Math.random()*12; c.style.width = c.style.height = s+'px'; if(i%6===4) c.style.boxShadow = '0 0 0 1px rgba(27,42,74,.25)';
      stage.appendChild(c); setTimeout(()=>c.remove(), 5200); }
  }
  function cheer(txt){ petals(); if(txt) showHint('✦ '+txt); }

  const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
  activate(start); window.Gallery?.snap?.();
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
