/* =========================================================
   蓝染世界 · 互动模块
   ========================================================= */
window.Mods = (function(){
  const G = ()=>window.Gallery || {};
  const ok = (root, t)=>root.dispatchEvent(new CustomEvent('ok', {detail:t}));
  const $ = (r, s)=>r.querySelector(s), $$ = (r, s)=>[...r.querySelectorAll(s)];
  // 时间点只在当前页累计。点选展项后，老师可以停在任意一项讲解。
  function tour(root, cues){
    let elapsed=0, next=0;
    const detail=$(root,'.detail'), initial=detail?.innerHTML;
    root._guide={
      start(){
        elapsed=next=0;
        if(!Demo.enabled) return;
        $$(root,'.reveal.open').forEach(el=>el.classList.remove('open'));
        $$(root,'.btn.on,.btn.done').forEach(el=>el.classList.remove('on','done'));
        if(detail) detail.innerHTML=initial;
        G().view(root.closest('.slide').dataset.view);
      },
      tick(dt){
        elapsed+=dt;
        while(next<cues.length && elapsed>=cues[next][0]){
          cues[next++][1].click();
        }
        if(next===cues.length) Demo.finish();
      }
    };
  }
  const timed=(items,start,interval)=>items.map((el,i)=>[start+i*interval,el]);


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
      tour(root,[[4200,$(root,'.reveal')],...timed($$(root,'.jar-steps .btn'),8100,4700)]);
      $$(root, '.plants-btns .btn').forEach(b=>b.onclick = ()=>{ $$(root,'.plants-btns .btn').forEach(x=>x.classList.toggle('on', x===b)); G().close(b.dataset.k); });
      const det = $(root, '.jar-detail'); const seen = new Set();
      $$(root, '.jar-steps .btn').forEach((b,i)=>b.onclick = ()=>{ G().view('jars'); G().jar(i); $$(root,'.jar-steps .btn').forEach((x,k)=>{ x.classList.toggle('on', k===i); }); b.classList.add('done');
        det.innerHTML = `<b>${JAR[i][0]}</b>　${JAR[i][1]}`; seen.add(i); if(seen.size===5 && !root._done){ root._done = 1; ok(root, '从一株蓝草到一缸靛蓝，你看懂了“青出于蓝”！'); } });
      G().onPick = k=>{ const m = /^jar(\d)$/.exec(k); if(m){ $$(root,'.jar-steps .btn')[+m[1]].click(); return true; } };
      root._enter = ()=>{ G().onPick = k=>{ const m = /^jar(\d)$/.exec(k); if(m){ $$(root,'.jar-steps .btn')[+m[1]].click(); return true; } }; };
    },
    tech(root){
      tour(root,[...timed($$(root,'.tech-btns .btn'),2300,6200),[27200,$(root,'.reveal')]]);
      const det = $(root, '.tech-detail'); const seen = new Set();
      const show = k=>{ if(!TECH[k]) return false; G().close(k); $$(root,'.tech-btns .btn').forEach(x=>x.classList.toggle('on', x.dataset.k===k)); det.innerHTML = `<b>${TECH[k][0]}</b>　${TECH[k][1]}`; seen.add(k);
        if(seen.size===4 && !root._done){ root._done = 1; ok(root, '四种技艺，一个共同的秘密——防染！'); } return true; };
      $$(root, '.tech-btns .btn').forEach(b=>b.onclick = ()=>show(b.dataset.k));
      const pick = ()=>{ G().onPick = show; }; pick(); root._enter = pick;
    },
    works(root){
      const works=$$(root,'.works-btns .btn'), cards=$$(root,'.reveal');
      tour(root,works.flatMap((btn,i)=>[[2300+i*6500,btn],[4500+i*6500,cards[i]]]));
      $$(root, '.works-btns .btn').forEach(b=>b.onclick = ()=>{ $$(root,'.works-btns .btn').forEach(x=>x.classList.toggle('on', x===b)); G().close(b.dataset.k); });
      root.addEventListener('click', ()=>{ if(!root._done && $$(root,'.reveal.open').length===3){ root._done = 1; ok(root, '色彩、造型、内容——蓝白之美，你都读懂了。'); } });
    },
    craft(root){
      const video=root.closest('.slide').querySelector('video');
      const det=$(root,'.craft-detail'), buttons=$$(root,'.craft-steps .btn');
      const blank=$(root,'.blank');
      // 以片中动作的真实切点为准。没有刻版镜头，保留独立的刻版讲解。
      const timeline=[
        [0,-1,'走进染坊','留意师傅怎样用花版和防染浆，在蓝布上留下白花。'],
        [24.60,-1,'润布','先整理布面，为铺平花版做准备。'],
        [35.24,1],
        [57.24,1,'晾浆','让防染浆干透，浸染时才能护住花纹。'],
        [68.56,1,'上架','将上好浆的布展开、上架，为浸染做准备。'],
        [83.16,1,'浸湿','先用清水把布浸湿。'],
        [94.40,2],
        [98.36,2,'出缸氧化','刚出缸的布偏黄绿，接触空气后，蓝色慢慢显现。'],
        [111.28,2,'反复浸染','反复入缸、出缸、氧化，蓝色就会一层层加深。'],
        [130.24,2,'摊晒氧化','摊开花布，让它充分接触空气。'],
        [163.28,3,'准备除灰','先抖松布上的灰浆，再动手刮。'],
        [173.88,3],[184.88,4],[191.32,5],
        [207.44,-1,'欣赏成品','看一看，哪些地方染成了蓝色，哪些地方留下了白色？']
      ];
      let cue=-1, pending=false, suspended=false;
      const show=(i,title,body)=>{
        buttons.forEach((b,k)=>{b.classList.toggle('on',k===i); if(k===i)b.classList.add('done');});
        det.innerHTML='<b>'+(title||CRAFT[i][0])+'</b>　'+(body||CRAFT[i][1]);
      };
      function sync(){
        if(!Demo.enabled || !root.closest('.slide.on')) return;
        const n=timeline.reduce((k,line,i)=>video.currentTime>=line[0]?i:k,0);
        if(cue===n) return;
        cue=n; show(...timeline[n].slice(1)); blank.classList.toggle('show',video.currentTime>=207.44);
      }
      function play(){
        pending=false; video.muted=!window.soundOn;
        video.play().catch(()=>{ if(video.paused) video.closest('.vid').classList.remove('playing'); });
      }
      buttons.forEach((btn,i)=>btn.onclick=()=>{
        pending=false; video.pause(); cue=-1; show(i);
      });
      video.addEventListener('timeupdate',()=>{ if(!video.paused) sync(); });
      video.addEventListener('seeked',sync);
      video.addEventListener('play',()=>{ pending=suspended=false; sync(); });
      root._guide={
        media:true,
        start(){ cue=-1; pending=Demo.enabled; if(video.ended) video.currentTime=0; sync(); },
        tick(){
          if(suspended){ suspended=false; play(); }
          else if(pending && video.src) play();
        },
        suspend(){
          if(!video.paused && !video.ended){ suspended=true; video.pause(); }
        },
        mode(on){ suspended=false; pending=on; if(on){cue=-1;sync();} else video.pause(); },
        leave(){ pending=suspended=false; video.pause(); }
      };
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
      tour(root,timed($$(root,'.reveal'),3000,5300));
      const pick = ()=>{ G().onPick = k=>{ if(/^clay/.test(k)){ G().close(k); return true; } }; }; pick(); root._enter = pick;
      root.addEventListener('click', ()=>{ if(!root._done && $$(root,'.reveal.open').length===3){ root._done = 1; ok(root, '造型夸张、纹样繁复、色彩浓烈——接下来，给它做减法！'); } });
    },
    trans(root){
      const sl = $(root,'.slider'), ticks=$$(root,'.ticks span'), det=$(root,'.trans-detail');
      let elapsed=0, current=-1;
      const set=v=>{
        sl.value=v; G().trans(v);
        const i=Math.round(v);
        if(i!==current){
          current=i;
          ticks.forEach((t,k)=>t.classList.toggle('on',k===i));
          det.innerHTML='<b>'+TR[i][0]+'</b>　'+TR[i][1];
        }
        if(v>=4 && !root._done){ root._done=1; ok(root,'抓轮廓 → 去细节 → 变平面 → 蓝白，转译完成！'); }
      };
      function seek(v){
        set(v);
        // 从老师选定的位置继续，不跳回之前的画面。
        elapsed=Math.floor(v)*2600+(v%1?1500+1100*(v%1):0);
      }
      sl.oninput=()=>seek(+sl.value);
      ticks.forEach((t,k)=>{ t.style.cursor='pointer'; t.onclick=()=>seek(k); });
      $(root,'.trans-play').onclick=()=>Demo.replay();
      root._guide={
        start(){ if(Demo.enabled) seek(0); else seek(+sl.value); },
        tick(dt){
          elapsed+=dt;
          const v=Math.min(4,Math.floor(elapsed/2600)+Math.max(0,(elapsed%2600-1500)/1100));
          if(Math.abs(+sl.value-v)>.001 || v===4) set(v);
          if(v===4) Demo.finish();
        }
      };
    },
    zodiac(root){
      tour(root,[[8000,$(root,'.reveal')]]);
      const zoom = ()=>{ const z = document.getElementById('zoom'); z.querySelector('img').src = AP('zodiac.jpg'); z.style.display = 'flex'; };
      $(root, '.zod-zoom').onclick = zoom;
      const pick = ()=>{ G().onPick = k=>{ if(k==='zodiac'){ zoom(); return true; } }; }; pick(); root._enter = pick;
    },
    dye(root){
      const g=G(), S=g.sim;
      if(!S) return;
      const rows=$$(root,'.dyeflow .row'), meters=$$(root,'.meter i');
      const pats=$$(root,'.pat-btns button'), quickA=$(root,'.quick-a'), quickB=$(root,'.quick-b');
      const dip=$(root,'.dip-btn'), hang=$(root,'.hang-btn'), note=$(root,'.dye-note');
      const track=$(root,'.dip-track'), bars=$$(track,'i'), pct=$(root,'.dip-pct'), status=$(root,'.dip-status');
      let step, elapsed, moving, painting, autoHeld, settle, from;
      const progress = (fraction=0, label='连续浸染 3 次')=>{
        const value = Math.floor(fraction*100);
        if(status.textContent!==label) status.textContent=label;
        if(pct.textContent!==value+'%'){
          pct.textContent=value+'%'; track.setAttribute('aria-valuenow',value);
        }
        bars.forEach((b,i)=>b.style.setProperty('--fill',Math.max(0,Math.min(1,fraction*3-i))));
      };
      const display=()=>{
        const run=Demo.enabled && !Demo.paused;
        quickA.disabled=step!==1; quickB.disabled=step!==3;
        dip.disabled=step!==2 || moving; hang.disabled=step!==4 || moving;
        dip.textContent=step>2 ? '浸染完成' : step===2 && moving ? (Demo.paused?'已暂停':'浸染中') : '连续浸染';
        hang.textContent=step===5 ? '晾晒完成' : step===4 && moving ? '悬挂中' : '挂上晾布架';
        pats.forEach(b=>{ b.disabled=step>1 && step<5; b.setAttribute('aria-pressed',String(b.classList.contains('on'))); });
        const cues=run
          ? ['','即将自动刮浆，可先换花版','连续浸染三次，观察颜色变化','正在除灰，留意白色花纹','将花布挂到晾布架上']
          : ['','在布面上按住拖动，刮上防染浆','点“连续浸染”，一次完成三轮','在布面上按住拖动，刮去灰浆','点“挂上晾布架”查看成品'];
        note.textContent=step===5 ? '蓝印花布完成了，可换花版再试' :
          painting ? '松开后可继续拖动或一键完成' :
          Demo.paused ? '演示已暂停，点右下角“继续”' :
          moving && step===2 ? '出缸后，布面接触空气逐渐变蓝' :
          moving ? '正在悬挂花布' : cues[step];
      };
      function stage(n){
        step=n; moving=false; elapsed=0; from=0;
        S.board(n<=1); S.phase(n>=3 ? 3 : 0);
        rows.forEach((r,i)=>{
          r.classList.toggle('on',i===n); r.classList.toggle('done',i<n);
          if(i===n) r.setAttribute('aria-current','step'); else r.removeAttribute('aria-current');
        });
        g.tool=n===1?'A':n===3?'B':null;
        settle=n===1?2600:n===3?650:n===2?520:850;
        Demo.refresh();
      }
      function reset(){
        painting=autoHeld=false; g.reset(); S.reset(); g.view('bench');
        meters.forEach(m=>m.style.width='0%'); progress(); stage(1);
        g.onPaintStart=()=>{
          painting=true; autoHeld=autoHeld || (Demo.enabled && !Demo.paused);
          if(autoHeld) Demo.pause();
          display();
        };
        g.onPaint=which=>{
          if(!painting) return;
          painting=false;
          const coverage=S.coverage(which);
          from=Math.min(1,coverage/.85); elapsed=0; settle=0;
          meters[which==='A'?0:1].style.width=(from*100)+'%';
          if(from>=1) fill(which); else display();
        };
      }
      function fill(which){
        S.fill(which);
        meters[which==='A'?0:1].style.width='100%';
        stage(which==='A'?2:4);
        if(autoHeld){ autoHeld=false; Demo.pause(false); }
      }
      function startMove(){
        if(moving || (step!==2 && step!==4)) return;
        moving=true; elapsed=0; g.tool=null;
        if(step===2){ g.view('vat'); S.dipFrame(0); progress(0,'第 1 / 3 次 · 移向染缸'); }
        else { g.view('rack'); S.hangFrame(0); }
        Demo.pause(false); Demo.refresh();
      }
      function update(dt,automatic){
        if(painting || step===5) return;
        elapsed+=dt;
        if(!moving){
          if(!automatic || elapsed<settle) return;
          if(step===1 || step===3){
            const which=step===1?'A':'B';
            const t=Math.min(1,(elapsed-settle)/1400);
            if(t===1){ fill(which); return; }
            if(step===1 && note.textContent!=='正在刮浆，镂空处留下防染浆') note.textContent='正在刮浆，镂空处留下防染浆';
            S.sweep(which,t);
            meters[step===1?0:1].style.width=((from+(1-from)*t)*100)+'%';
            return;
          }
          startMove();
        }
        if(step===2){
          const frame=S.dipFrame(Math.min(elapsed,S.dipDuration));
          progress(frame.progress,'第 '+frame.round+' / 3 次 · '+frame.action);
          if(elapsed>=S.dipDuration){
            progress(1,'3 / 3 次完成 · 靛蓝'); g.view('bench'); stage(3);
          }
        }else if(step===4){
          const t=Math.min(elapsed/1350,1); S.hangFrame(t);
          if(t===1){ stage(5); Demo.finish(); ok(root,'蓝印花布完成了！'); }
        }
      }
      pats.forEach(b=>b.onclick=()=>{
        if(step>1 && step<5) return;
        pats.forEach(x=>x.classList.toggle('on',x===b));
        S.pattern(b.dataset.p);
        if(step===5) Demo.reset();
        reset(); settle=1400;
      });
      quickA.onclick=()=>{ if(step===1) fill('A'); };
      quickB.onclick=()=>{ if(step===3) fill('B'); };
      dip.onclick=hang.onclick=startMove;
      $(root,'.again-btn').onclick=()=>{ Demo.reset(); reset(); };
      const photo=()=>{ const z=document.getElementById('zoom'); z.querySelector('img').src=AP('practice.jpg'); z.style.display='flex'; };
      $(root,'.practice-photo').onclick=photo;
      root._enter=()=>{ g.onPick=k=>{ if(k==='practice'){ photo(); return true; } }; };
      root._enter();
      root._guide={
        start:reset, tick:update, sync:display, get running(){ return moving; },
        leave(){ g.reset(); if(step<5) S.reset(); }
      };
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
      tour(root,timed($$(root,'[data-f]'),900,4800));
      const fig = $(root, '.fig'); $$(root, '[data-f]').forEach(b=>b.onclick = ()=>{ $$(root,'[data-f]').forEach(x=>x.classList.toggle('on', x===b)); fig.classList.remove('blue','neg'); if(b.dataset.f) fig.classList.add(b.dataset.f); });
    }
  };
})();
