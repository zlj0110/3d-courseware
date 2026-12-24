/* =========================================================
   定理大厦 · 主程序：翻页、电梯、开关门、文字特效
   ========================================================= */
(function(){
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const LV_NAME = {'-1':'B1','0':'L','12':'RF','all':'— —'};
  const lvName = lv => LV_NAME[lv] ?? (lv+'F');
  const FLOOR_TITLE = {'-1':'地基','0':'大厅','1':'导览台','2':'手工坊','3':'证明实验室','4':'思维展厅','5':'方法画廊','6':'定理碑','7':'例题工作间','8':'判定研究所','9':'AAS 证明','10':'定理归纳','11':'训练场','12':'天台','all':'定理大厦'};
  const parseLv = v => v==='all' ? 'all' : +v;

  // ---------- 舞台缩放 ----------
  const pager = document.getElementById('pager');
  const prevPage = pager.querySelector('[data-act=prev]');
  const nextPage = pager.querySelector('[data-act=next]');
  function fit(){
    // All content panels end at or before y = 864. Reserve the bottom row for paging.
    const available = pager.getBoundingClientRect().top - 9;
    const s = Math.min(innerWidth/1600, available/864);
    stage.style.transform = 'translate('+(-800*s)+'px,'+((available-innerHeight)/2-432*s)+'px) scale('+s+')';
  }
  if(window.ResizeObserver) new ResizeObserver(fit).observe(pager);
  addEventListener('resize', fit); fit();

  // ---------- 文字拆分特效 ----------
  document.querySelectorAll('.fx-split').forEach(el=>{
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n=>{
        if(n.nodeType===3){ const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch=>{ const s = document.createElement('span'); s.className='ch'; s.style.setProperty('--c', i++); s.textContent = ch===' '?' ':ch; frag.appendChild(s); });
          n.replaceWith(frag); }
        else if(n.nodeType===1) walk(n);
      });
    };
    walk(el);
  });
  // 自动编号 reveal 顺序
  slides.forEach(s=>{ s.querySelectorAll('.rv').forEach((e,i)=>{ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i', i); }); });
  Chars.mount();

  // ---------- 楼层面板 ----------
  const floorsEl = document.getElementById('floors');
  const order = [12,11,10,9,8,7,6,5,4,3,2,1,0,-1];
  floorsEl.innerHTML = order.map(lv=>`<button data-lv="${lv}">${lvName(lv)}<span class="tip">${lvName(lv)} · ${FLOOR_TITLE[lv]}</span></button>`).join('');
  floorsEl.onclick = e=>{ const b = e.target.closest('button'); if(!b) return; const lv = +b.dataset.lv; const i = slides.findIndex(s=>parseLv(s.dataset.level)===lv); if(i>=0) go(i); };

  // ---------- 菜单 ----------
  const menu = document.getElementById('menu');
  menu.querySelector('.grid').innerHTML = slides.map((s,i)=>`<button data-i="${i}"><b>${lvName(parseLv(s.dataset.level))} · ${String(i+1).padStart(2,'0')}</b><span>${s.dataset.title}</span></button>`).join('');
  menu.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ menu.classList.remove('open'); go(+b.dataset.i); } else if(e.target===menu) menu.classList.remove('open'); };

  // ---------- 导航 ----------
  const lift = document.getElementById('lift'), doors = document.getElementById('doors');
  const cnt = document.querySelector('#pager .cnt'), prog = document.getElementById('progress');
  const gl = document.getElementById('gl');
  let cur = -1, busy = false;
  const inited = new Set();
  const wait = ms => new Promise(r=>setTimeout(r,ms));

  function scramble(el, final){
    const chars = '0123456789BFLR'; let n = 0; clearInterval(el._iv);
    el._iv = setInterval(()=>{ n++; el.textContent = n>7 ? final : [...final].map(()=>chars[Math.random()*chars.length|0]).join(''); if(n>7) clearInterval(el._iv); }, 45);
  }

  function activate(i){
    const s = slides[i];
    slides.forEach((x,k)=>x.classList.toggle('on', k===i));
    const lv = parseLv(s.dataset.level);
    Building.go({ level:lv, dist:+s.dataset.dist||undefined, side:s.dataset.side!=null?+s.dataset.side:0, finale:s.dataset.finale==='1', theta:s.dataset.theta!=null?+s.dataset.theta:undefined });
    gl.classList.toggle('dim', s.dataset.dim==='1');
    floorsEl.querySelectorAll('button').forEach(b=>b.classList.toggle('on', parseLv(b.dataset.lv)===lv));
    const prevLv = cur>=0 ? parseLv(slides[cur].dataset.level) : lv;
    lift.classList.remove('up','down');
    const num = v => v==='all' ? (v===prevLv? 0 : -2) : v;
    if(lv!==prevLv){ lift.classList.add(num(lv) > num(prevLv) ? 'up' : 'down'); setTimeout(()=>lift.classList.remove('up','down'), 1600); }
    scramble(lift.querySelector('.dig'), lvName(lv));
    lift.querySelector('.nm').textContent = FLOOR_TITLE[lv];
    prevPage.disabled = i===0;
    nextPage.disabled = i===N-1;
    cnt.textContent = `${i+1} / ${N}`;
    prog.style.width = ((i+1)/N*100)+'%';
    history.replaceState(null,'','#'+(i+1));
    Chars.speak(s);
    const mod = s.dataset.mod;
    if(mod && !inited.has(i)){ inited.add(i); try{ mod.split(',').forEach(m=>Geo[m](s.querySelector(`[data-root="${m}"]`)||s, hooks[m]&&hooks[m](s))); }catch(e){ console.error(e); } }
    // 数字滚动
    s.querySelectorAll('[data-count]').forEach(el=>{ const to = +el.dataset.count; const t0 = performance.now(); (function f(now){ const k = Math.min(1,(now-t0)/1400); el.textContent = Math.round(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); })(t0); });
    cur = i;
  }

  async function go(i){
    i = Math.max(0, Math.min(N-1, i));
    if(i===cur || busy) return;
    const needDoors = cur>=0 && slides[cur].dataset.level !== slides[i].dataset.level && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(needDoors){
      busy = true;
      const lv = parseLv(slides[i].dataset.level);
      doors.querySelector('b').textContent = lvName(lv);
      doors.querySelector('span').textContent = FLOOR_TITLE[lv];
      doors.classList.add('shut'); await wait(420);
      activate(i); await wait(380);
      doors.classList.remove('shut'); await wait(300);
      busy = false;
    } else activate(i);
  }
  window.goSlide = go;

  prevPage.onclick = ()=>go(cur-1);
  nextPage.onclick = ()=>go(cur+1);
  document.querySelector('[data-act=menu]').onclick = ()=>menu.classList.toggle('open');
  document.querySelector('[data-act=fs]').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.goto)));
  addEventListener('keydown', e=>{
    if(e.key===' ' && pager.contains(e.target)) return;
    if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(cur+1); }
    if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(cur-1); }
    if(e.key==='Home') go(0); if(e.key==='End') go(N-1);
    if(e.key==='m'||e.key==='M') menu.classList.toggle('open');
    if(e.key==='Escape') menu.classList.remove('open');
  });

  // ---------- 彩纸 ----------
  function confetti(n=70){
    const cols = ['#ff6b6b','#ffc145','#3ddbc4','#ffd27a','#7cc4ff','#fff'];
    for(let i=0;i<n;i++){
      const c = document.createElement('div'); c.className = 'confetti';
      c.style.left = (Math.random()*1600)+'px'; c.style.background = cols[i%cols.length];
      c.style.setProperty('--dx', (Math.random()*300-150)+'px'); c.style.setProperty('--r', (Math.random()*900)+'deg');
      c.style.animationDuration = (1.8+Math.random()*1.6)+'s'; c.style.animationDelay = (Math.random()*.4)+'s';
      c.style.clipPath = Math.random()<.5 ? 'polygon(50% 0,100% 100%,0 100%)' : 'none';
      stage.appendChild(c); setTimeout(()=>c.remove(), 4000);
    }
  }
  window.confetti = confetti;
  const cheer = (s, txt)=>{ const ch = s.querySelector('.char'); if(ch){ Chars.mood(ch,'cheer',2200); if(txt) Chars.say(ch, txt); } };

  // 模块回调
  const hooks = {
    cutPaste: s => {
      s.querySelector('.cp-reset').addEventListener('click',()=>{
        const ch=s.querySelector('.char[data-say]');
        if(ch) Chars.say(ch,ch.dataset.say);
      });
      s.querySelector('[data-root="cutPaste"]').addEventListener('cp-done', ()=>{ confetti(60); cheer(s, '看！三个角拼成了一个*平角*，正好*180°*！'); }); },
    proofLab: s => { s.querySelector('[data-root="proofLab"]').addEventListener('proof-done', ()=>{ confetti(50); cheer(s, '猜想变成了*定理*！这就是证明的力量。'); }); },
    quiz: s => (el)=>{ confetti(45); cheer(s, ['答对啦！','真棒！','漂亮！','完全正确！'][Math.random()*4|0]); }
  };

  // ---------- 总结反思：本地记忆 ----------
  const store = { get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
  document.querySelectorAll('.check').forEach((c,i)=>{ const k='tri-chk-'+i; if(store.get(k)==='1') c.classList.add('on'); c.onclick = ()=>{ c.classList.toggle('on'); store.set(k, c.classList.contains('on')?'1':'0'); if(document.querySelectorAll('.check.on').length===document.querySelectorAll('.check').length) confetti(60); }; });
  document.querySelectorAll('textarea.note').forEach((t,i)=>{ const k='tri-note-'+i; t.value = store.get(k)||''; t.oninput = ()=>store.set(k, t.value); });

  // 通用填空：点击横线揭晓
  document.addEventListener('click', e=>{ const b = e.target.closest('.blank'); if(b) b.classList.add('show'); });
  // 启动
  const start = Math.max(0, Math.min(N-1, (parseInt(location.hash.slice(1))||1)-1));
  activate(start);
  addEventListener('hashchange', ()=>{ const n = (parseInt(location.hash.slice(1))||1)-1; if(n!==cur) go(n); });
})();
