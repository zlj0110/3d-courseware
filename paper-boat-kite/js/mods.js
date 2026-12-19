/* =========================================================
   各页互动模块
   ========================================================= */
(function(){
  const V = () => window.Valley || {};
  const ok = (root, txt) => root.dispatchEvent(new CustomEvent('ok', {detail:txt}));
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const hint = t => window.showHint && window.showHint(t);

  window.Mods = {
    /* 字词大闯关 */
    words(root){
      const cards = [...root.querySelectorAll('.kcard')]; let n = 0;
      cards.forEach(c=>c.onclick = ()=>{ if(!c.classList.contains('flip')){ c.classList.add('flip'); if(++n===cards.length) ok(root,'六个生字都认识啦！'); } else c.classList.remove('flip'); });
      const show = root.querySelector('.py-show');
      root.querySelectorAll('.words-row .btn').forEach(b=>b.onclick = ()=>{ show.innerHTML = `${b.dataset.py}　<span style="color:var(--ink);font-family:var(--kai)">${b.textContent}</span>`; b.classList.add('gold'); });
      root._enter = ()=>{};
    },
    /* 友谊三部曲：点图片切换天气 */
    stages(root){
      const cards = root.querySelectorAll('.card');
      const views = {happy:['foot','happy'], sad:['both','sad'], sunset:['both','sunset']};
      cards.forEach(c=>c.onclick = e=>{ cards.forEach(x=>x.classList.toggle('on', x===c)); const [v,m] = views[c.dataset.st]; V().mood(m); V().view(v); V().chars(m==='sad'?'sad':'happy');
        if(!e.target.closest('.blank')) c.querySelector('.blank').classList.add('show'); });
      root._enter = ()=>{ cards.forEach(x=>x.classList.remove('on')); };
    },
    /* 任务1：默读 + 山谷寻宝 */
    read(root){
      const slide = root.closest('.slide'); const zoom = slide.querySelector('.zoom');
      root.querySelector('.tb').onclick = ()=>zoom.style.display = 'grid'; zoom.onclick = ()=>zoom.style.display = 'none';
      const ans = { squirrelHouse:'✅ 松鼠住在<b>山顶</b>上。', bearHouse:'✅ 小熊住在<b>山脚</b>下。', stream:'✅ 小溪从山上<b>往下流</b>，正好流过小熊家门口。' };
      const alias = { squirrel:'squirrelHouse', bear:'bearHouse' };
      const found = new Set();
      const pick = name=>{ name = alias[name]||name; const li = root.querySelector(`.find li[data-k="${name}"]`); if(!li || found.has(name)) return; found.add(name); li.innerHTML = ans[name]; li.style.color = 'var(--green)';
        if(name==='squirrelHouse') V().view('summit'); if(name==='bearHouse') V().view('foot'); if(name==='stream') V().view('stream');
        if(found.size===3){ ok(root,'山谷地图全找到啦！'); setTimeout(()=>V().view('valley', .42), 2600); } };
      root._enter = ()=>{ V().onPick = pick; hint('点一点 3D 山谷里的松鼠家、小熊家和小溪'); };
      root._enter();
    },
    /* 纸船漂、风筝飘 */
    journey(root){
      let busy = false;
      const run = async (fn)=>{ if(busy) return; busy = true; root.querySelectorAll('[data-act]').forEach(b=>b.disabled = true); await fn(); root.querySelectorAll('[data-act]').forEach(b=>b.disabled = false); busy = false; };
      root.querySelector('[data-act=boat]').onclick = ()=>run(async ()=>{ V().reset(); await V().sendBoat({follow:true, ms:12000}); V().view('foot'); V().chars('happy'); });
      root.querySelector('[data-act=kite]').onclick = ()=>run(async ()=>{ V().reset(); V().view('valley', .3); await V().flyKite({follow:true, ms:11000}); V().view('summit'); V().chars('happy'); });
      root._enter = ()=>{ busy = false; root.querySelectorAll('[data-act]').forEach(b=>b.disabled = false); };
    },
    /* 漂 / 飘 分类 */
    sort(root){
      const zW = root.querySelector('.zone.water .got'), zF = root.querySelector('.zone.wind .got'); let n = 0; const items = root.querySelectorAll('.item');
      items.forEach(it=>it.querySelectorAll('button').forEach(b=>b.onclick = ()=>{
        if(b.textContent===it.dataset.a){ it.classList.add('ok'); const txt = it.querySelector('span').textContent.replace(/（　）/g, it.dataset.a);
          const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = txt; (it.dataset.a==='漂'?zW:zF).appendChild(chip);
          V().word(it.dataset.a, it.dataset.a==='漂'?'water':'wind'); if(++n===items.length) ok(root,'漂和飘，分得清清楚楚！'); }
        else { it.classList.remove('bad'); void it.offsetWidth; it.classList.add('bad'); } }));
      root._enter = ()=>{ zW.innerHTML = zF.innerHTML = ''; n = 0; items.forEach(i=>i.classList.remove('ok')); };
    },
    /* 乐坏了：礼物 */
    gifts(root){
      const bar = root.querySelector('.moodbar i'); let lv = 0; const up = ()=>{ lv = Math.min(100, lv+50); bar.style.width = lv+'%'; if(lv>=100) ok(root,'乐坏了！'); };
      let busy = false;
      root.querySelector('[data-act=g1]').onclick = async ()=>{ if(busy) return; busy = true; V().reset(); await V().sendBoat({gift:'pinecone', note:'祝你快乐！', follow:true, ms:9000}); V().view('foot'); up(); busy = false; };
      root.querySelector('[data-act=g2]').onclick = async ()=>{ if(busy) return; busy = true; V().reset(); await V().flyKite({gift:'strawberry', wing:'祝你幸福！', follow:true, ms:9000}); V().view('summit'); up(); busy = false; };
      root._enter = ()=>{ lv = 0; bar.style.width = '0'; busy = false; };
    },
    /* 吵架 */
    quarrel(root){
      const a = document.getElementById('a-heart');
      const play = ()=>{ if(!window.soundOn) return; try{ a.currentTime = 0; a.volume = 1; a.play(); }catch(e){} };
      root.querySelector('[data-act=heart]').onclick = ()=>{ a.currentTime = 0; a.play(); };
      root._enter = ()=>setTimeout(play, 900);
      root._enter();
    },
    /* 任务2：每天扎风筝/折纸船 */
    sorry(root){
      let k = 0, b = 0; const kn = root.querySelector('.k-n'), bn = root.querySelector('.b-n');
      const upd = ()=>{ V().hangKites(k); V().roofBoats(b); kn.textContent = `树上 ${k} 只风筝`; bn.textContent = `屋顶 ${b} 只纸船`; if(k>=7 && b>=7) ok(root,'一天又一天……他们其实都很想念对方。'); };
      root.querySelector('[data-act=kite]').onclick = ()=>{ if(k<7){ k++; V().view('foot'); upd(); } };
      root.querySelector('[data-act=boat]').onclick = ()=>{ if(b<7){ b++; V().view('summit'); upd(); } };
      root._enter = ()=>{ k = 0; b = 0; upd(); };
      root._enter();
    },
    /* 傍晚：钢琴配乐 */
    dusk(root){
      const a = document.getElementById('a-piano'); const btn = root.querySelector('[data-act=piano]'), lab = btn.querySelector('span');
      const sync = ()=>lab.textContent = a.paused ? '播放' : '暂停';
      btn.onclick = ()=>{ if(a.paused){ a.volume = .8; a.play(); } else a.pause(); };
      a.addEventListener('play', sync); a.addEventListener('pause', sync);
      root._enter = ()=>{ if(window.soundOn){ a.currentTime = 0; a.volume = .8; a.play().catch(()=>{}); } };
      root._enter();
    },
    interview(root){
      const slide = root.closest('.slide');
      slide.querySelectorAll('.thought button').forEach(b=>b.onclick = ()=>b.classList.toggle('open'));
      root._enter = ()=>slide.querySelectorAll('.thought button').forEach(b=>b.classList.remove('open'));
    },
    /* 任务3：和好 */
    makeup(root){
      const s1 = root.querySelector('[data-act=s1]'), s2 = root.querySelector('[data-act=s2]'), o1 = root.querySelector('.out1'), o2 = root.querySelector('.out2');
      s1.onclick = async ()=>{ s1.disabled = true; o1.style.opacity = 1; await V().sendBoat({note:'如果你愿意和好，\n就放一只风筝吧。', follow:true, ms:12000}); V().view('foot'); V().chars('normal'); s2.disabled = false; };
      s2.onclick = async ()=>{ s2.disabled = true; V().mood('sunset'); V().view('valley', .3); await V().flyKite({wing:'祝你快乐！', follow:true, ms:10000}); V().view('summit'); V().chars('cry'); o2.style.opacity = 1; V().hangKites(0); V().roofBoats(0); ok(root,'他们和好啦！'); };
      root._enter = ()=>{ s1.disabled = false; s2.disabled = true; o1.style.opacity = o2.style.opacity = .15; };
    },
    /* 心里话风筝 */
    wish(root){
      const ta = root.querySelector('textarea'), list = root.querySelector('.wlist');
      const fly = t=>{ t = (t||'').trim(); if(!t) { ta.focus(); return; } V().wish(t.slice(0,18)); const s = document.createElement('span'); s.textContent = t; list.prepend(s); ta.value = ''; ok(root,'心里话飞上天空啦！'); };
      root.querySelector('[data-act=fly]').onclick = ()=>fly(ta.value);
      root.querySelectorAll('.presets .btn').forEach(b=>b.onclick = ()=>fly(b.textContent));
      root._enter = ()=>{};
    },
    /* 任务4：讲故事 —— 每句提示对应山谷里的一幕 */
    tell(root){
      const beats = {
        1:()=>{ V().mood('happy'); V().chars('happy'); V().hangKites(0); V().roofBoats(0); V().reset(); V().sendBoat({gift:'pinecone', follow:false, ms:5000}); V().view('foot'); },
        2:()=>{ V().mood('happy'); V().chars('happy'); V().reset(); V().flyKite({gift:'strawberry', follow:false, ms:6000}); V().view('both'); },
        3:()=>{ V().mood('sad'); V().chars('sad'); V().reset(); V().hangKites(7); V().view('foot'); },
        4:()=>{ V().mood('sad'); V().chars('sad'); V().reset(); V().roofBoats(7); V().view('summit'); },
        5:()=>{ V().mood('sunset'); V().chars('cry'); V().hangKites(0); V().roofBoats(0); V().reset(); V().flyKite({follow:false, ms:6000}); V().view('both'); }
      };
      const bs = root.querySelectorAll('[data-b]'); const seen = new Set();
      bs.forEach(b=>b.onclick = ()=>{ bs.forEach(x=>x.classList.toggle('pri', x===b)); beats[b.dataset.b](); seen.add(b.dataset.b); if(seen.size===5) ok(root,'你就是“童话大王”！'); });
      root._enter = ()=>{ bs.forEach(x=>x.classList.remove('pri')); seen.clear(); };
    },
    /* 故事大会：背景视频 + 星星评价 */
    show(root){
      root.querySelectorAll('.stars').forEach(s=>{ s.style.cursor = 'pointer'; s.style.color = 'var(--gold)'; s.style.fontSize = '26px';
        s.onclick = e=>{ const r = s.getBoundingClientRect(); const n = Math.min(3, Math.floor((e.clientX - r.left)/r.width*3)+1); s.textContent = '★'.repeat(n)+'☆'.repeat(3-n); }; });
      root._enter = ()=>{};
    },
    /* 板书 */
    board(root){
      const ch = [...root.querySelectorAll('.chalk')]; let i = 0;
      const btn = root.closest('.slide').querySelector('[data-act=chalk]');
      btn.onclick = ()=>{ if(i<ch.length){ ch[i++].classList.add('show'); if(i===ch.length){ btn.textContent = '✅ 板书完成'; ok(root,'主动和好，珍惜友谊！'); } } };
      root._enter = ()=>{ i = 0; ch.forEach(c=>c.classList.remove('show')); btn.textContent = '✏️ 写板书'; };
    }
  };
})();
