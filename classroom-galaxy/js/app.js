/* =========================================================
   让教室成为微光汇聚的星河 · 主程序（翻页、导航、模块调度）
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const CH = ['序章','点亮微光','看见微光','汇聚微光','汇成星河','尾声'];
  window.soundOn = true;

  function fit(){ const s = Math.min(innerWidth/1600, innerHeight/900); stage.style.transform = `translate(${-800*s}px,${-450*s}px) scale(${s})`; }
  addEventListener('resize', fit); fit();

  document.querySelectorAll('.fx-split').forEach(el=>{ let i = 0; const walk = n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const fr = document.createDocumentFragment(); [...c.textContent].forEach(ch=>{ if(ch==='\n') return; const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--c', i++); s.textContent = ch===' ' ? '\u00a0' : ch; fr.appendChild(s); }); c.replaceWith(fr); } else if(c.nodeType===1) walk(c); }); }; walk(el); });
  slides.forEach(s=>s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }));

  // 顶部星链
  const chain = document.getElementById('chain');
  chain.innerHTML = `<div class="logo"><i></i>守好一间教室 · 微光星河</div><div class="links">${CH.map((c,i)=>`<button class="st" data-m="${i}">${c}</button>`).join('')}</div>`;
  chain.onclick = e=>{ const b = e.target.closest('.st'); if(!b) return; const i = slides.findIndex(s=>+s.dataset.m===+b.dataset.m); if(i>=0) go(i); };
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${String(i+1).padStart(2,'0')} · ${CH[+s.dataset.m]}</b>${s.dataset.title}</button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  const cnt = document.querySelector('#nav .cnt'), prog = document.getElementById('progress');
  const hintEl = document.getElementById('hint'); let hintT, coverHint;
  window.showHint = t=>{ if(!t) return; hintEl.textContent = t; hintEl.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(()=>hintEl.classList.remove('on'), 4600); };
  let cur = -1; const inited = new Set();

  function activate(i){
    clearTimeout(coverHint); clearTimeout(hintT); hintEl.classList.remove('on');
    const s = slides[i];
    if(cur>=0) slides[cur].querySelectorAll('[data-root]').forEach(r=>r._leave && r._leave());
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    document.querySelectorAll('video,audio').forEach(v=>{ if(!s.contains(v)) v.pause(); });
    window.speechSynthesis && speechSynthesis.cancel();
    const Gx = window.Galaxy;
    if(Gx && Gx.ready){ Gx.clearAnchors(); Gx.view(s.dataset.view || 'cover'); }
    const m = +s.dataset.m;
    chain.querySelectorAll('.st').forEach(x=>{ const k = +x.dataset.m; x.classList.toggle('on', k===m); x.classList.toggle('done', k<m); });
    cnt.textContent = `${i+1} / ${N}`; prog.style.width = ((i+1)/N*100) + '%';
    history.replaceState(null, '', '#' + (i+1));
    cur = i;
    const mod = s.dataset.mod;
    if(mod && Gx && Gx.ready){ mod.split(',').forEach(name=>{ const root = s.querySelector(`[data-root="${name}"]`) || s;
      if(!inited.has(i+name)){ inited.add(i+name); try{ Mods[name](root); root.addEventListener('ok', e=>{if(cur===i) cheer(e.detail);}); }catch(e){ console.error(e); } }
      if(root._enter) root._enter(); }); }
    if(i===0 && !matchMedia('(max-aspect-ratio:6/5)').matches) coverHint=setTimeout(()=>showHint('拖动画面环顾校园 · 滚轮推近拉远 · ←/→ 翻页 · M 打开目录'), 2600);
  }
  function go(i){ i = Math.max(0, Math.min(N-1, i)); if(i===cur) return; activate(i); }
  window.goSlide = go;
  const act = n=>document.querySelector(`#nav [data-act=${n}]`);
  act('prev').onclick = ()=>go(cur-1);
  act('next').onclick = ()=>go(cur+1);
  act('menu').onclick = ()=>menu.classList.toggle('open');
  act('fs').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  act('snd').onclick = ()=>{ window.soundOn = !window.soundOn; act('snd').style.opacity = window.soundOn ? 1 : .4; };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName) && e.key!=='Escape') return;
    if(e.key===' ' && document.activeElement.tagName==='BUTTON') return;
    if(e.key==='Escape'){
      if(zoom.style.display==='flex') zoom.style.display='none';
      else if(menu.classList.contains('open')) menu.classList.remove('open');
      else document.querySelector('.slide.on [data-pop]:not([hidden]) button')?.click();
      return;
    }
    if(zoom.style.display==='flex') return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m' || e.key==='M') menu.classList.toggle('open');
  });
  document.addEventListener('click', e=>{
    const r=e.target.closest('.reveal');
    if(!r) return;
    const open=r.classList.toggle('open');
    r.querySelector('.q-mark').setAttribute('aria-expanded',String(open));
    if(open) r.scrollIntoView({block:'nearest',behavior:'smooth'});
  });
  // 图片放大
  const zoom = document.getElementById('zoom'); zoom.onclick = ()=>zoom.style.display = 'none';
  window.zoomImg = src=>{ zoom.querySelector('img').src = src; zoom.style.display = 'flex'; };
  document.addEventListener('click', e=>{ const img = e.target.closest('.ph'); if(img) zoomImg(img.src); });

  // 轻柔的"叮"：Web Audio 合成，不依赖音频文件
  let ac;
  window.chime = (f=880, d=.9, v=.08)=>{ if(!window.soundOn) return; try{ ac = ac || new (window.AudioContext||window.webkitAudioContext)();
    const t = ac.currentTime; [1, 2.01, 3.02].forEach((k,j)=>{ const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f*k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v/(j+1), t+.01); g.gain.exponentialRampToValueAtTime(.0001, t+d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+d); }); }catch(e){} };
  function sparks(n=60){ for(let i=0;i<n;i++){ const c = document.createElement('i'); c.className = 'spark'; c.style.cssText = `position:absolute;left:${800+(Math.random()-.5)*300}px;top:${520+(Math.random()-.5)*120}px;width:6px;height:6px;border-radius:50%;background:${['#ffd58a','#fff','#ff9db0','#9fc8ff'][i%4]};box-shadow:0 0 12px #ffd58a;pointer-events:none;transition:transform 1.8s cubic-bezier(.1,.8,.2,1),opacity 1.8s`; stage.appendChild(c);
    requestAnimationFrame(()=>{ c.style.transform = `translate(${(Math.random()-.5)*1100}px,${-Math.random()*620}px) scale(${.5+Math.random()})`; c.style.opacity = 0; }); setTimeout(()=>c.remove(), 1900); } }
  function cheer(txt){ sparks(); [784, 988, 1175].forEach((f,i)=>setTimeout(()=>chime(f, 1.2, .07), i*120)); if(txt) showHint('✦ ' + txt); }
  window.cheer = cheer;

  function boot(){
    document.getElementById('loader').classList.add('done');
    const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
    window.Galaxy.view(slides[start].dataset.view || 'cover', 0);
    activate(start);
  }
  if(!window.Galaxy){
    const loader=document.getElementById('loader');
    loader.querySelector('.ring').hidden=true;
    loader.querySelector('b').textContent='当前浏览器无法启动 3D 场景';
    loader.querySelector('span').textContent='请使用新版 Chrome 或 Edge 打开，并启用图形加速。';
  } else if(window.Galaxy.ready) boot(); else addEventListener('galaxyready', boot, {once:true});
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
