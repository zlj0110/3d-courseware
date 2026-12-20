/* =========================================================
   各页互动模块
   ========================================================= */
window.Mods = (function(){
  const G = ()=>window.Galaxy;
  const ok = (root, txt)=>root.dispatchEvent(new CustomEvent('ok', {detail:txt}));
  const $ = (r, s)=>r.querySelector(s), $$ = (r, s)=>[...r.querySelectorAll(s)];
  const DEF = {lit:1, two:.6, stars:1, gal:1, fire:0, rise:0, beam:0, photo:0, mouseOn:0, dusk:.3, sun:1, sweep:-20};
  function scene(o, dur){ const s = Object.assign({}, DEF, o||{}); for(const k in s) G().set(k, s[k], dur==null ? 1600 : dur); }
  const sleep = ms=>new Promise(r=>setTimeout(r, ms));
  const M = {};

  // 01 封面：点亮这所学校
  M.cover = root=>{
    const btn = $(root, '[data-act=light]'); let done = false;
    root._enter = ()=>{ scene(done ? {lit:1, rise:.6} : {lit:.08, two:.35, dusk:.65, rise:0}, 1200); G().mouseStars(true); };
    root._leave = ()=>G().mouseStars(false);
    btn.onclick = async ()=>{
      if(done){ G().set('rise', G().get('rise') > .5 ? 0 : 1, 1500); return; }
      done = true; btn.textContent = '✦ 灯一盏一盏亮起来……'; chime(660, 1.4);
      G().set('sweep', -5, 10); await sleep(30); G().set('sweep', 34, 3600); G().set('lit', 1, 4200); G().set('two', .7, 3000); G().set('dusk', .3, 4000);
      await sleep(2600); G().set('rise', 1, 2500); G().view('dusk', 4200);
      await sleep(1800); btn.textContent = '✦ 让微光升起 / 落下'; btn.classList.add('done'); ok(root, '每一扇窗，都是一个孩子的微光');
    };
  };

  // 02 大厅：适性双色德育
  M.hall = root=>{
    const seen = new Set();
    root._enter = ()=>scene({lit:.9, two:.5});
    $$(root, '[data-two]').forEach(b=>b.onclick = ()=>{
      $$(root, '[data-two]').forEach(x=>x.classList.toggle('on', x===b));
      const v = +b.dataset.two; G().set('two', v, 1400); G().set('sweep', -5, 10); setTimeout(()=>G().set('sweep', 30, 2600), 40);
      chime(v ? 988 : 523, 1.1); seen.add(v);
      showHint(v ? '亮色鲜明：雪白、花青、绛红、茶褐——校园立面的颜色亮了起来' : '底色醇厚：褪去色彩，是稳稳的灰色基底');
      if(seen.size===2) ok(root, '底色醇厚，亮色鲜明');
    });
  };

  // 03 三颗星
  M.core = root=>{
    const pos = [[-120, 125, -40], [-25, 165, -110], [75, 120, -50]];
    const tags = $$(root, '.star-tag'); const lit = new Set(); let rms = [];
    root._enter = ()=>{ scene({lit:.8, stars:1.25}); G().mouseStars(true); rms = tags.map((t,i)=>G().anchor(t, pos[i])); };
    root._leave = ()=>{ G().mouseStars(false); rms.forEach(f=>f()); };
    tags.forEach((t,i)=>t.onclick = ()=>{ if(lit.has(i)) return; lit.add(i); t.classList.add('lit'); chime([660, 784, 988][i], 1.6);
      G().set('stars', 1.25 + lit.size*.25, 1200);
      if(lit.size===3) ok(root, '看见每一个，善待每一个，成就每一个'); });
  };

  // 04 晨间三看
  M.morning = root=>{
    const task = $(root, '[data-task]'); const done = new Set(); let hots = [], picked = 0, rms = [];
    const btns = $$(root, '[data-c]');
    function clearHots(){ rms.forEach(f=>f()); rms = []; hots.forEach(h=>h.remove()); hots = []; }
    function finish(k, txt){ if(done.has(k)) return; done.add(k); root.querySelector(`[data-c=${k}]`).classList.add('ok'); task.innerHTML = txt; chime(880, 1);
      if(done.size===3) setTimeout(()=>{ task.innerHTML = '✔ 地面干净 · 黑板擦净 · 工具摆齐 —— <b>这一天才算真正开始。</b>'; G().view('room'); ok(root, '这一天才算真正开始'); }, 1400); }
    root._enter = ()=>{ scene({}); G().room.set({desks:1, chairs:1, books:1, paper:done.has('floor') ? 1 : 0, tools:done.has('tools') ? 1 : 0}); if(!done.has('board')) G().set('wipe', 0, 10); };
    root._leave = clearHots;
    btns.forEach(b=>b.onclick = ()=>{
      btns.forEach(x=>x.classList.toggle('on', x===b)); clearHots();
      const k = b.dataset.c;
      if(k==='floor'){ G().view('floor', 1800);
        if(done.has('floor')){ task.textContent = '地面已经干干净净。'; return; }
        task.innerHTML = '地上有纸屑——<b>点地上的金色光圈，把纸屑捡起来</b>（0 / ' + G().room.papers.length + '）';
        G().room.papers.forEach((p,i)=>{ if(p.tg) return; const h = document.createElement('div'); h.className = 'hot'; root.appendChild(h); hots.push(h);
          rms.push(G().anchor(h, [p.x, .05, p.z], 'room'));
          if(!hots.length) h.dataset.tip = '点光圈捡纸屑'; h.onclick = ()=>{ G().room.pick(i); h.classList.add('gone'); picked++; chime(1200 + picked*30, .5, .05);
            task.innerHTML = '地上有纸屑——<b>点地上的金色光圈，把纸屑捡起来</b>（' + picked + ' / ' + G().room.papers.length + '）';
            if(G().room.papers.every(p=>p.tg)) finish('floor', '地面：<b>一张纸屑也没有了。</b>'); }; });
      }
      if(k==='board'){ G().view('board', 1800);
        if(done.has('board')){ task.textContent = '黑板已经擦干净了。'; return; }
        task.innerHTML = '黑板上还有粉笔灰——<b>点黑板上的金色光圈，擦干净它</b>';
        const h = document.createElement('div'); h.className = 'hot'; root.appendChild(h); hots.push(h); rms.push(G().anchor(h, [0, 1.95, -3.75], 'room')); h.dataset.tip = '点这里擦黑板';
        h.onclick = ()=>{ h.classList.add('gone'); G().set('wipe', 1, 2400); setTimeout(()=>finish('board', '黑板：<b>擦得干干净净。</b>'), 2200); };
      }
      if(k==='tools'){ G().view('tools', 1800);
        if(done.has('tools')){ task.textContent = '劳动工具已经摆整齐了。'; return; }
        task.innerHTML = '扫帚、拖把、簸箕东倒西歪——<b>点墙角的金色光圈，让它们归位</b>';
        const h = document.createElement('div'); h.className = 'hot'; root.appendChild(h); hots.push(h); rms.push(G().anchor(h, [.6, .45, 2.95], 'room')); h.dataset.tip = '点这里让工具归位';
        h.onclick = ()=>{ h.classList.add('gone'); G().room.tidy('tools', 1); setTimeout(()=>finish('tools', '工具：<b>整整齐齐靠在墙角。</b>'), 2000); };
      }
    });
  };

  // 05 四子管理
  M.sizi = root=>{
    const meter = $(root, '.meter i'), lab = $(root, '.meter span'); const done = new Set();
    const upd = ()=>{ const p = done.size*25; meter.style.width = p + '%'; lab.textContent = '秩序 ' + p + '%'; };
    function mess(){ done.clear(); $$(root, '[data-k]').forEach(b=>b.classList.remove('on','ok')); G().room.set({desks:0, chairs:0, books:0, paper:0, tools:1}); upd(); }
    root._enter = ()=>{ scene({sun:.75}); G().set('wipe', 1, 10); if(done.size<4) mess(); };
    $$(root, '[data-k]').forEach(b=>b.onclick = ()=>{ const k = b.dataset.k; if(done.has(k)) return; done.add(k); b.classList.add('on','ok'); G().room.tidy(k, 1); chime(660 + done.size*110, 1); upd();
      if(done.size===4) setTimeout(()=>ok(root, '摆本子、正桌子、推椅子、捡渣子——结束时也守住边界'), 1500); });
    $(root, '[data-act=mess]').onclick = mess;
  };

  // 06 提醒的交接
  M.handover = root=>{
    const r = $(root, '[data-r]'), txt = $(root, '[data-t]'), bub = $(root, '[data-bub]'); let iv = null, reached = false;
    const T = [
      '<b>七年级：</b>我说得最多就是“做好四子”，放学站在门口还要喊。自觉不是一进校门就带着的，总得有人先立住标准，再一天天不松手。',
      '<b>后来：</b>我把提醒一点点收回来——放学前的提醒，交给了<b>值日班长</b>。',
      '<b>现在到八年级，已经不用人喊了。</b>真正让我放心的，是我不在的时候——外出培训回来一看，桌椅是齐的，椅子塞在桌下。'];
    const W = [['做好四子！','摆本子！','推椅子！','正桌子！','捡渣子！'], ['值日班长：推椅子～','值日班长：摆本子～','值日班长：捡渣子～'], []];
    function set(v){ txt.innerHTML = T[v]; clearInterval(iv); bub.innerHTML = '';
      G().set('sun', [.85, .6, .25][v], 1800);
      if(W[v].length) iv = setInterval(()=>{ const b = document.createElement('div'); b.className = 'bub' + (v===1 ? ' mon' : ''); b.textContent = W[v][Math.floor(Math.random()*W[v].length)];
        b.style.left = (700 + Math.random()*760) + 'px'; b.style.top = (200 + Math.random()*480) + 'px'; bub.appendChild(b); setTimeout(()=>b.remove(), 2700); }, v===0 ? 520 : 1100);
      if(v===2 && !reached){ reached = true; chime(988, 1.6); setTimeout(()=>ok(root, '无需外部提醒的自觉'), 900); } }
    r.oninput = ()=>set(+r.value);
    root._enter = ()=>{ scene({sun:.85}); G().room.set({desks:1, chairs:1, books:1, paper:1, tools:1}); set(+r.value); };
    root._leave = ()=>{ clearInterval(iv); bub.innerHTML = ''; };
  };

  // 07 完美教室：标语挂上后墙
  M.perfect = root=>{
    const chosen = [];
    root._enter = ()=>{ scene({sun:.9}); G().room.set({desks:1, chairs:1, books:1, paper:1, tools:1}); G().room.slogans(chosen); };
    root._leave = ()=>G().room.slogans([]);
    $$(root, '[data-s]').forEach(b=>b.onclick = ()=>{ const s = b.dataset.s; if(chosen.includes(s)) return; chosen.push(s); b.classList.add('on'); G().room.slogans(chosen); chime(700 + chosen.length*120, 1.2);
      showHint('孩子累了、沮丧时，一抬头看见自己选的那句话，就能打起精神');
      if(chosen.length===3) setTimeout(()=>ok(root, '他看见的不只是标语，而是自己选的那份劲儿'), 800); });
  };

  // 08 白板屏保
  M.screen = root=>{
    let screenTimer; const seen = new Set(); const IMG = {birthday:'assets/birthday.jpg', teachers:'assets/teachersday.jpg'};
    function show(k){ $$(root, '[data-sc]').forEach(x=>x.classList.toggle('on', x.dataset.sc===k)); $$(root, '[data-b]').forEach(x=>x.hidden = x.dataset.b!==k);
      G().set('sun', k==='birthday' ? .45 : .9, 1600); G().room.screen(null); clearTimeout(screenTimer); screenTimer=setTimeout(()=>{ G().room.screen(IMG[k]); G().flash(); chime(k==='birthday' ? 784 : 988, 1.4); }, 700);
      seen.add(k); if(seen.size===2) setTimeout(()=>ok(root, '美好关系的建立，是教育发生的前提'), 1600); }
    root._enter = ()=>{ scene({sun:.45}); G().room.set({desks:1, chairs:1, books:1, paper:1, tools:1}); show($(root, '[data-sc].on').dataset.sc); };
    root._leave = ()=>{clearTimeout(screenTimer);G().room.screen(null)};
    $$(root, '[data-sc]').forEach(b=>b.onclick = ()=>show(b.dataset.sc));
  };

  // 09 洞穴楼梯：向上攀登
  M.cave = root=>{
    const steps = $$(root, '[data-st]'), says = $$(root, '[data-say] span'), bar = $(root, '.climb-bar i'); let fin = false;
    function upd(c){ bar.style.width = (c*100) + '%';
      steps.forEach((s,i)=>s.classList.toggle('on', c > [.15, .45, .75][i]));
      says.forEach((s,i)=>s.classList.toggle('on', c > [.3, .6, .9][i]));
      if(c > .97 && !fin){ fin = true; G().flash(); chime(1175, 1.8); ok(root, '做过的，才真正理解'); } }
    const onC = e=>upd(e.detail);
    root._enter = ()=>{ scene({}); addEventListener('caveclimb', onC); setTimeout(()=>{ G().caveClimb(0); upd(0); }, 400); showHint('向上拖动画面或滚动滚轮 —— 沿着楼梯往上走'); };
    root._leave = ()=>removeEventListener('caveclimb', onC);
  };

  // 10 把教室打开：十二颗星绕校园
  M.open = root=>{
    const A = [
      ['项目式作业', 'assets/star-81.jpg', '班级内部，放手支持小组项目式作业'],
      ['主题班会', 'assets/star-88.jpg', '鼓励同学们自主主持班会'],
      ['运动会', 'assets/star-101.jpg', '学校第二届运动会 · 八年级组男子 4×300 米 第三名'],
      ['班BA篮球赛', 'assets/act-33.jpg', '班 BA 校园篮球赛'],
      ['艺术节', null, '艺术节、各类才艺舞台——鼓励孩子们大胆站上舞台'],
      ['器乐大赛', null, '自己策划，大胆实践'],
      ['舞蹈大赛', null, '自己策划，大胆实践'],
      ['歌手大赛', null, '自己策划，大胆实践'],
      ['学科节', null, '亮色不是少数孩子的专利'],
      ['中国青铜器博物院研学', 'assets/act-28.jpg', '走出教室，走进青铜器博物院开展研学'],
      ['麦田劳动实践', 'assets/act-30.jpg', '奔赴麦田参加劳动实践'],
      ['班级美食节', 'assets/act-31.jpg', '有人烹饪，有人清洗厨具，还主动给科任老师送去美食']];
    const box = $(root, '[data-orbit]'), pop = $(root, '[data-pop]'); let rms = [], raf = 0; const seen = new Set();
    const els = A.map((a,i)=>{ const e = document.createElement('div'); e.className = 'o'; e.innerHTML = `<i></i>${a[0]}`; box.appendChild(e);
      e.onclick = ()=>{ seen.add(i); e.classList.add('seen'); chime(600 + i*40, .9, .06);
        if(a[1]){ pop.hidden = false; pop.querySelector('img').src = a[1]; pop.querySelector('img').style.display = ''; } else { pop.hidden = false; pop.querySelector('img').style.display = 'none'; }
        pop.querySelector('b').textContent = a[0] + ' · ' + a[2];
        if(seen.size >= 6 && !root._ok){ root._ok = 1; ok(root, '每个孩子都有机会亮一下'); } };
      return e; });
    pop.querySelector('button').onclick = ()=>pop.hidden = true;
    pop.querySelector('img').onclick = e=>zoomImg(e.target.src);
    root._enter = ()=>{ scene({lit:1, two:.8}); rms = els.map((e,i)=>G().anchor(e, [0,0,0]));
      const t0 = performance.now();
      const loop = now=>{ raf = requestAnimationFrame(loop); const t = (now - t0)*.00004;
        rms.forEach((rm,i)=>{ const a = i/A.length*Math.PI*2 + t*Math.PI*2; rm.a.pos.set(22 + Math.cos(a)*74, 34 + (i%3)*13 + Math.sin(a*2 + i)*4, 5 + Math.sin(a)*58); }); };
      raf = requestAnimationFrame(loop); };
    root._leave = ()=>{ cancelAnimationFrame(raf); rms.forEach(f=>f()); pop.hidden = true; };
  };

  // 11 研学胶片
  M.trip = root=>{
    const G1 = {museum:['assets/act-27.jpg','assets/act-28.jpg','assets/trip-37.jpg','assets/trip-38.jpg','assets/trip-40.jpg'], wheat:['assets/act-29.jpg','assets/act-30.jpg','assets/trip-42.jpg','assets/trip-43.jpg']};
    const film = $(root, '[data-film]'); const seen = new Set();
    function show(k){ $$(root, '[data-g]').forEach(x=>x.classList.toggle('on', x.dataset.g===k)); $$(root, '[data-gt]').forEach(x=>x.hidden = x.dataset.gt!==k);
      film.innerHTML = ''; G1[k].forEach((n,i)=>{ const im = document.createElement('img'); im.src = n; im.className = 'ph'; film.appendChild(im);
        const L = G1[k].length, a = (i - (L-1)/2);
        im.style.transform = `translate(${240 + a*40}px, ${600}px) rotate(${a*14}deg)`; im.style.opacity = 0;
        setTimeout(()=>{ im.style.opacity = 1; im.style.transform = `translate(${230 + a*120}px, ${200 + Math.abs(a)*36}px) rotate(${a*7}deg) translateZ(${-Math.abs(a)*60}px)`; im.style.zIndex = 10 - Math.abs(a)|0; }, 60 + i*140); });
      seen.add(k); chime(k==='museum' ? 659 : 880, 1); if(seen.size===2) setTimeout(()=>ok(root, '很多成长，必须亲身经历，才能够真正发生'), 1500); }
    root._enter = ()=>{ scene({}); show($(root, '[data-g].on').dataset.g); };
    $$(root, '[data-g]').forEach(b=>b.onclick = ()=>show(b.dataset.g));
  };

  // 12 美食节
  M.food = root=>{
    const imgs = ['assets/food-50.jpg','assets/food-45.jpg','assets/food-46.jpg','assets/food-47.jpg','assets/food-48.jpg','assets/food-49.jpg','assets/food-51.jpg','assets/food-52.jpg','assets/food-53.jpg','assets/food-54.jpg','assets/act-31.jpg','assets/act-32.jpg'];
    const mo = $(root, '[data-mosaic]'); mo.innerHTML = imgs.map(n=>`<img class="ph" src="${n}" alt="班级美食节">`).join('');
    const ims = $$(mo, 'img'), res = $(root, '[data-res]'); const done = new Set();
    root._enter = ()=>scene({lit:1});
    $$(root, '[data-r]').forEach(b=>b.onclick = ()=>{ const k = +b.dataset.r; if(done.has(k)) return; done.add(k); b.classList.add('on'); chime(600 + done.size*120, 1);
      const per = Math.ceil(ims.length/4); ims.slice((done.size-1)*per, done.size*per).forEach((im,j)=>setTimeout(()=>im.classList.add('on'), j*160));
      if(done.size===4){ res.classList.add('on'); setTimeout(()=>ok(root, '个体小小的微光，慢慢汇聚成集体的力量'), 1200); } });
  };

  // 13 正向反馈：光束回家
  M.feedback = root=>{
    const ph = $(root, '[data-phones]'); const ids = ['assets/chat-61.jpg','assets/chat-63.jpg','assets/chat-64.jpg','assets/chat-65.jpg','assets/chat-66.jpg','assets/chat-67.jpg','assets/chat-59.jpg','assets/chat-62.jpg'];
    ph.innerHTML = ids.map(u=>`<img class="ph" src="${u}" alt="家长消息">`).join('');
    const ims = $$(ph, 'img'); let beamed = false; const flipped = new Set();
    const check = ()=>{ if(beamed && flipped.size===4 && !root._ok){ root._ok = 1; ok(root, '从“被看见”走向“被需要”'); } };
    root._enter = ()=>{ scene({lit:1, beam:beamed ? 1 : 0});
      ims.forEach((im,i)=>{ im.style.opacity = 0; im.style.transform = `translate(${360}px, ${700}px) rotate(0deg) scale(.6)`;
        setTimeout(()=>{ im.style.opacity = 1; const a = i - (ims.length-1)/2; im.style.transform = `translate(${355 + a*92}px, ${120 + Math.abs(a)*28 + (i%2)*40}px) rotate(${a*5}deg)`; }, 300 + i*130); }); };
    $(root, '[data-act=beam]').onclick = e=>{ beamed = true; e.target.classList.add('done'); G().set('beam', 1, 3000); chime(784, 1.6); showHint('一条条好消息，沿着光回到每一个家'); check(); };
    $$(root, '.fc').forEach(c=>c.onclick = ()=>{ c.classList.toggle('flip'); flipped.add(c); chime(880, .6, .05); check(); });
  };

  // 14 4F
  M.f4 = root=>{
    const bs = $$(root, '[data-f]'), line = $(root, '.f4-lines polyline'), msgs = $(root, '[data-msgs]'); let next = 0; const pts = [];
    root._enter = ()=>scene({lit:.9, stars:1.4});
    bs.forEach(b=>b.onclick = ()=>{ const f = +b.dataset.f; if(f < next) return;
      if(f !== next){ b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); showHint('顺序是 Fact → Feeling → Finding → Future'); return; }
      b.classList.add('on'); next++; chime([523, 659, 784, 1047][f], 1.3);
      pts.push(`${b.offsetLeft + 40},${b.offsetTop + 28}`); line.setAttribute('points', pts.join(' '));
      if(next===4){ setTimeout(()=>{ msgs.hidden = false; ok(root, '说事实、说感受、说办法、说期许'); }, 900); } });
  };

  // 15 星辰六班
  M.stars = root=>{
    const urls = ['assets/star-80.jpg','assets/star-81.jpg','assets/star-82.jpg','assets/star-83.jpg','assets/star-84.jpg','assets/star-85.jpg','assets/star-86.jpg','assets/star-87.jpg','assets/star-88.jpg','assets/star-89.jpg','assets/star-90.jpg','assets/star-91.jpg','assets/star-92.jpg','assets/star-93.jpg','assets/star-94.jpg','assets/star-95.jpg','assets/star-96.jpg','assets/star-97.jpg','assets/star-98.jpg','assets/star-99.jpg','assets/star-100.jpg','assets/star-101.jpg','assets/star-102.jpg','assets/star-103.jpg','assets/star-104.jpg','assets/star-105.jpg','assets/star-106.jpg','assets/star-107.jpg','assets/star-108.jpg','assets/star-109.jpg'];
    let built = false; const seen = new Set();
    root._enter = ()=>{ if(!built){ built = true; G().setPhotos(urls); }
      scene({lit:.7, photo:1, gal:.8}, 2600); G().mouseStars(true);
      G().onPhoto = url=>{ zoomImg(url); chime(988, .8, .05); }; };
    root._leave = ()=>{ G().onPhoto = null; G().mouseStars(false); };
    $$(root, '[data-g]').forEach(b=>b.onclick = ()=>{ const k = b.dataset.g; seen.add(k); $$(root, '[data-g]').forEach(x=>x.classList.toggle('on', x===b));
      if(k==='fire'){ G().set('photo', 0, 900); G().set('fire', 1, 2600); G().view('fire', 2400); chime(523, 1.6); }
      else { G().set('fire', 0, 3000); G().set('photo', 1, 3200); G().view('photos', 2600); chime(1047, 1.6); }
      if(seen.size===2) setTimeout(()=>ok(root, '聚时是一团火，散时作满天星'), 2600); });
  };

  // 16 尾声
  M.end = root=>{
    root._enter = ()=>{ scene({lit:1, rise:1, two:.8, stars:1.4, dusk:.2}, 2400); G().mouseStars(true); };
    root._leave = ()=>G().mouseStars(false);
  };
  return M;
})();
