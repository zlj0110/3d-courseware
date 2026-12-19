/* =========================================================
   组合图形的面积 · 主程序
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const MISSIONS = ['热身','勘察','设计','计算','检测','溯源','收获'];

  function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); stage.style.transform = `translate(${-800*s}px,${-450*s}px) scale(${s})`; }
  addEventListener('resize', fit); fit();

  document.querySelectorAll('.fx-split').forEach(el=>{ let i = 0; const walk = n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const fr = document.createDocumentFragment(); [...c.textContent].forEach(ch=>{ const s = document.createElement('span'); s.className='ch'; s.style.setProperty('--c', i++); s.textContent = ch===' '?' ':ch; fr.appendChild(s); }); c.replaceWith(fr); } else if(c.nodeType===1) walk(c); }); }; walk(el); });
  slides.forEach(s=>s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }));
  Chars.mount();

  const mission = document.getElementById('mission');
  mission.innerHTML = MISSIONS.map((m,i)=>(i?'<span class="bar"></span>':'')+`<span class="ms" data-m="${i}"><i>${i+1}</i>${m}</span>`).join('');
  mission.onclick = e=>{ const b = e.target.closest('.ms'); if(!b) return; const i = slides.findIndex(s=>+s.dataset.m===+b.dataset.m); if(i>=0) go(i); };
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${String(i+1).padStart(2,'0')} · ${MISSIONS[+s.dataset.m]||'封面'}</b><span>${s.dataset.title}</span></button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  const cnt = document.querySelector('#nav .cnt'), prog = document.getElementById('progress');
  const wipe = document.getElementById('wipe'), inkwipe = document.getElementById('inkwipe');
  let cur = -1, busy = false; const inited = new Set();
  const wait = ms => new Promise(r=>setTimeout(r,ms));

  function activate(i){
    const s = slides[i];
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    document.querySelectorAll('video').forEach(v=>{ if(!s.contains(v)){ v.pause(); v.closest('.vid')?.classList.remove('playing'); } });
    const ink = s.dataset.ink==='1'; document.body.classList.toggle('ink', ink);
    if(window.Campus){ Campus.view(s.dataset.view||'overview', s.dataset.side!=null? +s.dataset.side : 0); if(!s.dataset.keep) Campus.reset(); }
    const m = s.dataset.m!=null ? +s.dataset.m : -1;
    mission.querySelectorAll('.ms').forEach(x=>{ const k = +x.dataset.m; x.classList.toggle('on', k===m); x.classList.toggle('done', k<m); });
    cnt.textContent = `${i+1} / ${N}`; prog.style.width = ((i+1)/N*100)+'%';
    history.replaceState(null,'','#'+(i+1));
    Chars.speak(s);
    const mod = s.dataset.mod;
    if(mod){ mod.split(',').forEach(name=>{ const root = s.querySelector(`[data-root="${name}"]`)||s;
      if(!inited.has(i+name)){ inited.add(i+name); try{ Mods[name](root); root.addEventListener('ok', ()=>cheer(s)); root.addEventListener('wu-done', ()=>cheer(s,'太棒了！这就是*组合图形*！')); }catch(e){ console.error(e); } }
      else if(root._enter) root._enter(); }); }
    cur = i;
  }
  async function go(i){
    i = Math.max(0, Math.min(N-1, i)); if(i===cur || busy) return;
    const a = slides[cur], b = slides[i]; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(cur>=0 && !reduce && (a.dataset.m !== b.dataset.m || a.dataset.ink !== b.dataset.ink)){
      busy = true;
      if(b.dataset.ink==='1' && a.dataset.ink!=='1'){ inkwipe.classList.remove('go'); void inkwipe.offsetWidth; inkwipe.classList.add('go'); await wait(600); activate(i); await wait(700); }
      else { wipe.querySelector('b').textContent = b.dataset.m!=null ? `任务 ${+b.dataset.m+1} · ${MISSIONS[+b.dataset.m]}` : ''; wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); await wait(420); activate(i); await wait(480); }
      busy = false;
    } else activate(i);
  }
  window.goSlide = go;
  document.querySelector('[data-act=prev]').onclick = ()=>go(cur-1);
  document.querySelector('[data-act=next]').onclick = ()=>go(cur+1);
  document.querySelector('[data-act=menu]').onclick = ()=>menu.classList.toggle('open');
  document.querySelector('[data-act=fs]').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m'||e.key==='M') menu.classList.toggle('open');
    if(e.key==='Escape') menu.classList.remove('open');
  });
  document.addEventListener('click', e=>{ const b = e.target.closest('.blank'); if(b) b.classList.add('show'); });
  // 视频
  document.querySelectorAll('.vid').forEach(v=>{ const video = v.querySelector('video');
    v.querySelector('.play').onclick = ()=>{ video.muted = false; video.volume = 1; video.controls = true; video.play(); v.classList.add('playing'); };
    video.addEventListener('play', ()=>{ video.muted = false; v.classList.add('playing'); });
    video.addEventListener('ended', ()=>{ v.classList.remove('playing'); video.controls = false; }); });

  function confetti(n=60){
    const cols = ['#2f6fed','#ff7a1a','#2bb673','#ef6f93','#ffc533'];
    for(let i=0;i<n;i++){ const c = document.createElement('div'); c.className = 'confetti'; c.style.left = (Math.random()*1600)+'px'; c.style.background = cols[i%5];
      c.style.setProperty('--dx',(Math.random()*300-150)+'px'); c.style.setProperty('--r',(Math.random()*900)+'deg'); c.style.animationDuration = (1.8+Math.random()*1.5)+'s'; c.style.animationDelay = (Math.random()*.3)+'s';
      if(Math.random()<.5) c.style.borderRadius = '2px'; else c.style.width = '18px';
      stage.appendChild(c); setTimeout(()=>c.remove(), 4000); }
  }
  function cheer(s, txt){ if(!document.body.classList.contains('ink')) confetti(50); const ch = s.querySelector('.char'); if(ch){ Chars.mood(ch,'cheer',2000); Chars.say(ch, txt || ['做得好！','真棒！','漂亮！','完全正确！'][Math.random()*4|0]); } }

  const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
  activate(start);
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
