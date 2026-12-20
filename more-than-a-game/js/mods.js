/* =========================================================
   Unit 8 More Than a Game · 互动模块
   ========================================================= */
(function(){
  const S = ()=>window.Stadium || {};
  const $$ = (r, q)=>[...r.querySelectorAll(q)];
  const ok = (root, msg)=>isOn(root)&&root.dispatchEvent(new CustomEvent('ok', {detail:msg}));
  const shuffle = a=>{ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.random()*(i+1)|0; [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const isOn = root=>root.closest('.slide').classList.contains('on');

  // 英语朗读（系统自带语音，离线可用）
  window.say = (text, rate=.88)=>{ if(!window.soundOn||MeetSpeech.say(text)||!window.speechSynthesis)return; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate;
      const v = speechSynthesis.getVoices().find(v=>/en-US/i.test(v.lang) && /Aria|Jenny|Zira|Google|Samantha/i.test(v.name)) || speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang)); if(v) u.voice = v; speechSynthesis.speak(u); }catch(e){} };

  // 3D 比赛瞬间（带领奖台 / 大屏联动）
  function moment(k){ const st = S(); if(!st.race) return; const key = {handoff:'final', side:'side'}[k] || k;
    st.podium(key==='champion'); st.race.moment(key);
    if(key==='review') st.screen('review'); else if(key==='champion'){ st.screen('winner'); st.burst(null, 160); st.cheer(); } }
  window.moment = moment;

  // 选词填空：先点词卡再点空格；直接点空格则揭晓
  function slots(root, chipSel, done){
    let sel = null; const chips = $$(root, chipSel), sl = $$(root, '.slot');
    chips.forEach(c=>c.onclick = ()=>{ if(c.classList.contains('used')) return; chips.forEach(x=>x.classList.remove('sel')); sel = sel===c ? null : c; if(sel) c.classList.add('sel'); });
    const fill = s=>{ const j=Array.from(root.querySelectorAll('.slot')).indexOf(s);
      if(isOn(root)&&root.dataset.root==='fill6')moment(['cross','start','pass','final','review','champion'][j]);
      s.textContent = s.dataset.a; s.classList.add('ok'); const c = chips.find(x=>x.textContent.trim()===s.dataset.a && !x.classList.contains('used')); if(c) c.classList.add('used'); if(sl.every(x=>x.classList.contains('ok'))) done && done(); };
    sl.forEach(s=>s.onclick = ()=>{ if(s.classList.contains('ok')) return;
      if(!sel){ fill(s); return; }
      if(sel.textContent.trim()===s.dataset.a){ sel.classList.remove('sel'); sel = null; fill(s); window.say && say(s.dataset.a); }
      else { s.classList.remove('bad'); void s.offsetWidth; s.classList.add('bad'); } });
    return { all(){ sl.forEach(s=>{ if(!s.classList.contains('ok')) fill(s); }); }, clear(){ sl.forEach(s=>{ s.textContent = ''; s.classList.remove('ok','bad'); }); chips.forEach(c=>c.classList.remove('used','sel')); sel = null; } };
  }

  // 音频播放条
  function player(root){
    const a = root.querySelector('audio'), b = root.querySelector('.ap'), bar = root.querySelector('.bar'), fillEl = bar.querySelector('i'), tm = root.querySelector('.tm');
    const fmt = s=>Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
    b.onclick = ()=>{ if(a.paused){ document.querySelectorAll('video,audio').forEach(x=>x!==a && x.pause()); a.muted = false; a.volume = 1; MeetSpeech.stop(); a.play().catch(()=>showHint("音频正在准备，请再点一次播放。")); } else a.pause(); };
    a.addEventListener('play', ()=>b.textContent = '❚❚ 暂停');
    a.addEventListener('pause', ()=>b.textContent = '▶ 播放录音');
    a.addEventListener('timeupdate', ()=>{ fillEl.style.width = (a.currentTime/(a.duration||1)*100) + '%'; tm.textContent = fmt(a.currentTime); });
    bar.onclick = e=>{ const r = bar.getBoundingClientRect(); if(a.duration) a.currentTime = (e.clientX - r.left)/r.width*a.duration; };
    return a;
  }

  const M = window.Mods = {};

  /* Sports Words uses one shared engine in both forms. */
  M.pk = root=>{
    const api=window.MeetMatch=WordRelay.boot(document.body,{
      embedded:true, sound:on=>window.courseSound(on),
      next:()=>window.goSlide(3),prev:()=>window.goSlide(1),home:()=>window.goSlide(0),
      menu:()=>document.getElementById('menu').classList.add('open')
    });
    root._enter=api.enter;root._leave=api.leave;api.enter();
  };

  /* ---------- Activity 1：词卡 → 3D 瞬间 ---------- */
  M.words = root=>{
    const SAY = {start:'start at the starting line', pass:'pass the baton', handoff:'make a handoff', cross:'cross the finish line', review:'be reviewed by the judges', champion:'become the champion',
      lead:'take the lead', keep:'keep the lead', drop:'drop the baton', pick:'pick it up', ground:'make up ground', side:'side by side'};
    const seen = new Set();
    $$(root, '.wc,.chip').forEach(b=>b.onclick = ()=>{ $$(root, '.wc,.chip').forEach(x=>x.classList.remove('on','sel')); b.classList.add(b.classList.contains('wc') ? 'on' : 'sel');
      const k = b.dataset.k; moment(k); say(SAY[k]); seen.add(k); if(seen.size>=6 && [...seen].every(x=>SAY[x]) && !root._done && $$(root,'.wc').every(w=>seen.has(w.dataset.k))){ root._done = true; setTimeout(()=>ok(root, '6 个接力赛关键词都认识啦！'), 1600); } });
    root._enter=()=>{const c=root.querySelector('.wc.on,.chip.sel');moment(c?.dataset.k||'start')};root._enter(); };

  /* ---------- Activity 1：句子填空 ---------- */
  M.fill6 = root=>{ const s = slots(root, '.bank .chip', ()=>ok(root, 'Great! 6 sentences all correct.')); root.querySelector('.all').onclick = ()=>s.all(); root.querySelector('.clr').onclick = ()=>s.clear(); };

  /* ---------- Activity 2：看视频答题 ---------- */
  M.qa = root=>{ $$(root, '.q1 .opt').forEach(b=>b.onclick = ()=>{ if(b.dataset.ok==='1'){ b.classList.add('ok'); ok(root, 'Yes! It’s a LIVE sports report.'); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } }); };

  /* ---------- Activity 2：选手表 ---------- */
  M.runners = root=>{
    const map = root.closest('.slide').querySelector('.relay-map'); const s = slots(root, '.names .chip', ()=>{ map.classList.add('show'); ok(root, 'Class 1: Wang Yaming → Peter → Han Lin → Teng Fei'); });
    root.querySelector('.all').onclick = ()=>s.all();
    let leg = -1; const LEGS = ['Leg 1 · Wang Yaming 在起跑线','Leg 2 · Peter 在第一接力区','Leg 3 · Han Lin（Class 1）与 Li Lei（Class 5）','Leg 4 · Teng Fei 与 Xie Tao 最后一棒'];
    const f = root.querySelector('.find');
    const sl = root.closest('.slide'), back = root.querySelector('.back'); back.onclick = ()=>{ sl.classList.remove('peek'); back.style.display = 'none'; S().view('aerial'); S().labels(false); leg = -1; f.textContent = '🔍 在 3D 场上找到他们'; };
    f.onclick = ()=>{ const st = S(); sl.classList.add('peek'); back.style.display = ''; document.querySelectorAll('video').forEach(v=>v.pause()); st.race.reset(); st.labels(true); leg = (leg+1)%4; st.lookLeg(leg); showHint(LEGS[leg] + '　（再点一次看下一棒）'); f.textContent = `🔍 下一棒（${(leg+1)%4+1}/4）`; };
    root._enter = ()=>{ leg = -1; f.textContent = '🔍 在 3D 场上找到他们'; sl.classList.remove('peek'); back.style.display = 'none'; };
  };

  /* ---------- 2b：判断正误 ---------- */
  M.tf = root=>{ player(root); let n = 0;
    $$(root, '.tfl li').forEach(li=>{ const [bt, bf] = li.querySelectorAll('button');
      [bt, bf].forEach(b=>b.onclick = ()=>{ if(li.dataset.done) return; const pick = b===bt ? 'T' : 'F';
        if(pick===li.dataset.a){ b.classList.add('ok'); li.dataset.done = 1; n++; if(li.dataset.fix){ li.querySelector('em').innerHTML = '✎ ' + li.dataset.fix; li.classList.add('fixed'); } moment(li.dataset.k); if(n===6) setTimeout(()=>ok(root, '2b 全部判断正确！'), 1200); }
        else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } }); }); };

  /* ---------- 听力填空 ---------- */
  M.listen = root=>{ player(root); const bl = $$(root, '.blank');
    root.querySelector('.all').onclick = ()=>bl.forEach(b=>b.classList.add('show'));
    root.addEventListener('click', ()=>setTimeout(()=>{ if(!root._done && bl.every(b=>b.classList.contains('show'))){ root._done = true; ok(root, 'takes · passes · drops · picks · making up ground · cross · reviewing'); } }, 50)); };

  /* ---------- Read and find + 3D 直播重现 ---------- */
  M.live = root=>{
    const dlg = root.querySelector('.live-dlg'), ps = $$(root, '.dlg p'), secs = $$(root, '.sec');
    window.addEventListener('caption', e=>{ if(!isOn(root)) return; const i = e.detail.idx; let best = null; ps.forEach(p=>{ if(+p.dataset.l <= i) best = p; }); ps.forEach(p=>p.classList.toggle('now', p===best)); if(best) best.scrollIntoView({block:'nearest', behavior:'smooth'}); });
    root.querySelector('.go').onclick = ()=>{ ps.forEach(p=>p.classList.remove('now')); S().race.play({review:true, captions:true, onEnd:()=>ok(root, 'Live report = Greet & start → Keep it going → End')}); };
    const hl = k=>{ secs.forEach(s=>s.classList.toggle('hl', s.dataset.s===k)); dlg.classList.toggle('verbs', k==='2'); dlg.classList.toggle('tone', k==='2' || k==='3' || k==='1'); };
    root.querySelector('.s1').onclick = ()=>hl('1'); root.querySelector('.s2').onclick = ()=>hl('2'); root.querySelector('.s3').onclick = ()=>hl('3');
    root._enter = ()=>{ ps.forEach(p=>p.classList.remove('now')); };
  };

  /* ---------- Activity 3：复述 ---------- */
  M.retell = root=>{
    root._enter=()=>moment(root.querySelector('.tl button.on')?.dataset.k||'lead');root._enter();const PAST = {lead:'Wang Yaming took the lead.', pass:'He passed the baton to Peter.', keep:'Peter kept the lead.', drop:'Peter dropped the baton!', pick:'Han Lin picked it up.', ground:'Han Lin made up ground on Li Lei.', final:'Han Lin passed the baton to Teng Fei.', cross:'Teng Fei and Xie Tao crossed the line together.'};
    const tl = $$(root, '.tl button');
    tl.forEach(b=>b.onclick = ()=>{ tl.forEach(x=>x.classList.remove('on')); b.classList.add('on'); moment(b.dataset.k); say(PAST[b.dataset.k]); });
    $$(root, '.tiers button').forEach(b=>b.onclick = ()=>{ $$(root, '.tiers button').forEach(x=>x.classList.toggle('on', x===b)); $$(root, '.tier').forEach((t,i)=>t.classList.toggle('on', i===+b.dataset.t)); root.classList.toggle('retell-adv', b.dataset.t!=='0'); });
    const bl = $$(root, '.t0 .blank'); root.addEventListener('click', ()=>setTimeout(()=>{ if(!root._done && bl.every(b=>b.classList.contains('show'))){ root._done = true; ok(root, 'Great retelling! 注意过去时：took / passed / kept / dropped …'); } }, 50));
  };

  /* ---------- Activity 4：混合采访区 ---------- */
  M.interview = root=>{
    const tabs = $$(root, '.who-tabs button'), rs = $$(root, '.iv .r');
    const reply=root.querySelector('.follow-reply');
    $$(root,'.follow-sample').forEach(b=>b.onclick=()=>{
      const text=+b.dataset.example?'I focused on the next runner and kept going.':'We all make mistakes, Peter. We won because we trusted each other.';
      reply.textContent=text;say(text);
    });
    const pick = i=>{ tabs.forEach((t,k)=>t.classList.toggle('on', k===i)); rs.forEach((r,k)=>r.classList.toggle('on', k===i)); S().interview(i); S().talk(i); };
    tabs.forEach((t,i)=>t.onclick = ()=>pick(i));
    $$(root, '.rub input').forEach(c=>c.onchange = ()=>{ if($$(root, '.rub input').every(x=>x.checked)) ok(root, '采访很专业！填空准确 · 回合完整 · 有追问'); });
    root._enter = ()=>{ S().mixed(true); S().screen('text', {k:'MIXED ZONE · INTERVIEW', lines:['CLASS 1', 'CHAMPIONS'], size:130}); pick(0); };
    root._enter();
  };

  /* ---------- Activity 5：现场解说 ---------- */
  M.report = root=>{
    const air = root.closest('.slide').querySelector('.onair'), clk = air.querySelector('.rt-clock');
    let t0 = 0, raf = 0;
    const run = ()=>{ const st = S(); if(!st.race.playing){ air.classList.remove('rec'); cancelAnimationFrame(raf); return; } const s = st.race.elapsed; clk.textContent = String(Math.floor(s/60)).padStart(2,'0') + ':' + String(Math.floor(s%60)).padStart(2,'0'); raf = requestAnimationFrame(run); };
    $$(root, '.scenes button').forEach(b=>b.onclick = ()=>{ const st = S(), m = st.MOMENT, TF = st.TF; let o;
      if(b.dataset.sc==='full') o = {review:true};
      if(b.dataset.sc==='start') o = {from:-8, to:7};
      if(b.dataset.sc==='hand') o = {from:m.pass.t - 5, to:m.pass.t + 4, camStyle:'close'};
      if(b.dataset.sc==='drop') o = {from:m.drop.t - 4, to:m.drop.t + 9};
      if(b.dataset.sc==='finish') o = {from:TF - 7, to:TF + 3.2, focus:'c15'};
      document.querySelectorAll('video').forEach(v=>v.pause());
      st.podium(false); st.race.play(Object.assign({captions:false}, o, {onEnd:()=>{ air.classList.remove('rec'); }})); run.origin=st.race.t;t0 = performance.now(); air.classList.add('rec'); cancelAnimationFrame(raf); run(); });
    $$(root, '.stars i').forEach(i=>{ let n = 0; const draw = ()=>i.innerHTML = '<b>' + '★'.repeat(n) + '</b>' + '★'.repeat(3-n); draw(); i.onclick = ()=>{ n = (n+1)%4; draw(); }; });
    const vid = root.closest('.slide').querySelector('.vid'), v = vid.querySelector('video'), mb = vid.querySelector('.mute-dub');
    mb.onclick = e=>{ e.stopPropagation(); v.dataset.dub = v.dataset.dub==='1' ? '' : '1'; v.muted = v.dataset.dub==='1'; mb.classList.toggle('on', v.muted); mb.textContent = v.muted ? '🔊 恢复原声' : '🔇 静音配音'; };
    root._enter = ()=>{ air.classList.remove('rec'); clk.textContent = '00:00'; S().screen('race', {}); };
    root._enter();
  };

  /* ---------- Activity 6：思考 ---------- */
  M.think = root=>{
    const ch = $$(root, '.chain button'), le = $$(root, '.learn button');
    ch.forEach(b=>b.onclick = ()=>{ b.classList.add('on'); moment(b.dataset.k); });
    le.forEach(b=>b.onclick = ()=>{ b.classList.add('on'); if(le.every(x=>x.classList.contains('on'))) ok(root, 'Never give up · Trust your team · Learn from mistakes'); });
    root._enter = ()=>{ moment('drop'); };
    root._enter();
  };

  /* ---------- TEAM ---------- */
  M.team = root=>{
    root.querySelector('.cheer').onclick = ()=>{ const st = S(); st.burst(null, 300); st.cheer(); ok(root, 'That’s the spirit that wins!'); say('Together we are stronger. Every mistake can be fixed. Always try your best. More than a game!'); };
    root._enter = ()=>{ const st = S(); st.race.moment('champion'); st.podium(true); st.view('podium'); st.screen('text', {k:'THAT’S THE SPIRIT THAT WINS!', lines:['T · E · A · M'], size:170}); };
    root._enter();
  };
})();
