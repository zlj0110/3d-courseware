/* =========================================================
   互动模块
   ========================================================= */
(function(){
  const NS = 'http://www.w3.org/2000/svg';
  function S(tag, a={}, p){ const e = document.createElementNS(NS, tag); for(const k in a) e.setAttribute(k, a[k]); if(p) p.appendChild(e); return e; }
  function svgPt(svg, e){ const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  function tween(ms, fn){ return new Promise(res=>{ const t0 = performance.now(); (function f(n){ const t = Math.min(1,(n-t0)/ms); fn(ease(t)); t<1 ? requestAnimationFrame(f) : res(); })(t0); }); }
  const COL = { blue:'#2f6fed', orange:'#ff7a1a', green:'#2bb673', pink:'#ef6f93', ink:'#23324d', yellow:'#ffc533' };
  const ptsStr = (poly, f) => poly.map(p=>{ const q = f(p[0],p[1]); return q[0]+','+q[1]; }).join(' ');
  const L = [[0,0],[7,0],[7,3],[4,3],[4,6],[0,6]];
  function inPoly(x,y,poly){ let c = false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [xi,yi]=poly[i],[xj,yj]=poly[j]; if(((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi)) c = !c; } return c; }

  const METHODS = {
    h:{ name:'分割法 · 横着分', pieces:[[[0,3],[4,3],[4,6],[0,6]], [[0,0],[7,0],[7,3],[0,3]]], cut:[[0,3],[4,3]], names:['上面的长方形','下面的长方形'],
        frame:'我用<b class="k">分割法</b>，把图形分成了（<b class="k">长方形</b>）和（<b class="k">长方形</b>），组合图形的面积 =（<b class="k">上面长方形</b>）的面积 +（<b class="k">下面长方形</b>）的面积。',
        rows:['① 面积：4 × (6 − 3) = <span class="blank">12</span>（m²）','② 面积：7 × 3 = <span class="blank">21</span>（m²）','总面积：12 + 21 = <span class="blank">33</span>（m²）'] },
    v:{ name:'分割法 · 竖着分', pieces:[[[0,0],[4,0],[4,6],[0,6]], [[4,0],[7,0],[7,3],[4,3]]], cut:[[4,0],[4,3]], names:['左边的长方形','右边的正方形'],
        frame:'我用<b class="k">分割法</b>，把图形分成了（<b class="k">长方形</b>）和（<b class="k">正方形</b>），组合图形的面积 =（<b class="k">长方形</b>）的面积 +（<b class="k">正方形</b>）的面积。',
        rows:['① 面积：4 × 6 = <span class="blank">24</span>（m²）','② 面积：(7 − 4) × 3 = <span class="blank">9</span>（m²）','总面积：24 + 9 = <span class="blank">33</span>（m²）'] },
    t:{ name:'分割法 · 斜着分', pieces:[[[0,0],[4,3],[4,6],[0,6]], [[0,0],[7,0],[7,3],[4,3]]], cut:[[0,0],[4,3]], names:['梯形①','梯形②'],
        frame:'我用<b class="k">分割法</b>，把图形分成了（<b class="k">梯形</b>）和（<b class="k">梯形</b>），组合图形的面积 =（<b class="k">梯形①</b>）的面积 +（<b class="k">梯形②</b>）的面积。',
        rows:['① 面积：(6 + 3) × 4 ÷ 2 = <span class="blank">18</span>（m²）','② 面积：(7 + 3) × 3 ÷ 2 = <span class="blank">15</span>（m²）','总面积：18 + 15 = <span class="blank">33</span>（m²）'] },
    a:{ name:'添补法', add:[[4,3],[7,3],[7,6],[4,6]],
        frame:'我用<b class="k">添补法</b>，把图形填补成一个（<b class="k">长方形</b>），组合图形的面积 =（<b class="k">大长方形</b>）的面积 −（<b class="k">正方形</b>）的面积。',
        rows:['长方形面积：6 × 7 = <span class="blank">42</span>（m²）','正方形面积：3 × 3 = <span class="blank">9</span>（m²）','总面积：42 − 9 = <span class="blank">33</span>（m²）'] }
  };
  const PC = [COL.blue, COL.orange];

  // 平面图绘制
  function drawPlan(svg, key, o={}){
    svg.innerHTML = '';
    const k = o.k||46, ox = o.ox||46, oy = o.oy||330;
    const f = (x,y)=>[ox + x*k, oy - y*k];
    const defs = S('defs',{}, svg); const pat = S('pattern',{id:'hatch'+(o.id||''), width:10, height:10, patternUnits:'userSpaceOnUse', patternTransform:'rotate(45)'}, defs); S('rect',{width:10,height:10,fill:'#ef6f9322'},pat); S('line',{x1:0,y1:0,x2:0,y2:10,stroke:COL.pink,'stroke-width':3},pat);
    // 网格
    for(let x=0;x<=7;x++) S('line',{x1:f(x,0)[0],y1:f(x,0)[1],x2:f(x,6)[0],y2:f(x,6)[1],stroke:'#2f6fed18'}, svg);
    for(let y=0;y<=6;y++) S('line',{x1:f(0,y)[0],y1:f(0,y)[1],x2:f(7,y)[0],y2:f(7,y)[1],stroke:'#2f6fed18'}, svg);
    const M = METHODS[key];
    if(M && M.add){ S('polygon',{points:ptsStr(L,f), fill:'#2f6fed30'}, svg); const g = S('polygon',{points:ptsStr(M.add,f), fill:`url(#hatch${o.id||''})`, stroke:COL.pink,'stroke-width':3,'stroke-dasharray':'8 6'}, svg);
      g.animate([{transform:'translateY(-60px)',opacity:0},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.3,1.4,.5,1)'}); }
    else if(M){ M.pieces.forEach((p,i)=>S('polygon',{points:ptsStr(p,f), fill:PC[i]+'33'}, svg)); }
    S('polygon',{points:ptsStr(L,f), fill:'none', stroke:COL.ink, 'stroke-width':4, 'stroke-linejoin':'round'}, svg);
    if(M && M.cut){ const [a,b] = M.cut.map(p=>f(...p)); const l = S('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#e23b3b','stroke-width':4,'stroke-dasharray':'10 7'}, svg);
      const len = Math.hypot(b[0]-a[0],b[1]-a[1]); l.animate([{strokeDashoffset:len, strokeDasharray:`${len}`},{strokeDashoffset:0, strokeDasharray:`${len}`}],{duration:700}); }
    if(M && M.pieces) M.pieces.forEach((p,i)=>{ const cx = p.reduce((s,q)=>s+q[0],0)/p.length, cy = p.reduce((s,q)=>s+q[1],0)/p.length; const c = f(cx,cy); const t = S('text',{x:c[0],y:c[1]+10,'text-anchor':'middle','font-size':30,fill:PC[i]}, svg); t.textContent = '①②'[i]; });
    const lab = (s,x,y)=>{ const p = f(x,y); const t = S('text',{x:p[0],y:p[1],'text-anchor':'middle','font-size':22,fill:COL.blue}, svg); t.textContent = s; };
    lab('4m',2,6.25); lab('6m',-.55,3.1); lab('7m',3.5,-.55); lab('3m',7.55,1.6);
  }

  /* 1. 课前热身：拼卡片 */
  function warmup(root){
    const svg = root.querySelector('svg'); const msg = root.querySelector('.wu-msg');
    const CELL = 34, BX = 20, BY = 20, BW = 15, BH = 11;
    const board = S('g',{}, svg), layer = S('g',{}, svg), pal = S('g',{}, svg);
    S('rect',{x:BX,y:BY,width:BW*CELL,height:BH*CELL,rx:12,fill:'#fff',stroke:'#cfd8e8','stroke-width':2}, board);
    for(let i=0;i<=BW;i++) S('line',{x1:BX+i*CELL,y1:BY,x2:BX+i*CELL,y2:BY+BH*CELL,stroke:'#2f6fed1a'}, board);
    for(let j=0;j<=BH;j++) S('line',{x1:BX,y1:BY+j*CELL,x2:BX+BW*CELL,y2:BY+j*CELL,stroke:'#2f6fed1a'}, board);
    // 卡片都用格点多边形表示：边只走横线、竖线或 45° 斜线，所以三角形、梯形也能严丝合缝地拼
    const KINDS = {
      rect:  {n:'长方形',     c:COL.blue,   pts:[[0,0],[4,0],[4,2],[0,2]]},
      sq:    {n:'正方形',     c:COL.orange, pts:[[0,0],[2,0],[2,2],[0,2]]},
      rtri:  {n:'直角三角形', c:COL.pink,   pts:[[0,0],[3,3],[0,3]]},
      tri:   {n:'三角形',     c:COL.yellow, pts:[[0,2],[2,0],[4,2]]},
      rtrap: {n:'直角梯形',   c:COL.green,  pts:[[0,0],[2,0],[4,2],[0,2]]},
      trap:  {n:'梯形',       c:'#8b6cf0',  pts:[[2,0],[4,0],[6,2],[0,2]]}
    };
    const bbox = pts=>({w:Math.max(...pts.map(p=>p[0])), h:Math.max(...pts.map(p=>p[1]))});
    const pathD = (pts,k)=>'M'+pts.map(p=>`${p[0]*k} ${p[1]*k}`).join('L')+'Z';
    function inside(pts, x, y){ let c = false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi] = pts[i], [xj,yj] = pts[j]; if((yi>y)!==(yj>y) && x < (xj-xi)*(y-yi)/(yj-yi)+xi) c = !c; } return c; }
    const QC = [[.5,.17],[.83,.5],[.5,.83],[.17,.5]];
    function cover(c){ const set = new Set(), {w,h} = bbox(c.pts); for(let i=0;i<w;i++) for(let j=0;j<h;j++) QC.forEach((q,k)=>{ if(inside(c.pts, i+q[0], j+q[1])) set.add(`${c.x+i},${c.y+j},${k}`); }); return set; }
    function edges(c){ const set = new Set(); c.pts.forEach((p,i)=>{ const q = c.pts[(i+1)%c.pts.length]; const n = Math.max(Math.abs(q[0]-p[0]), Math.abs(q[1]-p[1])); const sx = Math.sign(q[0]-p[0]), sy = Math.sign(q[1]-p[1]);
      for(let k=0;k<n;k++){ const a = [c.x+p[0]+sx*k, c.y+p[1]+sy*k], b = [a[0]+sx, a[1]+sy]; set.add([a.join(','), b.join(',')].sort().join('|')); } }); return set; }
    const rot = pts=>{ const {h} = bbox(pts); return pts.map(([x,y])=>[h-y, x]); };
    const PX = BX + BW*CELL + 34; let py = BY;
    const placed = [];
    Object.values(KINDS).forEach(kd=>{ const s = 15, {w,h} = bbox(kd.pts); const g = S('g',{transform:`translate(${PX} ${py})`, style:'cursor:grab'}, pal);
      S('path',{d:pathD(kd.pts,s),fill:kd.c,stroke:COL.ink,'stroke-width':2.5,'stroke-linejoin':'round'}, g);
      S('rect',{width:Math.max(w*s,60),height:h*s,fill:'transparent'}, g);
      const t = S('text',{x:w*s+8,y:h*s/2+6,'font-size':15,'font-weight':700}, g); t.textContent = kd.n;
      g.addEventListener('pointerdown', e=>{ e.preventDefault(); const p = svgPt(svg,e); spawn(kd, p.x - w*CELL/2, p.y - h*CELL/2, e); });
      py += h*s + 20; });
    function fits(c){ const {w,h} = bbox(c.pts); if(c.x<0 || c.y<0 || c.x+w>BW || c.y+h>BH) return false; const mine = cover(c); return !placed.some(o=>o!==c && [...o.cov].some(k=>mine.has(k))); }
    function make(kd, pts){ const c = { kd, pts, x:0, y:0 }; const g = S('g',{style:'cursor:grab'}, layer);
      c.g = g; c.p = S('path',{d:pathD(pts,CELL),fill:kd.c,'fill-opacity':.88,stroke:COL.ink,'stroke-width':3,'stroke-linejoin':'round'}, g); return c; }
    function commit(c){ c.cov = cover(c); c.edg = edges(c); c.g.setAttribute('transform',`translate(${BX+c.x*CELL} ${BY+c.y*CELL})`); placed.push(c); }
    function spawn(kd, x, y, e){
      const c = make(kd, kd.pts.map(p=>p.slice())); c.g.setAttribute('transform',`translate(${x} ${y})`); drag(c, e, x, y);
      c.g.addEventListener('pointerdown', ev=>{ ev.preventDefault(); drag(c, ev, BX+c.x*CELL, BY+c.y*CELL); });
      c.g.addEventListener('dblclick', ()=>{ const old = c.pts; const i = placed.indexOf(c); if(i<0) return; placed.splice(i,1); c.pts = rot(old);
        if(!fits(c)) c.pts = old; c.p.setAttribute('d', pathD(c.pts,CELL)); commit(c); check(); });
    }
    function drag(c, e, x0, y0){
      const st = svgPt(svg, e); const el = c.g; el.setPointerCapture?.(e.pointerId);
      const idx = placed.indexOf(c); if(idx>=0) placed.splice(idx,1);
      const mv = ev=>{ const p = svgPt(svg, ev); el._x = x0+p.x-st.x; el._y = y0+p.y-st.y; el.setAttribute('transform',`translate(${el._x} ${el._y})`); };
      const up = ()=>{ svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up);
        const x = el._x ?? x0, y = el._y ?? y0; el._x = el._y = undefined;
        c.x = Math.round((x-BX)/CELL); c.y = Math.round((y-BY)/CELL);
        if(!fits(c)){ el.remove(); check(); return; }
        commit(c); check(); };
      svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up);
    }
    const touching = (a,b)=>[...a.edg].some(k=>b.edg.has(k));
    function linkedAll(){ if(placed.length<2) return false; const seen = new Set([placed[0]]), st = [placed[0]];
      while(st.length){ const a = st.pop(); placed.forEach(b=>{ if(!seen.has(b) && touching(a,b)){ seen.add(b); st.push(b); } }); } return seen.size===placed.length; }
    function check(){
      const n = placed.length, linked = linkedAll();
      const names = [...new Set(placed.map(c=>c.kd.n))].join('、');
      msg.innerHTML = n===0 ? '把右边的卡片拖到方格板上，拼一个你喜欢的图形（双击卡片可旋转，拖出板外可删除）。'
        : linked ? `🎉 你用 <b class="k">${n}</b> 个基本图形（${names}）拼成了一个新图形——像这样<b class="k">由几个简单图形组合而成的图形</b>，叫作<b class="k">组合图形</b>！`
        : `已经放了 ${n} 张卡片，让它们<b class="k">边挨着边</b>拼在一起试试！`;
      if(linked && !root._celebrated){ root._celebrated = 1; root.dispatchEvent(new CustomEvent('wu-done')); }
    }
    const clear = ()=>{ placed.splice(0).forEach(c=>c.g.remove()); root._celebrated = 0; };
    function demo(list){ clear();
      list.forEach(([key,x,y,pts],i)=>{ const kd = KINDS[key]; const c = make(kd, pts || kd.pts.map(p=>p.slice())); c.x = x; c.y = y; commit(c);
        c.g.animate([{transform:`translate(${BX+x*CELL}px,${BY+y*CELL-80}px)`,opacity:0},{transform:`translate(${BX+x*CELL}px,${BY+y*CELL}px)`,opacity:1}],{duration:600,delay:i*250,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'}); });
      check(); }
    root.querySelector('.wu-clear').onclick = ()=>{ clear(); check(); };
    // 示例1：长方形 + 正方形拼出 L 型平台；示例2：三角形 + 长方形 + 梯形拼出小房子
    root.querySelector('.wu-demo').onclick = ()=>demo([['rect',2,2,[[0,0],[4,0],[4,6],[0,6]]],['sq',6,5,[[0,0],[3,0],[3,3],[0,3]]]]);
    root.querySelector('.wu-demo2').onclick = ()=>demo([['tri',3,2],['rect',3,4],['trap',2,6,[[1,0],[5,0],[6,1],[0,1]]]]);
    check();
  }

  /* 2. 任务一：画一画（3D + 平面图同步） */
  function task1(root){
    const svg = root.querySelector('svg'); const frame = root.querySelector('.frame');
    const btns = root.querySelectorAll('[data-m]');
    function pick(k){ btns.forEach(b=>b.classList.toggle('on', b.dataset.m===k)); drawPlan(svg, k, {id:'t1'}); window.Campus && Campus.method(k);
      frame.innerHTML = k ? METHODS[k].frame : '<span class="note">点上面的按钮，看看平台可以怎样转化。交流句式：①我用分割法，把图形分成了（ ）形和（ ）形……　②我用添补法，把图形填补成一个（ ）形……</span>'; }
    btns.forEach(b=>b.onclick = ()=>pick(b.dataset.m));
    root.querySelector('[data-reset]').onclick = ()=>pick(null);
    root.querySelectorAll('.star').forEach(s=>s.onclick = ()=>s.classList.toggle('on'));
    root._enter = ()=>pick(null);
    pick(null);
  }

  /* 3. 判断：可以这样分吗？ */
  function judge(root){
    const svg = root.querySelector('svg'); const fb = root.querySelector('.fb');
    const k = 40, ox = 30, oy = 280, f = (x,y)=>[ox+x*k, oy-y*k];
    S('polygon',{points:ptsStr(L,f), fill:'#2f6fed14', stroke:COL.ink,'stroke-width':4}, svg);
    S('polygon',{points:ptsStr([[2.6,0],[5.35,0],[5.35,6],[2.6,6]],f), fill:'#ff7a1a22', stroke:COL.orange,'stroke-width':4,'stroke-dasharray':'9 6'}, svg);
    const out = S('polygon',{points:ptsStr([[4,3],[5.35,3],[5.35,6],[4,6]],f), fill:'#e23b3b44', stroke:'#e23b3b','stroke-width':3, opacity:0}, svg);
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick = ()=>{
      out.setAttribute('opacity',1);
      if(b.dataset.a==='no'){ b.classList.add('right'); fb.innerHTML = '<b>✔ 不可以。</b>中间这一块有一部分（红色）跑到了平台<b>外面</b>，分出来的也不是我们学过的基本图形。<br>分割时，每一部分都要在原图形里面，而且要分成<b>能直接计算的基本图形</b>。'; root.dispatchEvent(new CustomEvent('ok')); }
      else { b.classList.add('wrong'); fb.innerHTML = '再仔细看看红色的部分：它在平台里面吗？'; }
    });
  }

  /* 4. 任务二：算一算 + 铺地砖 */
  function calc(root){
    const tabs = root.querySelector('.mtabs'), fm = root.querySelector('.formula'), cnt = root.querySelector('.tile-n');
    let cur = 'h', shown = 0;
    tabs.innerHTML = ['h','v','t','a'].map(k=>`<button data-k="${k}">${METHODS[k].name}</button>`).join('');
    function open(k){ cur = k; shown = 0; tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.k===k));
      fm.innerHTML = METHODS[k].rows.map(r=>`<div class="row">${r}</div>`).join(''); window.Campus && Campus.method(k); cnt.textContent = '0'; }
    tabs.onclick = e=>{ const b = e.target.closest('button'); if(b) open(b.dataset.k); };
    root.querySelector('.calc-step').onclick = ()=>{ const rows = fm.querySelectorAll('.row'); if(shown < rows.length){ rows[shown].classList.add('show'); rows[shown].querySelectorAll('.blank').forEach(b=>setTimeout(()=>b.classList.add('show'), 500)); shown++; if(shown===rows.length) root.dispatchEvent(new CustomEvent('ok')); } };
    root.querySelector('.calc-tile').onclick = ()=>{
      const M = METHODS[cur]; const cols = [0x2f6fed, 0xff7a1a];
      const colorOf = M.pieces ? (x,y)=>{ const i = M.pieces.findIndex(p=>inPoly(x,y,p)); return i<0? 0xdddddd : [0x4f86f0,0xff8a3d][i]; } : (x,y)=>0x6fa0f5;
      window.Campus && Campus.tiles(n=>{ cnt.textContent = n; if(n===33) root.dispatchEvent(new CustomEvent('ok')); }, colorOf);
    };
    root._enter = ()=>open(cur);
    open('h');
  }

  /* 5. 割补法（移拼） */
  function cutMove(root){
    const svg = root.querySelector('svg'); const fm = root.querySelector('.cm-f');
    const DATA = {
      m1:{ from:[[5.5,0],[7,0],[7,3],[5.5,3]], d:[-1.5,3], txt:'把右下角宽 1.5 m 的一条“割”下来，“补”到上面的缺口里，正好拼成一个长方形：<br><b class="k">5.5 × 6 = 33（m²）</b>' },
      m2:{ from:[[0,3],[4,3],[4,6],[0,6]], d:[7,-3], txt:'把上面 4 × 3 的长方形“割”下来，接到下面长方形的右边，拼成一个长长的长方形：<br><b class="k">(7 + 4) × 3 = 11 × 3 = 33（m²）</b>' }
    };
    async function run(k){
      root.querySelectorAll('[data-cm]').forEach(b=>b.classList.toggle('on', b.dataset.cm===k));
      const D = DATA[k]; svg.innerHTML = ''; const kk = 34, ox = 20, oy = 250, f = (x,y)=>[ox+x*kk, oy-y*kk];
      S('polygon',{points:ptsStr(L,f), fill:'#2f6fed22', stroke:COL.ink,'stroke-width':3,'stroke-dasharray':'6 5'}, svg);
      const g = S('g',{}, svg); S('polygon',{points:ptsStr(D.from,f), fill:'#ff7a1a', 'fill-opacity':.85, stroke:COL.ink,'stroke-width':3}, g);
      fm.innerHTML = D.txt;
      window.Campus && Campus.method(k);
      await wait(500); await tween(1300, e=>g.setAttribute('transform',`translate(${D.d[0]*kk*e} ${-D.d[1]*kk*e - Math.sin(e*Math.PI)*30})`));
    }
    root.querySelectorAll('[data-cm]').forEach(b=>b.onclick = ()=>run(b.dataset.cm));
    // 投票
    const poll = root.querySelector('.poll'); const votes = {};
    poll.querySelectorAll('button').forEach(b=>{ votes[b.dataset.v] = 0; b.onclick = ()=>{ votes[b.dataset.v]++; const tot = Object.values(votes).reduce((a,c)=>a+c,0);
      poll.querySelectorAll('button').forEach(x=>{ const v = votes[x.dataset.v]; x.querySelector('.fill').style.width = (v/tot*100)+'%'; x.querySelector('em').textContent = v+' 票'; }); }; });
    root._enter = ()=>{ window.Campus && Campus.method(null); };
  }

  /* 6. 检测1：可以分成哪些图形 */
  function quiz1(root){
    const shapes = {
      A:{ poly:[[59,0],[243,0],[243,168],[0,168],[59,103]], opts:[
          {n:'长方形 + 三角形', lines:[[[59,0],[59,168]]] },
          {n:'长方形 + 梯形', lines:[[[59,103],[243,103]]] },
          {n:'添补：长方形 − 梯形', add:[[0,0],[59,0],[59,103],[0,168]] } ] },
      B:{ poly:[[0,0],[66,0],[66,31],[168,31],[168,0],[236,0],[236,105],[0,105]], opts:[
          {n:'3 个长方形（竖着分）', lines:[[[66,31],[66,105]],[[168,31],[168,105]]] },
          {n:'3 个长方形（横着分）', lines:[[[0,31],[66,31]],[[168,31],[236,31]]] },
          {n:'添补：大长方形 − 小长方形', add:[[66,0],[168,0],[168,31],[66,31]] } ] }
    };
    Object.entries(shapes).forEach(([key, sh])=>{
      const box = root.querySelector(`[data-shape="${key}"]`); const svg = box.querySelector('svg'); const ops = box.querySelector('.btns');
      const sc = key==='A'? 1.35 : 1.55, ox = 20, oy = 20; const f = (x,y)=>[ox+x*sc, oy+y*sc];
      function draw(o){ svg.innerHTML = '';
        if(o && o.add) S('polygon',{points:ptsStr(o.add,f), fill:'#ef6f9330', stroke:COL.pink,'stroke-width':3,'stroke-dasharray':'8 6'}, svg);
        S('polygon',{points:ptsStr(sh.poly,f), fill:'#2f6fed18', stroke:COL.ink,'stroke-width':3.5,'stroke-linejoin':'round'}, svg);
        if(o && o.lines) o.lines.forEach(([a,b])=>{ const p = f(...a), q = f(...b); S('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#e23b3b','stroke-width':3.5,'stroke-dasharray':'9 6'}, svg); });
      }
      ops.innerHTML = sh.opts.map((o,i)=>`<button class="btn" data-i="${i}">${o.n}</button>`).join('');
      ops.onclick = e=>{ const b = e.target.closest('button'); if(!b) return; ops.querySelectorAll('button').forEach(x=>x.classList.toggle('on', x===b)); draw(sh.opts[+b.dataset.i]); };
      draw(null);
    });
  }

  /* 7. 检测2：30 扇门刷漆 */
  function doors(root){
    const wall = root.querySelector('.wall'); const an = root.querySelector('.d-area'), cn = root.querySelector('.d-cost'), dn = root.querySelector('.d-n');
    wall.innerHTML = Array.from({length:30},(_,i)=>`<div class="door3"><span>${i+1}</span></div>`).join('');
    const rows = root.querySelectorAll('.d-steps .row'); let shown = 0;
    root.querySelector('.d-step').onclick = ()=>{ if(shown<rows.length){ rows[shown].classList.add('show'); rows[shown].querySelectorAll('.blank').forEach(b=>setTimeout(()=>b.classList.add('show'),450)); shown++; } };
    let running = false;
    root.querySelector('.d-paint').onclick = async ()=>{
      if(running) return; running = true; const ds = wall.querySelectorAll('.door3'); ds.forEach(d=>d.classList.remove('paint'));
      for(let i=0;i<30;i++){ ds[i].classList.add('paint'); const a = (1.68*(i+1)); an.textContent = a.toFixed(2).replace(/\.?0+$/,''); cn.textContent = (a*5).toFixed(1).replace(/\.0$/,''); dn.textContent = i+1;
        wall.style.transform = `translateX(${-470 - Math.max(0,i-6)*48}px) rotateY(58deg)`; await wait(110); }
      running = false; root.dispatchEvent(new CustomEvent('ok'));
    };
  }

  /* 8. 水墨：出入相补 */
  function inkDemo(root){
    const svg = root.querySelector('svg');
    const kk = 42, ox = 30, oy = 290, f = (x,y)=>[ox+x*kk, oy-y*kk];
    async function run(anim=true){
      svg.innerHTML = ''; root.querySelector('.ink-res').classList.remove('show');
      const defs = S('defs',{}, svg); const flt = S('filter',{id:'inkf'}, defs); S('feTurbulence',{type:'fractalNoise',baseFrequency:.04,numOctaves:3,result:'n'}, flt); S('feDisplacementMap',{in:'SourceGraphic',in2:'n',scale:5}, flt);
      S('polygon',{points:ptsStr(L,f), fill:'#2a242010', stroke:'#2a2420','stroke-width':5, filter:'url(#inkf)', 'stroke-linejoin':'round'}, svg);
      const g = S('g',{}, svg); S('polygon',{points:ptsStr([[5.5,0],[7,0],[7,3],[5.5,3]],f), fill:'#b0261f', 'fill-opacity':.75, filter:'url(#inkf)'}, g);
      const tx = S('text',{x:f(5.6,1.5)[0],y:f(5.6,1.5)[1],'font-size':26,fill:'#fff','font-family':'KaiTi,STKaiti,serif'}, g); tx.textContent = '出';
      if(!anim) return;
      await wait(600); await tween(1500, e=>g.setAttribute('transform',`translate(${-1.5*kk*e} ${-3*kk*e - Math.sin(e*Math.PI)*36})`));
      tx.textContent = '入';
      const r = S('rect',{x:f(0,6)[0],y:f(0,6)[1],width:5.5*kk,height:6*kk,fill:'none',stroke:'#b0261f','stroke-width':3,'stroke-dasharray':'8 6'}, svg);
      root.querySelector('.ink-res').classList.add('show');
    }
    root.querySelector('.ink-run').onclick = ()=>run(true); run(false);
  }

  /* 9. 中队旗 */
  function flag(root){
    const svg = root.querySelector('svg'); const fb = root.querySelector('.fb');
    root.querySelector('.flag-show').onclick = ()=>{
      svg.innerHTML = '';
      const p = S('polygon',{points:'285,2 206,105 285,208', fill:'#ffffffaa', stroke:'#b0261f','stroke-width':3,'stroke-dasharray':'7 5'}, svg);
      p.animate([{opacity:0},{opacity:1}],{duration:600});
      S('rect',{x:2,y:2,width:283,height:206,fill:'none',stroke:'#2a2420','stroke-width':3,'stroke-dasharray':'10 6'}, svg);
      fb.innerHTML = '用<b style="color:#b0261f">添补法</b>最快：先把旗子补成一个<b style="color:#b0261f">长方形</b>，再减去缺口处的<b style="color:#b0261f">三角形</b>。<br>中队旗面积 = 长方形面积 − 三角形面积';
    };
  }

  /* 10. 评价表 */
  function evaltab(root){
    root.querySelectorAll('tr[data-r]').forEach(tr=>tr.querySelectorAll('td.c').forEach(td=>td.onclick = ()=>{ tr.querySelectorAll('td.c').forEach(x=>x.classList.toggle('on', x===td)); }));
  }

  window.Mods = { warmup, task1, judge, calc, cutMove, quiz1, doors, inkDemo, flag, evaltab, drawPlan };
})();
