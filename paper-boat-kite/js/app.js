/* =========================================================
   纸船和风筝 · 主程序
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const MISSIONS = ['导入','梳理','快乐','难过','和好','讲述','收获'];
  window.soundOn = true;

  function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); stage.style.transform = `translate(${-800*s}px,${-450*s}px) scale(${s})`; }
  addEventListener('resize', fit); fit();

  document.querySelectorAll('.fx-split').forEach(el=>{ let i = 0; const walk = n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const fr = document.createDocumentFragment(); [...c.textContent].forEach(ch=>{ const s = document.createElement('span'); s.className='ch'; s.style.setProperty('--c', i++); s.textContent = ch; fr.appendChild(s); }); c.replaceWith(fr); } else if(c.nodeType===1 && !c.classList.contains('num')) walk(c); }); }; walk(el); });
  slides.forEach(s=>s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }));
  Chars.mount();

  // 顶部友谊之旅路线
  const trail = document.getElementById('trail');
  const boatSvg = `<svg class="boat" viewBox="0 0 32 24"><path d="M2 12h28l-6 10H8z" fill="#fff" stroke="#4a3426" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l7-10 7 10z" fill="#f2b33d" stroke="#4a3426" stroke-width="2" stroke-linejoin="round"/></svg>`;
  trail.innerHTML = MISSIONS.map((m,i)=>(i?'<span class="dot"></span>':'')+`<span class="st" data-m="${i}"><i>${i+1}</i>${m}</span>`).join('');
  trail.onclick = e=>{ const b = e.target.closest('.st'); if(!b) return; const i = slides.findIndex(s=>+s.dataset.m===+b.dataset.m); if(i>=0) go(i); };
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${String(i+1).padStart(2,'0')} · ${MISSIONS[+s.dataset.m]||'封面'}</b><span>${s.dataset.title}</span></button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  const cnt = document.querySelector('#nav .cnt'), prog = document.getElementById('progress'), clouds = document.getElementById('clouds');
  const hintEl = document.getElementById('hint'); let hintT;
  window.showHint = t=>{ hintEl.textContent = t; hintEl.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(()=>hintEl.classList.remove('on'), 4200); };
  let cur = -1, busy = false; const inited = new Set();
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const audios = [...document.querySelectorAll('audio')];

  function activate(i){
    const s = slides[i];
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    document.querySelectorAll('video').forEach(v=>{ if(!s.contains(v)){ v.pause(); v.closest('.vid')?.classList.remove('playing'); } });
    audios.forEach(a=>{ if(!(a.id==='a-piano' && s.dataset.mod==='dusk')) a.pause(); });
    s.querySelectorAll('video.bg').forEach(v=>{ v.muted = true; v.play().catch(()=>{}); });
    const Vl = window.Valley;
    if(Vl && Vl.ready){
      Vl.onPick = null;
      Vl.view(s.dataset.view||'overview', s.dataset.side!=null ? +s.dataset.side : 0);
      Vl.mood(s.dataset.mood||'day');
      if(!s.dataset.keep) Vl.reset();
      Vl.hangKites(+s.dataset.tree||0); Vl.roofBoats(+s.dataset.tree||0);
      Vl.chars(s.dataset.chars||'normal');
      Vl.finale(!!s.dataset.finale);
      Vl.showWishes(!!s.dataset.wish);
    }
    const m = s.dataset.m!=null ? +s.dataset.m : -1;
    trail.querySelectorAll('.st').forEach(x=>{ const k = +x.dataset.m; x.classList.toggle('on', k===m); x.classList.toggle('done', k<m); x.querySelector('.boat')?.remove(); if(k===m) x.insertAdjacentHTML('beforeend', boatSvg); });
    cnt.textContent = `${i+1} / ${N}`; prog.style.width = ((i+1)/N*100)+'%';
    history.replaceState(null,'','#'+(i+1));
    Chars.speak(s);
    const mod = s.dataset.mod;
    if(mod){ mod.split(',').forEach(name=>{ const root = s.querySelector(`[data-root="${name}"]`)||s;
      if(!inited.has(i+name)){ inited.add(i+name); try{ Mods[name](root); root.addEventListener('ok', e=>cheer(s, e.detail)); }catch(e){ console.error(e); } }
      else if(root._enter) root._enter(); }); }
    if(i===0) setTimeout(()=>showHint('拖动空白处可以环顾山谷 · 点一点小房子和小动物'), 2500);
    cur = i;
  }
  async function go(i){
    i = Math.max(0, Math.min(N-1, i)); if(i===cur || busy) return;
    const a = slides[cur], b = slides[i]; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(cur>=0 && !reduce && a.dataset.m !== b.dataset.m){
      busy = true; clouds.classList.remove('go'); void clouds.offsetWidth; clouds.classList.add('go'); await wait(480); activate(i); await wait(500); busy = false;
    } else activate(i);
  }
  window.goSlide = go;
  const act = n => document.querySelector(`#nav [data-act=${n}]`);
  act('prev').onclick = ()=>go(cur-1);
  act('next').onclick = ()=>go(cur+1);
  act('menu').onclick = ()=>menu.classList.toggle('open');
  act('fs').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  act('snd').onclick = ()=>{ window.soundOn = !window.soundOn; act('snd').classList.toggle('off', !window.soundOn); act('snd').textContent = window.soundOn ? '🔊' : '🔈'; if(!window.soundOn) audios.forEach(a=>a.pause()); };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m'||e.key==='M') menu.classList.toggle('open');
    if(e.key==='Escape'){ menu.classList.remove('open'); document.querySelectorAll('.zoom').forEach(z=>z.style.display='none'); }
  });
  document.addEventListener('click', e=>{ const b = e.target.closest('.blank'); if(b) b.classList.add('show'); const r = e.target.closest('.reveal'); if(r) r.classList.add('open'); });
  // 视频：播放时一定有声音
  document.querySelectorAll('.vid').forEach(v=>{ const video = v.querySelector('video');
    v.querySelector('.play').onclick = ()=>{ audios.forEach(a=>a.pause()); video.muted = false; video.volume = 1; video.controls = true; video.play(); v.classList.add('playing'); };
    video.addEventListener('play', ()=>{ video.muted = false; v.classList.add('playing'); });
    video.addEventListener('ended', ()=>{ v.classList.remove('playing'); video.controls = false; }); });

  function confetti(n=60){
    const cols = ['#e8742f','#f2b33d','#3fa7e0','#5f9e48','#ef7f9a','#d9533b'];
    for(let i=0;i<n;i++){ const c = document.createElement('div'); c.className = 'confetti'; c.style.left = (Math.random()*1600)+'px'; c.style.background = cols[i%6];
      c.style.setProperty('--dx',(Math.random()*300-150)+'px'); c.style.setProperty('--r',(Math.random()*900)+'deg'); c.style.animationDuration = (1.8+Math.random()*1.5)+'s'; c.style.animationDelay = (Math.random()*.3)+'s';
      if(Math.random()<.5){ c.style.clipPath = 'polygon(50% 0,100% 40%,50% 100%,0 40%)'; c.style.width = c.style.height = '16px'; } else c.style.borderRadius = '50%';
      stage.appendChild(c); setTimeout(()=>c.remove(), 4000); }
  }
  function cheer(s, txt){ confetti(50); const ch = s.querySelector('.char'); if(ch){ Chars.mood(ch,'cheer',2000); Chars.say(ch, txt || '真棒！'); } else if(txt) showHint('🎉 '+txt); }

  const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
  activate(start);
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
