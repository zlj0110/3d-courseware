/* =========================================================
   Unit 8 More Than a Game · 主程序
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const LEGS = [['PRE-GAME','热身'],['LEG 1','Words'],['LEG 2','Listening'],['LEG 3','Retell'],['LEG 4','Report'],['FINISH','Spirit']];
  window.soundOn = true;

  function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); stage.style.transform = `translate(${-800*s}px,${-450*s}px) scale(${s})`; }
  addEventListener('resize', fit); fit();

  document.querySelectorAll('.fx-split').forEach(el=>{ let i = 0; const walk = n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const fr = document.createDocumentFragment(); [...c.textContent].forEach(ch=>{ const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--c', i++); s.textContent = ch===' ' ? '\u00a0' : ch; fr.appendChild(s); }); c.replaceWith(fr); } else if(c.nodeType===1) walk(c); }); }; walk(el); });
  slides.forEach(s=>s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }));

  // 顶部：赛道式导览 + 接力棒
  const trail = document.getElementById('trail');
  trail.innerHTML = `<button class="logo" aria-label="返回封面"><i></i>SPORTS <b>DAY</b></button><div class="track">${LEGS.map((l,i)=>`<button class="st" data-m="${i}"><i>${l[0]}</i>${l[1]}</button>`).join('')}<span class="baton"></span></div>`;
  const baton = trail.querySelector('.baton');
  trail.onclick = e=>{ const b = e.target.closest('.st'); if(!b) return; const i = slides.findIndex(s=>+s.dataset.m===+b.dataset.m); if(i>=0) go(i); };
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${String(i+1).padStart(2,'0')} · ${s.dataset.m!=null ? LEGS[+s.dataset.m][0] : 'COVER'}</b><span>${s.dataset.title}</span></button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  const cnt = document.querySelector('#nav .cnt'), prog = document.getElementById('progress'), wipe = document.getElementById('wipe');
  const hintEl = document.getElementById('hint'); let hintT;
  window.showHint = t=>{ if(!t) return; hintEl.textContent = t; hintEl.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(()=>hintEl.classList.remove('on'), 4600); };
  function placeBaton(m){ const on = trail.querySelector(`.st[data-m="${m}"]`); baton.style.left = on ? (on.offsetLeft + on.offsetWidth - 10) + 'px' : '10px'; }
  addEventListener('resize', ()=>{ if(cur>=0){ const m = slides[cur].dataset.m; placeBaton(m!=null ? +m : -1); } });
  let cur = -1, busy = false; const inited = new Set();
  const wait = ms=>new Promise(r=>setTimeout(r, ms));

  // 直播字幕条
  const cap = document.getElementById('cap'), capWho = cap.querySelector('.who'), capLine = cap.querySelector('.line'); let capT;
  function caption(who, text, idx){ capWho.textContent = who.toUpperCase(); capWho.classList.toggle('ad', who==='Adam'); capLine.textContent = text; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(()=>cap.classList.remove('on'), 4200);
    window.dispatchEvent(new CustomEvent('caption', {detail:{who, text, idx}})); }

  function activate(i){
    const s = slides[i];window.setCourseStage(i);MeetSpeech.stop();
    if(cur>=0) slides[cur].querySelectorAll('[data-root]').forEach(r=>r._leave && r._leave());
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    document.querySelectorAll('video,audio').forEach(v=>{ if(!s.contains(v)){ v.pause(); v.closest('.vid')?.classList.remove('playing'); } });
    window.speechSynthesis && speechSynthesis.cancel();
    cap.classList.remove('on');
    const St = window.Stadium;
    if(St && St.race){ St.onCaption = caption; St.reset(); St.view(s.dataset.view || 'aerial');if(i===5)St.race.moment('pass');if(i===8)St.race.moment('side');if(i===10)St.race.moment('start'); }
    const m = s.dataset.m!=null ? +s.dataset.m : -1;
    trail.querySelectorAll('.st').forEach(x=>{ const k = +x.dataset.m; x.classList.toggle('on', k===m); x.classList.toggle('done', k<m); });
    placeBaton(m);
    cnt.textContent = `${i+1} / ${N}`; prog.style.width = ((i+1)/N*100) + '%';
    history.replaceState(null, '', '#' + (i+1));
    const mod = s.dataset.mod;
    if(mod){ mod.split(',').forEach(name=>{ const root = s.querySelector(`[data-root="${name}"]`) || s;
      if(!inited.has(i+name)){ inited.add(i+name); try{ Mods[name](root); root.addEventListener('ok', e=>cheer(e.detail)); }catch(e){ console.error(e); } }
      else if(root._enter) root._enter(); }); }
    document.querySelectorAll('#menu [data-i]').forEach((b,k)=>b.classList.toggle('current',k===i));
    cur = i;
  }
  async function go(i){
    i = Math.max(0, Math.min(N-1, i)); if(i===cur || busy) return; if(document.body.classList.contains('cinema'))window.Stadium.full(false);
    const a = slides[cur], b = slides[i]; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(cur>=0 && !reduce && a.dataset.m !== b.dataset.m){
      busy = true; wipe.querySelector('b').textContent = b.dataset.m!=null ? LEGS[+b.dataset.m].join(' · ').toUpperCase() : 'MORE THAN A GAME';
      wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); await wait(480); activate(i); window.Stadium?.snap?.(); await wait(560); busy = false; setTimeout(()=>wipe.classList.remove('go'), 200);
    } else activate(i);
  }
  window.goSlide = go;
  const act = n=>document.querySelector(`#nav [data-act=${n}]`);
  act('prev').onclick = ()=>go(cur-1);
  act('next').onclick = ()=>go(cur+1);
  act('menu').onclick = ()=>menu.classList.toggle('open');
  act('contents').onclick=act('menu').onclick;
  document.getElementById('close-menu').onclick=()=>menu.classList.remove('open');
  document.querySelector('#trail .logo').onclick=()=>go(0);
  act('fs').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  act('snd').onclick = ()=>{ window.soundOn = !window.soundOn; courseSound(window.soundOn); if(!window.soundOn) window.speechSynthesis && speechSynthesis.cancel(); };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type!=='checkbox') return;
    if(menu.classList.contains('open')){
      if(e.key==='Escape'||e.key.toLowerCase()==='m'){e.preventDefault();menu.classList.remove('open')}
      return
    }
    if(e.key===' '&&document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return;
    if(cur===2||e.target?.tagName==='VIDEO'||e.target?.tagName==='AUDIO')return;
    const pkLive = slides[cur]?.querySelector('[data-root="pk"]') && /^[asdfjkl;]$/i.test(e.key); if(pkLive) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m' || e.key==='M') menu.classList.toggle('open');
    if(e.key==='Escape'){ menu.classList.remove('open'); zoom.style.display = 'none'; }
  });
  document.addEventListener('click', e=>{ const b = e.target.closest('.blank'); if(b){ if(!b.classList.contains('show')) window.say && say(b.textContent); b.classList.add('show'); } const r = e.target.closest('.reveal'); if(r) r.classList.add('open'); });
  // 图片放大
  const zoom = document.getElementById('zoom'); zoom.onclick = ()=>zoom.style.display = 'none';
  document.querySelectorAll('.ph,.cover-photo,.mixed-ph').forEach(img=>{ img.style.cursor = 'zoom-in'; img.addEventListener('click', ()=>{ window.showOriginalFor(img); }); });
  // 视频：播放时一定有声音（除非老师主动点了“静音配音”）
  document.querySelectorAll('.vid').forEach(v=>{ const video = v.querySelector('video');
    v.querySelector('.play').onclick = ()=>{ document.querySelectorAll('audio').forEach(a=>a.pause()); MeetSpeech.stop(); window.speechSynthesis && speechSynthesis.cancel(); if(video.dataset.dub!=='1'){ video.muted = false; video.volume = 1; } video.controls = true; video.play().catch(()=>{v.classList.remove("playing");showHint("请再点播放按钮，或检查系统是否支持 MP4。")}); v.classList.add('playing'); };
    video.addEventListener('play', ()=>{ if(video.dataset.dub!=='1'){ video.muted = false; video.volume = Math.max(video.volume, .8); } video.controls = true; v.classList.add('playing'); window.Stadium?.race?.pause(); MeetSpeech.stop(); });
    video.addEventListener('ended', ()=>{ v.classList.remove('playing'); video.controls = false; }); });

  function confetti(n=70){ const cols = ['#ff3b30','#ffc83d','#58a8ff','#2fd27a','#ffffff','#ff8a3d'];
    for(let i=0;i<n;i++){ const c = document.createElement('div'); c.className = 'conf'; c.style.left = (Math.random()*1600) + 'px'; c.style.background = cols[i%6];
      c.style.setProperty('--dx', (Math.random()*300-150) + 'px'); c.style.setProperty('--r', (Math.random()*900) + 'deg'); c.style.animationDuration = (2.4+Math.random()*2) + 's'; c.style.animationDelay = (Math.random()*.5) + 's';
      if(i%3===0){ c.style.width = '8px'; c.style.height = '8px'; c.style.borderRadius = '50%'; } stage.appendChild(c); setTimeout(()=>c.remove(), 5000); } }
  function cheer(txt){ confetti(); window.Stadium?.cheer?.(); if(txt) showHint('🏅 ' + txt); }
  window.cheer = cheer;

  const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
  activate(start); window.Stadium?.snap?.();
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
