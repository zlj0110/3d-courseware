/* =========================================================
   蓝染世界 · 互动模块
   ========================================================= */
window.Mods = (function(){
  const G = ()=>window.Gallery || {};
  const ok = (root, t)=>root.dispatchEvent(new CustomEvent('ok', {detail:t}));
  const $ = (r, s)=>r.querySelector(s), $$ = (r, s)=>[...r.querySelectorAll(s)];
  const wait = ms=>new Promise(r=>setTimeout(r, ms));

  const JAR = [
    ['蓝草', '采收菘蓝、马蓝、蓼蓝的茎叶——蓝色就藏在这些绿叶里。'],
    ['浸泡', '茎叶浸在水里发酵数日，色素慢慢溶出，水变成黄绿色。'],
    ['打靛', '加入石灰反复搅打，泡沫由黄绿转为蓝紫，浮起的是“靛花”。'],
    ['沉淀', '静置后，靛蓝沉到缸底，倒掉上层清水。'],
    ['靛泥', '得到深蓝色的靛泥——这就是染缸里那一缸深沉的“蓝”。']
  ];
  const TECH = {
    zharan:['扎染 · 绞缬', '用线把布<b>捆扎、缝绞</b>，扎紧的地方染料进不去，留下自然晕染的白花。'],
    laran:['蜡染 · 蜡缬', '用蜡刀蘸<b>熔化的蜡液</b>在布上描绘，蜡封住的地方防染，还会出现独特的“冰纹”。'],
    jiaran:['夹染 · 夹缬', '用两块<b>雕刻对称花纹的木版</b>把布夹紧，夹住的部分不着色，图案左右对称。'],
    lanyin:['型糊染 · 灰缬', '在<b>镂空花版</b>上刮涂石灰和黄豆粉调成的<b>防染浆</b>，染后刮去灰浆露出白花——这就是“蓝印花布”。']
  };
  const CRAFT = [
    ['刻版', '在刷过桐油的皮纸上镂刻花纹，制成<b>花版</b>。断刀、连刀要讲究，纹样不能“掉块”。'],
    ['刮浆', '把花版覆在白布上，用刮刀刮上<b>石灰 + 黄豆粉</b>调成的防染浆，浆透过镂空处留在布上。'],
    ['浸染', '浆干后入靛缸浸染，出缸后在空气中<b>氧化由绿变蓝</b>，反复多次，颜色越来越深。'],
    ['除灰', '染好晾干后，用刀<b>刮去灰浆</b>，被浆保护的地方露出白色花纹。'],
    ['漂洗', '清水中反复漂洗，洗去浮色和残留的浆粉，蓝白更加分明。'],
    ['晾晒', '挂上高高的晾架自然晒干，一匹蓝印花布就诞生了。']
  ];
  const TR = [
    ['原作', '立体的彩绘泥塑，色彩浓艳、纹样繁复。'],
    ['抓轮廓', '先抓住最有特点的<b>外轮廓</b>：圆头、大眼、短腿、卷尾。'],
    ['去细节', '<b>去掉繁琐的细节</b>，把层层叠叠的花纹概括成几块大的面。'],
    ['变平面', '把立体变成<b>平面</b>，用点、线、面重新组织，只留下两种颜色。'],
    ['蓝白', '最终得到<b>蓝白两色</b>的蓝印花布纹样——形变了，泥塑的“神”还在。']
  ];

  return {
    plants(root){
      $$(root, '.plants-btns .btn').forEach(b=>b.onclick = ()=>{ $$(root,'.plants-btns .btn').forEach(x=>x.classList.toggle('on', x===b)); G().close(b.dataset.k); });
      const det = $(root, '.jar-detail'); const seen = new Set();
      $$(root, '.jar-steps .btn').forEach((b,i)=>b.onclick = ()=>{ G().view('jars'); G().jar(i); $$(root,'.jar-steps .btn').forEach((x,k)=>{ x.classList.toggle('on', k===i); }); b.classList.add('done');
        det.innerHTML = `<b>${JAR[i][0]}</b>　${JAR[i][1]}`; seen.add(i); if(seen.size===5 && !root._done){ root._done = 1; ok(root, '从一株蓝草到一缸靛蓝，你看懂了“青出于蓝”！'); } });
      G().onPick = k=>{ const m = /^jar(\d)$/.exec(k); if(m){ $$(root,'.jar-steps .btn')[+m[1]].click(); return true; } };
      root._enter = ()=>{ G().onPick = k=>{ const m = /^jar(\d)$/.exec(k); if(m){ $$(root,'.jar-steps .btn')[+m[1]].click(); return true; } }; };
    },
    tech(root){
      const det = $(root, '.tech-detail'); const seen = new Set();
      const show = k=>{ if(!TECH[k]) return false; G().close(k); $$(root,'.tech-btns .btn').forEach(x=>x.classList.toggle('on', x.dataset.k===k)); det.innerHTML = `<b>${TECH[k][0]}</b>　${TECH[k][1]}`; seen.add(k);
        if(seen.size===4 && !root._done){ root._done = 1; ok(root, '四种技艺，一个共同的秘密——防染！'); } return true; };
      $$(root, '.tech-btns .btn').forEach(b=>b.onclick = ()=>show(b.dataset.k));
      const pick = ()=>{ G().onPick = show; }; pick(); root._enter = pick;
    },
    works(root){
      $$(root, '.works-btns .btn').forEach(b=>b.onclick = ()=>{ $$(root,'.works-btns .btn').forEach(x=>x.classList.toggle('on', x===b)); G().close(b.dataset.k); });
      root.addEventListener('click', ()=>{ if(!root._done && $$(root,'.reveal.open').length===3){ root._done = 1; ok(root, '色彩、造型、内容——蓝白之美，你都读懂了。'); } });
    },
    craft(root){
      const det = $(root, '.craft-detail'); const seen = new Set();
      $$(root, '.craft-steps .btn').forEach((b,i)=>b.onclick = ()=>{ $$(root,'.craft-steps .btn').forEach(x=>x.classList.remove('on')); b.classList.add('on','done'); det.innerHTML = `<b>${CRAFT[i][0]}</b>　${CRAFT[i][1]}`; seen.add(i);
        if(seen.size===6 && !root._done){ root._done = 1; ok(root, '六道工序，环环相扣——核心就是“防染”。'); } });
    },
    sort(root){
      const ITEMS = [['坚持手工刻版、刮浆、靛蓝浸染的核心技艺','z'],['资助非遗传承人，带徒授艺','z'],['制定法律保护非遗','z'],['设计开发蓝印花布文创产品','c'],['把家乡泥塑转译成蓝白新纹样','c'],['用蓝印花布布置艺术节展区','c']];
      const pool = $(root, '.pool'); let sel = null, done = 0;
      const build = ()=>{ pool.innerHTML = ''; $$(root,'.bucket .chip').forEach(c=>c.remove()); done = 0; sel = null;
        ITEMS.map(x=>x).sort(()=>Math.random()-.5).forEach(([t,b])=>{ const c = document.createElement('button'); c.className = 'chip'; c.textContent = t; c.dataset.b = b; c.onclick = e=>{ e.stopPropagation(); if(c.parentNode!==pool) return; $$(root,'.chip').forEach(x=>x.classList.remove('sel')); c.classList.add('sel'); sel = c; }; pool.appendChild(c); }); };
      $$(root, '.bucket').forEach(bk=>bk.onclick = ()=>{ if(!sel) return showHint('先点选左侧的一张卡片'); if(sel.dataset.b===bk.dataset.b){ sel.classList.remove('sel'); sel.classList.add('done'); bk.appendChild(sel); sel = null; done++; if(done===ITEMS.length) ok(root, '守住核心技艺，再大胆创新——这就是“守正创新”！'); }
        else { const s = sel; s.classList.remove('bad'); void s.offsetWidth; s.classList.add('bad'); showHint(bk.dataset.b==='z' ? '这一条是在“拓展空间、创新形式”哦' : '这一条是在守护核心技艺和传承人'); } });
      build();
    },
    clay(root){
      const pick = ()=>{ G().onPick = k=>{ if(/^clay/.test(k)){ G().close(k); return true; } }; }; pick(); root._enter = pick;
      root.addEventListener('click', ()=>{ if(!root._done && $$(root,'.reveal.open').length===3){ root._done = 1; ok(root, '造型夸张、纹样繁复、色彩浓烈——接下来，给它做减法！'); } });
    },
    trans(root){
      const sl = $(root, '.slider'), ticks = $$(root, '.ticks span'), det = $(root, '.trans-detail');
      const set = v=>{ G().trans(v); const i = Math.round(v); ticks.forEach((t,k)=>t.classList.toggle('on', k===i)); det.innerHTML = `<b>${TR[i][0]}</b>　${TR[i][1]}`; if(v>=3.98 && !root._done){ root._done = 1; ok(root, '抓轮廓 → 去细节 → 变平面 → 蓝白，转译完成！'); } };
      sl.oninput = ()=>set(+sl.value);
      ticks.forEach((t,k)=>{ t.style.cursor = 'pointer'; t.onclick = ()=>{ sl.value = k; set(k); }; });
      let playing = false;
      $(root, '.trans-play').onclick = async ()=>{ if(playing) return; playing = true; for(let k=0;k<=4;k++){ const from = +sl.value, to = k; const t0 = performance.now();
          await new Promise(r=>{ const f = now=>{ const t = Math.min(1, (now-t0)/1100); const v = from + (to-from)*t; sl.value = v; set(v); t<1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); await wait(1300); } playing = false; };
      root._enter = ()=>set(+sl.value); set(0);
    },
    zodiac(root){
      const zoom = ()=>{ const z = document.getElementById('zoom'); z.querySelector('img').src = AP('zodiac.jpg'); z.style.display = 'flex'; };
      $(root, '.zod-zoom').onclick = zoom;
      const pick = ()=>{ G().onPick = k=>{ if(k==='zodiac'){ zoom(); return true; } }; }; pick(); root._enter = pick;
    },
    dye(root){
      const S = G().sim; if(!S) return;
      const rows = $$(root, '.dyeflow .row'); let step = 0;
      const setStep = n=>{ step = n; S.board(n<=1); S.phase(n>=3 ? 3 : 0); rows.forEach((r,i)=>{ r.classList.toggle('on', i===n); r.classList.toggle('done', i<n); }); G().tool = n===1 ? 'A' : n===3 ? 'B' : null;
        if(n===1) showHint('在桌上的白布上按住拖动，刮上防染浆'); if(n===3) showHint('按住拖动，刮掉灰浆，露出白色花纹'); };
      const meters = $$(root, '.meter i'); let dips = 0;
      const upd = which=>{ const c = S.coverage(which); const m = which==='A' ? meters[0] : meters[1]; m.style.width = Math.min(100, c*100/.85)+'%'; return c; };
      G().onPaint = which=>{ const c = upd(which); if(which==='A' && step===1 && c>.85){ S.fill('A'); upd('A'); setStep(2); showHint('浆刮好了！点击“浸入染缸”'); }
        if(which==='B' && step===3 && c>.85){ S.fill('B'); upd('B'); setStep(4); showHint('白花出来了！挂上晾布架吧'); } };
      $$(root, '.pat-btns .btn').forEach(b=>b.onclick = ()=>{ if(step>1) return showHint('已经开始刮浆了，可以“再染一块”换花版'); $$(root,'.pat-btns .btn').forEach(x=>x.classList.toggle('on', x===b)); S.pattern(b.dataset.p); setStep(1); });
      $(root, '.quick-a').onclick = ()=>{ if(step>1) return; if(step===0) setStep(1); S.fill('A'); upd('A'); setStep(2); };
      const dipBtn = $(root, '.dip-btn');
      dipBtn.onclick = async ()=>{ if(step<2) return showHint('先选花版、刮好防染浆'); if(step>2 || S.state.busy) return; G().view('workshop'); dipBtn.disabled = true; G().tool = null;
        const n = await S.dip(); dips = n; $$(root,'.dips i').forEach((d,i)=>d.style.background = i<n ? ['#8fb0cc','#5f86b2','#3a5f92','#243f73','#16295a'][i] : 'transparent');
        G().view('bench'); dipBtn.disabled = false;
        if(n===1) showHint('出缸时偏黄绿，接触空气氧化后才变蓝。再浸几次颜色会更深');
        if(n>=3){ dipBtn.textContent = n>=5 ? '已到最深' : '再浸一次'; if(n>=5) dipBtn.disabled = true; if(step===2){ setStep(3); } } };
      $(root, '.quick-b').onclick = ()=>{ if(step!==3) return showHint(step<3 ? '至少浸染三次后再除灰' : ''); S.fill('B'); upd('B'); setStep(4); };
      $(root, '.hang-btn').onclick = async ()=>{ if(step!==4) return; G().view('rack'); await S.hang(); ok(root, '一块属于你的蓝印花布完成了！'); setStep(5); };
      $(root, '.again-btn').onclick = ()=>{ S.reset(); dips = 0; $$(root,'.dips i').forEach(d=>d.style.background = 'transparent'); meters.forEach(m=>m.style.width = 0); dipBtn.textContent = '浸入染缸'; dipBtn.disabled = false; G().view('bench'); setStep(1); };
      const pick = ()=>{ G().onPick = k=>{ if(k==='practice'){ const z = document.getElementById('zoom'); z.querySelector('img').src = AP('practice.jpg'); z.style.display = 'flex'; return true; } }; };
      pick(); root._enter = ()=>{ pick(); setStep(step); }; S.reset(); setStep(1);
    },
    curate(root){
      const C = G().curate; if(!C) return;
      const WORKS = [['lanyin','蓝印花布'],['fish','鱼纹方巾'],['menlian','门帘'],['doudou','肚兜'],['fangjin','方巾'],['zharan','扎染'],['clay','泥塑虎'],['zodiac','十二生肖'],['practice','课堂实践']];
      const IMG = {lanyin:'lanyin',fish:'fish',menlian:'menlian',doudou:'doudou',fangjin:'fangjin',zharan:'zharan',clay:'clay-blue',zodiac:'zodiac',practice:'practice'};
      const pal = $(root, '.palette');
      pal.innerHTML = WORKS.map(([k,n])=>`<button data-k="${k}"><img src="${AP(IMG[k]+'.jpg')}" alt="">${n}</button>`).join('');
      $$(pal, 'button').forEach(b=>b.onclick = ()=>{ if(C.count()>=12) return showHint('展墙已经很满了，留白也是设计'); C.add(b.dataset.k); });
      $$(root, '[data-r]').forEach(b=>b.onclick = ()=>C.rotate(+b.dataset.r));
      $(root, '.cur-del').onclick = ()=>C.remove();
      $(root, '.cur-clear').onclick = ()=>{ C.clear(); C.open(false); };
      $(root, '.cur-demo').onclick = ()=>{ C.clear(); [['lanyin',-4.2,2.9,0],['menlian',-2.7,2.7,0],['zodiac',0,3.6,0],['clay',0,1.75,0],['fish',2.5,2.9,-12],['practice',4.4,2.4,0]].forEach(a=>C.add(...a)); C.open(true); showHint('示范：主次分明（生肖居中）、两侧呼应、局部斜置制造动势'); };
      $(root, '.cur-open').onclick = ()=>{ if(C.count()<3) return showHint('至少放上三件作品再开展'); C.open(true); ok(root, '开展！请小组代表陈述你们的设计思路'); };
      const chk = $$(document, '.cur-check input'); chk.forEach(c=>c.onchange = ()=>{ if(chk.every(x=>x.checked)) showHint('方向、疏密、节奏都考虑到了，展板会“说话”了！'); });
      const on = ()=>{ G().tool = 'curate'; }; on(); root._enter = on;
    },
    rubric(root){
      const rows = $$(root, 'tr'); const msg = $(root, '.rub-msg');
      rows.forEach(tr=>$$(tr, 'td').forEach(td=>td.onclick = ()=>{ $$(tr,'td').forEach(x=>x.classList.toggle('on', x===td));
        const picked = rows.map(r=>$$(r,'td').findIndex(x=>x.classList.contains('on'))); if(picked.every(i=>i>=0)){ const stars = picked.reduce((s,i)=>s+3-i, 0);
          msg.innerHTML = `你的自评：<b style="color:var(--ind);font-size:18px">${'★'.repeat(stars)}</b>（${stars} / 9）　${stars>=8 ? '优秀的小策展人！' : stars>=6 ? '很不错，继续把非遗带进生活。' : '下次策展，期待你更投入！'}`; if(stars>=8) ok(root, '优秀的小策展人！'); } }));
    },
    figure(root){
      const fig = $(root, '.fig'); $$(root, '[data-f]').forEach(b=>b.onclick = ()=>{ $$(root,'[data-f]').forEach(x=>x.classList.toggle('on', x===b)); fig.classList.remove('blue','neg'); if(b.dataset.f) fig.classList.add(b.dataset.f); });
    }
  };
})();
