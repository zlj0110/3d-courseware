/* =========================================================
   几何互动模块（SVG）
   ========================================================= */
(function(){
  const NS = 'http://www.w3.org/2000/svg';
  const PI = Math.PI, TAU = PI*2;
  const COL = { A:'#ff6b6b', A2:'#ffa8a8', B:'#ffc145', C:'#3ddbc4', gold:'#ffd27a', aux:'#7cc4ff', ink:'#eaf0ff' };
  function S(tag, attrs={}, parent){ const e = document.createElementNS(NS, tag); for(const k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  const P = (x,y)=>({x,y});
  const sub=(a,b)=>P(a.x-b.x,a.y-b.y), add=(a,b)=>P(a.x+b.x,a.y+b.y), mul=(a,k)=>P(a.x*k,a.y*k);
  const len=a=>Math.hypot(a.x,a.y), norm=a=>{const l=len(a)||1;return P(a.x/l,a.y/l)};
  const lerp=(a,b,t)=>P(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t);
  const ang=(p,q)=>Math.atan2(q.y-p.y, q.x-p.x);
  const dir=a=>P(Math.cos(a),Math.sin(a));
  const deg=r=>r*180/PI;
  function sector(V,Pp,Q){ let a0=ang(V,Pp), a1=ang(V,Q); let span=((a1-a0)%TAU+TAU)%TAU; if(span>PI){ a0=a1; span=TAU-span; } return {a0,span}; }
  const angAt=(V,Pp,Q)=>deg(sector(V,Pp,Q).span);
  function wedgeD(r, span){ const x=r*Math.cos(span), y=r*Math.sin(span); return `M0 0 L${r} 0 A${r} ${r} 0 ${span>PI?1:0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`; }
  function arcD(V, r, a0, span){ const p0=add(V,mul(dir(a0),r)), p1=add(V,mul(dir(a0+span),r)); return `M${p0.x} ${p0.y} A${r} ${r} 0 ${span>PI?1:0} 1 ${p1.x} ${p1.y}`; }
  function svgPt(svg, e){ const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  function tween(ms, fn){ return new Promise(res=>{ const t0=performance.now(); (function f(now){ const t=Math.min(1,(now-t0)/ms); fn(ease(t),t); if(t<1) requestAnimationFrame(f); else res(); })(t0); }); }
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const fmt = v => (Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'');
  function lineLen(a,b){ return len(sub(a,b)); }
  // 过 V 沿单位方向 u 作直线，取落在矩形 box 内的两个端点。
  // 用于把辅助平行线一直画到画布边缘，确保真正穿过三角形的三条边，又不会溢出画布。
  // 返回 [负向端点, 正向端点]，保持原有端点方向语义（搬运角所贴的射线方向不变）。
  function spanInBox(V, u, box){
    const [x0,y0,x1,y1] = box;
    let t0 = -Infinity, t1 = Infinity;
    if(Math.abs(u.x) > 1e-9){
      const ax = (x0 - V.x)/u.x, bx = (x1 - V.x)/u.x;
      t0 = Math.max(t0, Math.min(ax,bx)); t1 = Math.min(t1, Math.max(ax,bx));
    } else if(V.x < x0 || V.x > x1) return [V, V];
    if(Math.abs(u.y) > 1e-9){
      const ay = (y0 - V.y)/u.y, by = (y1 - V.y)/u.y;
      t0 = Math.max(t0, Math.min(ay,by)); t1 = Math.min(t1, Math.max(ay,by));
    } else if(V.y < y0 || V.y > y1) return [V, V];
    if(!isFinite(t0) || !isFinite(t1) || t1 <= t0) return [V, V];
    return [add(V, mul(u, t0+7)), add(V, mul(u, t1-7))];
  }

  // 通用：三角形拖拽合法性
  function validTri(t, box){
    const {A,B,C} = t;
    for(const p of [A,B,C]) if(p.x<box[0]||p.y<box[1]||p.x>box[2]||p.y>box[3]) return false;
    if(Math.abs(cross(A,B,C)) < 6000) return false;
    if(Math.sign(cross(A,B,C)) !== -1) return false; // 保持方向：A 在上，B 左下，C 右下（SVG 坐标下为负）
    for(const [v,p,q] of [[A,B,C],[B,C,A],[C,A,B]]) if(angAt(v,p,q) < 14) return false;
    return true;
  }
  function makeHandles(svg, layer, t, keys, box, onChange){
    const hs = {};
    keys.forEach(k=>{
      const g = S('g',{class:'handle'}, layer);
      S('circle',{r:22, class:'ring'}, g);
      S('circle',{r:9, fill:'#fff', stroke:COL.gold, 'stroke-width':3}, g);
      hs[k] = g;
      g.addEventListener('pointerdown', e=>{
        e.preventDefault(); g.setPointerCapture(e.pointerId);
        const mv = ev=>{ const p = svgPt(svg, ev); const old = t[k]; const was = validTri(t, box); t[k] = P(p.x,p.y); const ok = validTri(t, box) || (!was && Math.sign(cross(t.A,t.B,t.C))===-1 && Math.abs(cross(t.A,t.B,t.C))>800 && p.x>box[0] && p.y>box[1] && p.x<box[2] && p.y<box[3]); if(!ok) t[k] = old; onChange(); };
        const up = ()=>{ g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); };
        g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up);
      });
    });
    return { update(){ keys.forEach(k=>hs[k].setAttribute('transform',`translate(${t[k].x} ${t[k].y})`)); }, hs };
  }
  function vLabel(layer, t, k, txt, color){
    // 顶点字母放在远离重心的位置
    const G = P((t.A.x+t.B.x+t.C.x)/3,(t.A.y+t.B.y+t.C.y)/3);
    const d = norm(sub(t[k],G)); const p = add(t[k], mul(d, 30));
    const e = S('text',{x:p.x, y:p.y+8, 'text-anchor':'middle', 'font-size':28, 'font-weight':700}, layer); e.textContent = txt||k;
    if(color) e.setAttribute('fill', color); return e;
  }
  function pLabel(layer, p, txt, off, opts={}){
    const e = S('text',{x:p.x+(off?off.x:0), y:p.y+(off?off.y:0)+8, 'text-anchor':'middle', 'font-size':opts.size||24, 'font-weight':700, fill:opts.color||COL.ink}, layer); e.textContent = txt; return e;
  }
  // 彩色角扇形（可旋转/平移的“角块”）
  function wedge(layer, r, span, color, label, opts={}){
    const g = S('g',{}, layer);
    S('path',{d:wedgeD(r,span), fill:color, 'fill-opacity':opts.op??.85, stroke:opts.stroke||'#fff', 'stroke-width':opts.sw??1.5, 'stroke-linejoin':'round'}, g);
    let tx = null;
    if(label){ tx = S('text',{'text-anchor':'middle', 'font-size':opts.fs||17, fill:opts.lc||'#16203a', 'font-weight':800}, g); tx.textContent = label; }
    return { g, place(V, a0){ g.setAttribute('transform',`translate(${V.x} ${V.y}) rotate(${deg(a0)})`);
      if(tx){ const m = span/2, rr = r*.62; tx.setAttribute('x', rr*Math.cos(m)); tx.setAttribute('y', rr*Math.sin(m)+6); tx.setAttribute('transform',`rotate(${-deg(a0)} ${rr*Math.cos(m)} ${rr*Math.sin(m)})`); } } };
  }

  /* ======================================================
     1. 剪拼法：剪下三个角，拼成平角
     ====================================================== */
  function cutPaste(root){
    const svg = root.querySelector('svg'); svg.innerHTML = '';
    const msg = root.querySelector('.cp-msg');
    const readings = [...root.querySelectorAll('.cp-deg span')];
    const total = root.querySelector('.cut-sum output');
    function updateReadings(){
      // Compute the sum from the actual angles before rounding.
      const degrees = wedges.map(w=>deg(w.span));
      const sum = degrees.reduce((a,b)=>a+b,0);
      // Allocate leftover tenths by the largest remainders to keep the displayed sum consistent.
      const tenths = degrees.map(d=>Math.floor(d*10));
      const left = Math.round(sum*10)-tenths.reduce((a,b)=>a+b,0);
      const remainder = i=>degrees[i]*10-tenths[i];
      const order = [0,1,2].sort((a,b)=>remainder(b)-remainder(a));
      for(let j=0;j<left;j++) tenths[order[j]]++;
      readings.forEach((el,i)=>{el.textContent='∠'+wedges[i].key+' ≈ '+fmt(tenths[i]/10)+'°'});
      total.textContent=fmt(sum)+'°';
    }
    const box = [40, 40, 440, 470];
    const t = { A:P(250,90), B:P(80,380), C:P(420,380) };
    const base = S('g',{}, svg), ui = S('g',{}, svg), wl = S('g',{}, svg), hl = S('g',{}, svg);
    // 目标直线
    const Pt = P(640, 380);
    const tl = S('g',{class:'cut-target'}, svg);
    S('line',{x1:470, y1:Pt.y, x2:790, y2:Pt.y, stroke:COL.ink, 'stroke-width':3, 'stroke-linecap':'round'}, tl);
    S('circle',{cx:Pt.x, cy:Pt.y, r:6, fill:COL.gold}, tl);
    const tgtHint = S('circle',{cx:Pt.x, cy:Pt.y, r:44, fill:'none', stroke:COL.gold, 'stroke-dasharray':'6 6', opacity:.7}, tl);
    const tgtTxt = S('text',{x:Pt.x, y:Pt.y+46, 'text-anchor':'middle', class:'cn', 'font-size':18, fill:'#9fb0d6'}, tl); tgtTxt.textContent = '把三个角拖到这里拼一拼';
    const done = S('g',{opacity:0}, svg);
    const R = 74;
    let state = 'paper', filled = 0, wedges = [], run = 0, auto = false, cutting = null;
    const H = makeHandles(svg, hl, t, ['A','B','C'], box, draw);
    function draw(){
      base.innerHTML = '';
      const op = state==='paper'? 1 : .22;
      S('polygon',{points:`${t.A.x},${t.A.y} ${t.B.x},${t.B.y} ${t.C.x},${t.C.y}`, fill:'#f6efe1', 'fill-opacity':op, stroke:'#fff', 'stroke-width':2.5, 'stroke-dasharray': state==='paper'?'0':'8 6', filter:'url(#paperShadow)'}, base);
      ['A','B','C'].forEach(k=>vLabel(base, t, k));
      if(state==='paper'){
        const defs = [['A','B','C'],['B','C','A'],['C','A','B']];
        wedges.forEach(w=>w.g.remove()); wedges = [];
        defs.forEach(([v,p,q])=>{
          const s = sector(t[v],t[p],t[q]);
          const w = wedge(wl, R, s.span, COL[v], '∠'+v, {fs:18});
          w.g.querySelector('text').classList.add('cut-label');
          w.place(t[v], s.a0); w.key=v; w.V=t[v]; w.a0=s.a0; w.span=s.span; w.slot=false; wedges.push(w);
          // 剪刀线
          S('path',{d:arcD(t[v], R, s.a0, s.span), fill:'none', stroke:'#2a3354', 'stroke-width':2, 'stroke-dasharray':'5 5'}, base);
        });
      }
      H.update(); hl.style.display = state==='paper' ? '' : 'none';
      updateReadings();
    }
    // defs
    const defs = S('defs',{}, svg); const f = S('filter',{id:'paperShadow', x:'-20%', y:'-20%', width:'140%', height:'140%'}, defs);
    S('feDropShadow',{dx:0, dy:8, stdDeviation:8, 'flood-color':'#000', 'flood-opacity':.5}, f);
    svg.insertBefore(defs, svg.firstChild);

    function enableDrag(w){
      w.g.style.cursor = 'grab';
      w.g.addEventListener('pointerdown', e=>{
        if(state!=='cut' || w.slot || auto || w.dragging) return;
        e.preventDefault();
        const st = svgPt(svg,e), v0 = {...w.V};
        // Reparent first so that the browser keeps pointer capture during the drag.
        wl.appendChild(w.g);
        w.g.setPointerCapture(e.pointerId); w.dragging = true;
        const mv = ev=>{
          if(ev.pointerId!==e.pointerId || w.slot) return;
          const p=svgPt(svg,ev);
          w.V=P(v0.x+p.x-st.x,v0.y+p.y-st.y); w.place(w.V,w.a0);
        };
        const up = ev=>{
          if(ev.pointerId!==e.pointerId) return;
          w.dragging=false;
          w.g.removeEventListener('pointermove',mv);
          w.g.removeEventListener('pointerup',up);
          w.g.removeEventListener('pointercancel',up);
          if(ev.type==='pointercancel'){w.V=v0;w.place(v0,w.a0);return}
          if(state==='cut' && lineLen(w.V,Pt)<70) snap(w);
        };
        w.g.addEventListener('pointermove',mv);
        w.g.addEventListener('pointerup',up);
        w.g.addEventListener('pointercancel',up);
      });
    }
    async function snap(w, ms=500){
      if(state!=='cut'||w.slot||w.dragging) return;
      const id=run;
      w.slot = true; const a0t = -(filled + w.span); filled += w.span;
      const V0 = {...w.V}, r0 = w.a0; let dr = a0t - r0; dr = ((dr+PI)%TAU+TAU)%TAU - PI;
      await tween(ms, k=>{ w.V = lerp(V0, Pt, k); const lift = Math.sin(k*PI)*-60; w.place(P(w.V.x, w.V.y+lift*(1-k)), r0+dr*k); });
      if(id!==run) return;
      w.V = Pt; w.a0 = r0+dr; w.place(Pt, w.a0); w.finished=true;
      if(wedges.every(x=>x.finished)) finish();
      else msg.innerHTML = '已拼好 '+wedges.filter(x=>x.finished).length+' 个角，继续！';
    }
    function finish(){
      done.innerHTML = '';
      S('path',{d:arcD(Pt, 112, -PI, PI), fill:'none', stroke:COL.gold, 'stroke-width':3, 'stroke-dasharray':'8 6', class:'draw', style:'--len:310'}, done);
      const tx = S('text',{x:Pt.x, y:Pt.y-124, 'text-anchor':'middle', class:'cn', 'font-size':26, 'font-weight':800, fill:COL.gold}, done); tx.textContent = '恰好拼成一个平角 180°！';
      done.setAttribute('opacity',1); tgtHint.setAttribute('opacity',0); tgtTxt.setAttribute('opacity',0);
      msg.innerHTML = '三个内角恰好拼成一个<b>平角</b>，由此猜想：<b>三角形的内角和是 180°</b>。<br><span class="hint">剪拼是直观验证——接下来，我们用严格的证明把猜想变成定理。</span>';
      root.dispatchEvent(new CustomEvent('cp-done'));
    }
    async function cut(){
      const id=run;
      if(state!=='paper') return; state = 'cut'; draw(); msg.innerHTML = '三个角已剪下，用鼠标把它们<b>拖到右边的点上</b>，或点“自动拼合”。';
      const G = P((t.A.x+t.B.x+t.C.x)/3,(t.A.y+t.B.y+t.C.y)/3);
      await Promise.all(wedges.map(w=>{ const V0={...w.V}; const d = norm(sub(w.V,G)); const V1 = add(V0, mul(d, 26)); return tween(500, k=>{ w.V = lerp(V0,V1,k); w.place(w.V, w.a0); }); }));
      if(id===run) wedges.forEach(enableDrag);
    }
    root.querySelector('.cp-cut').onclick = ()=>{
      if(state==='paper') cutting=cut();
    };
    root.querySelector('.cp-auto').onclick = async ()=>{
      if(auto) return;
      const id=run;
      auto=true;
      if(state==='paper') cutting=cut();
      await cutting;
      for(const w of wedges){
        if(id!==run) return;
        if(!w.slot && !w.dragging){await snap(w,750); await wait(120)}
      }
      if(id===run) auto=false;
    };
    root.querySelector('.cp-reset').onclick = ()=>{ run++; auto=false; cutting=null; state='paper'; filled=0; done.setAttribute('opacity',0); tgtHint.setAttribute('opacity',.7); tgtTxt.setAttribute('opacity',1); msg.innerHTML = '先拖动顶点，剪一个你喜欢的三角形，再点击“剪下三个角”。'; draw(); };
    draw();
  }

  /* ======================================================
     2. 角的“搬家”引擎 —— 用于证明实验室与方法画廊
     ====================================================== */
  const METHODS = {
    A: { name:'凑到顶点 A', tag:'平角',
      tri:{A:P(330,110), B:P(120,390), C:P(600,390)},
      build(t){ const u = norm(sub(t.C,t.B)); const D = add(t.A, mul(u,-200)), E = add(t.A, mul(u,200));
        return { pts:{D,E}, lines:[[D,E]], lbl:{D:[D,P(-16,-14)],E:[E,P(16,-14)]},
          tr:[{src:['B','A','C'], dst:['A','D','B'], c:'B', why:'两直线平行，内错角相等'}, {src:['C','A','B'], dst:['A','E','C'], c:'C', why:'两直线平行，内错角相等'}],
          fin:{type:'flat', V:'A', P1:'D', P2:'E'} }; },
      texts:['已知△ABC，拖动顶点可以改变三角形形状。','过点 A 作直线 DE∥BC（过直线外一点有且只有一条直线与已知直线平行）。','∠DAB = ∠B（两直线平行，内错角相等）——∠B“搬”到了点 A。','∠EAC = ∠C（两直线平行，内错角相等）——∠C 也“搬”到了点 A。','∠DAB + ∠BAC + ∠EAC = 180°（平角），所以 ∠A + ∠B + ∠C = 180°。'] },
    C: { name:'凑到顶点 C', tag:'平角',
      tri:{A:P(240,110), B:P(90,390), C:P(450,390)},
      build(t){ const D = add(t.C, mul(norm(sub(t.C,t.B)),190)); const E = add(t.C, mul(norm(sub(t.A,t.B)),210));
        return { pts:{D,E}, lines:[[t.C,D],[t.C,E]], lbl:{D:[D,P(10,26)],E:[E,P(14,-10)]},
          tr:[{src:['A','B','C'], dst:['C','A','E'], c:'A', why:'两直线平行，内错角相等'}, {src:['B','A','C'], dst:['C','E','D'], c:'B', why:'两直线平行，同位角相等'}],
          fin:{type:'flat', V:'C', P1:'B', P2:'D'} }; },
      texts:['已知△ABC。','延长 BC 到 D，过点 C 作 CE∥AB。','∠ACE = ∠A（两直线平行，内错角相等）。','∠ECD = ∠B（两直线平行，同位角相等）。','∠ACB + ∠ACE + ∠ECD = 180°（平角），所以 ∠A + ∠B + ∠ACB = 180°。'] },
    D: { name:'凑到边上一点', tag:'平角',
      tri:{A:P(300,100), B:P(90,390), C:P(560,390)},
      build(t){ const k=.52; const D = lerp(t.B,t.C,k), E = lerp(t.B,t.A,k), F = lerp(t.C,t.A,1-k);
        return { pts:{D,E,F}, lines:[[D,E],[D,F]], lbl:{D:[D,P(0,30)],E:[E,P(-20,-4)],F:[F,P(20,-4)]},
          tr:[{src:['C','A','B'], dst:['D','B','E'], c:'C', why:'DE∥AC，同位角相等'}, {src:['B','A','C'], dst:['D','F','C'], c:'B', why:'DF∥AB，同位角相等'}, {src:['A','B','C'], dst:['D','E','F'], c:'A', why:'∠EDF=∠BED=∠A'}],
          fin:{type:'flat', V:'D', P1:'B', P2:'C'} }; },
      texts:['已知△ABC，在 BC 上任取一点 D。','过 D 作 DE∥AC 交 AB 于 E，作 DF∥AB 交 AC 于 F。','∠BDE = ∠C（两直线平行，同位角相等）。','∠FDC = ∠B（两直线平行，同位角相等）。','∠EDF = ∠BED = ∠A（内错角、同位角）。','∠BDE + ∠EDF + ∠FDC = 180°（平角），所以 ∠A + ∠B + ∠C = 180°。'] },
    S: { name:'转化为同旁内角', tag:'同旁内角',
      tri:{A:P(260,110), B:P(90,390), C:P(520,390)},
      build(t){ const E = add(t.A, mul(norm(sub(t.C,t.B)),260));
        return { pts:{E}, lines:[[t.A,E]], lbl:{E:[E,P(14,-12)]},
          tr:[{src:['C','A','B'], dst:['A','E','C'], c:'C', why:'两直线平行，内错角相等'}],
          fin:{type:'co', pairs:[['B','A','C'],['A','B','E']], text:'∠B + ∠BAE = 180°'} }; },
      texts:['已知△ABC。','过点 A 作射线 AE∥BC。','∠EAC = ∠C（两直线平行，内错角相等）。','∠B + ∠BAE = 180°（两直线平行，同旁内角互补），而 ∠BAE = ∠BAC + ∠C，所以 ∠A + ∠B + ∠C = 180°。'] },
    P: { name:'三条平行线', tag:'同旁内角',
      tri:{A:P(290,140), B:P(100,400), C:P(520,400)},
      build(t){ const Ep = lerp(t.B,t.C,.45); const u = norm(sub(t.A,Ep)); const D = add(t.B, mul(u,250)), F = add(t.C, mul(u,250));
        return { pts:{D,E:Ep,F}, lines:[[t.B,D],[Ep, add(t.A,mul(u,70))],[t.C,F]], lbl:{D:[D,P(-16,0)],E:[Ep,P(0,30)],F:[F,P(16,0)]},
          splitA:true,
          tr:[{src:['A','B','E'], dst:['B','D','A'], c:'A', why:'BD∥AE，内错角相等'}, {src:['A','E','C'], dst:['C','A','F'], c:'A2', why:'CF∥AE，内错角相等'}],
          fin:{type:'co', pairs:[['B','D','C'],['C','F','B']], text:'∠DBC + ∠FCB = 180°'} }; },
      texts:['已知△ABC。','过 A 作 AE 交 BC 于 E，再过 B、C 分别作 BD∥AE、CF∥AE。','∠DBA = ∠BAE（两直线平行，内错角相等）。','∠FCA = ∠CAE（两直线平行，内错角相等）。','∠DBC + ∠FCB = 180°（同旁内角互补），即 ∠A + ∠B + ∠C = 180°。'] },
    I: { name:'内部一点 P', tag:'平角',
      tri:{A:P(300,90), B:P(110,400), C:P(590,400)},
      build(t){ const midBC = lerp(t.B,t.C,.5), P0 = lerp(t.A, midBC, .42);
        const uBC = norm(sub(t.C,t.B)), uAB = norm(sub(t.B,t.A)), uAC = norm(sub(t.C,t.A));
        // 三条平行线画满画布，务必穿过三角形的三条边（P 在形内，每条线都会与两条边相交）
        const [N1,N2] = spanInBox(P0, uBC, [30,28,690,452]);   // n ∥ BC（平角所在直线）
        const [L2,L1] = spanInBox(P0, uAB, [30,28,690,452]);   // l ∥ AB；L1 取 +uAB 一侧（角搬运方向保持不变）
        const [M1,M2] = spanInBox(P0, uAC, [30,28,690,452]);   // m ∥ AC；M2 取 +uAC 一侧
        return { pts:{P:P0,N1,N2,L1,L2,M1,M2}, lines:[[N1,N2],[L1,L2],[M1,M2]],
          lbl:{P:[P0,P(-14,-16)]},
          tr:[{src:['C','A','B'], dst:['P','N2','M2'], c:'C', why:'m∥AC，内错角相等'},
              {src:['A','B','C'], dst:['P','M2','L1'], c:'A', why:'l∥AB、m∥AC，平移到 P'},
              {src:['B','A','C'], dst:['P','L1','N1'], c:'B', why:'l∥AB，内错角相等'}],
          fin:{type:'flat', V:'P', P1:'N2', P2:'N1'} }; },
      texts:['已知△ABC，在三角形内部任取一点 P。',
        '过 P 作三条直线 l∥AB、m∥AC、n∥BC（图中虚线）——这就是辅助线。',
        '由 m∥AC，∠C 沿平行线搬到点 P（内错角相等），贴着 n 的左侧。',
        '由 l∥AB、m∥AC，∠A 也搬到点 P，紧挨着 ∠C。',
        '由 l∥AB，∠B 搬到点 P，紧挨着 ∠A。',
        '三个角在点 P 处沿直线 n∥BC 恰好拼成一个平角，所以 ∠A+∠B+∠C=180°。'] },
    O: { name:'三角形外一点 O', tag:'平角',
      tri:{A:P(300,80), B:P(140,300), C:P(540,300)},
      build(t){ const midBC = lerp(t.B,t.C,.5), uBC = norm(sub(t.C,t.B));
        const perp = P(-uBC.y, uBC.x);                                 // 指向 BC 下方（形外）
        const O0 = add(midBC, mul(perp, 50));
        const uAB = norm(sub(t.B,t.A)), uAC = norm(sub(t.C,t.A));
        // 三条平行线画满画布：l∥AB、m∥AC 穿过三角形的边，n∥BC 沿底边方向横贯形外
        const [N1,N2] = spanInBox(O0, uBC, [30,28,690,452]);   // n ∥ BC（平角所在直线）
        const [L2,L1] = spanInBox(O0, uAB, [30,28,690,452]);   // l ∥ AB；L1 取 +uAB 一侧
        const [M1,M2] = spanInBox(O0, uAC, [30,28,690,452]);   // m ∥ AC；M2 取 +uAC 一侧
        return { pts:{O:O0,N1,N2,L1,L2,M1,M2}, lines:[[N1,N2],[L1,L2],[M1,M2]],
          lbl:{O:[O0,P(-14,26)]},
          tr:[{src:['C','A','B'], dst:['O','N1','M1'], c:'C', why:'m∥AC，内错角相等'},
              {src:['A','B','C'], dst:['O','M1','L2'], c:'A', why:'l∥AB、m∥AC，平移到 O'},
              {src:['B','A','C'], dst:['O','L2','N2'], c:'B', why:'l∥AB，内错角相等'}],
          fin:{type:'flat', V:'O', P1:'N1', P2:'N2'} }; },
      texts:['已知△ABC，在三角形外部任取一点 O。',
        '过 O 作三条直线 l∥AB、m∥AC、n∥BC（图中虚线）——这就是辅助线。',
        '由 m∥AC，∠C 沿平行线搬到点 O（内错角相等），贴着 n 的左侧。',
        '由 l∥AB、m∥AC，∠A 也搬到点 O，紧挨着 ∠C。',
        '由 l∥AB，∠B 搬到点 O，紧挨着 ∠A。',
        '三个角在点 O 处沿直线 n∥BC 恰好拼成一个平角，所以 ∠A+∠B+∠C=180°。'] }
  };

  function transferFig(svg, method, opts={}){
    svg.innerHTML = '';
    const t = JSON.parse(JSON.stringify(method.tri));
    const box = opts.box || [30,40,700,450];
    const L1 = S('g',{}, svg), L2 = S('g',{}, svg), L3 = S('g',{}, svg), L4 = S('g',{}, svg), HL = S('g',{}, svg);
    const st = { step:0, anim:null, just:false };
    const R = 48;
    const H = makeHandles(svg, HL, t, ['A','B','C'], box, ()=>render());
    function getPt(geo, k){ return t[k] || geo.pts[k]; }
    function render(){
      const geo = method.build(t); const nSteps = 2 + geo.tr.length;
      L1.innerHTML = L2.innerHTML = L3.innerHTML = L4.innerHTML = '';
      // 辅助线
      if(st.step>=1) geo.lines.forEach(([a,b])=>{
        const l = S('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y, stroke:COL.gold, 'stroke-width':2.5, 'stroke-dasharray':'9 7', 'stroke-linecap':'round'}, L1);
        if(st.just && st.step===1){ l.style.strokeDasharray = `${lineLen(a,b)}`; l.style.strokeDashoffset = `${lineLen(a,b)}`; l.animate([{strokeDashoffset:lineLen(a,b)},{strokeDashoffset:0}],{duration:900, easing:'cubic-bezier(.6,0,.2,1)', fill:'forwards'}).onfinish=()=>{ l.style.strokeDasharray='9 7'; l.style.strokeDashoffset=0; }; }
      });
      // 三角形
      S('polygon',{points:`${t.A.x},${t.A.y} ${t.B.x},${t.B.y} ${t.C.x},${t.C.y}`, fill:'#7cc4ff10', stroke:COL.ink, 'stroke-width':3, 'stroke-linejoin':'round'}, L1);
      // 原角
      const orig = [['B','C','A','B'],['C','A','B','C']];
      if(geo.splitA && st.step>=1){ orig.push(['A','B','E','A'],['A','E','C','A2']); }
      else orig.push(['A','B','C','A']);
      orig.forEach(([v,p,q,c])=>{ const s = sector(t[v], getPt(geo,p), getPt(geo,q)); const w = wedge(L2, R, s.span, COL[c], null, {op:.9}); w.place(t[v], s.a0); });
      // 搬运的角
      geo.tr.forEach((tr,i)=>{
        const idx = i+2; if(st.step < idx && !(st.anim && st.anim.i===i)) return;
        const s1 = sector(getPt(geo,tr.src[0]), getPt(geo,tr.src[1]), getPt(geo,tr.src[2]));
        const s2 = sector(getPt(geo,tr.dst[0]), getPt(geo,tr.dst[1]), getPt(geo,tr.dst[2]));
        const V1 = getPt(geo,tr.src[0]), V2 = getPt(geo,tr.dst[0]);
        let k = 1; if(st.anim && st.anim.i===i) k = st.anim.k;
        let dr = s2.a0 - s1.a0; dr = ((dr+PI)%TAU+TAU)%TAU - PI;
        const V = lerp(V1,V2,k); V.y -= Math.sin(k*PI)*50;
        const w = wedge(L3, R, s2.span, COL[tr.c], null, {op:.95, sw:2});
        w.place(V, s1.a0 + dr*k);
        if(k===1){ // 同位/内错标注
          const m = add(V2, mul(dir(s2.a0+s2.span/2), R+20));
          const g = S('circle',{cx:V2.x, cy:V2.y, r:R+6, fill:'none', stroke:COL[tr.c], 'stroke-width':2, opacity:.6}, L3);
        }
      });
      // 结论
      if(st.step === nSteps){
        const f = geo.fin;
        if(f.type==='flat'){
          const V = getPt(geo,f.V), p1 = getPt(geo,f.P1), p2 = getPt(geo,f.P2);
          const G = P((t.A.x+t.B.x+t.C.x)/3,(t.A.y+t.B.y+t.C.y)/3);
          let a0 = ang(V,p1); if(Math.cos(a0+PI/2 - ang(V,G)) < 0) a0 = ang(V,p2);
          S('path',{d:arcD(V, 70, a0, PI), fill:'none', stroke:COL.gold, 'stroke-width':3.5, 'stroke-dasharray':'2 7', 'stroke-linecap':'round'}, L4);
          const m = add(V, mul(dir(a0+PI/2), 92));
          const tx = S('text',{x:m.x, y:m.y+8, 'text-anchor':'middle', 'font-size':24, 'font-weight':800, fill:COL.gold, class:'cn'}, L4); tx.textContent = '180°';
        } else {
          f.pairs.forEach(([v,p,q],j)=>{ const s = sector(getPt(geo,v), getPt(geo,p), getPt(geo,q)); S('path',{d:arcD(getPt(geo,v), 60, s.a0, s.span), fill:'none', stroke:COL.gold, 'stroke-width':4, 'stroke-linecap':'round'}, L4); });
          const tx = S('text',{x:(box[0]+box[2])/2, y:box[1]-8, 'text-anchor':'middle', 'font-size':24, 'font-weight':800, fill:COL.gold}, L4); tx.textContent = f.text + '（同旁内角互补）';
        }
      }
      // 字母
      ['A','B','C'].forEach(k=>vLabel(L4, t, k));
      Object.entries(geo.lbl||{}).forEach(([k,[p,o]])=>{ if(st.step>=1) pLabel(L4, p, k, o); });
      H.update();
      if(opts.onRender) opts.onRender(t, st, geo);
      st.just = false;
    }
    async function go(step){
      const geo = method.build(t); const nSteps = 2 + geo.tr.length;
      step = Math.max(0, Math.min(nSteps, step));
      const prev = st.step; st.step = step; st.just = true;
      if(step === prev+1 && step>=2 && step<=geo.tr.length+1){
        const i = step-2; st.anim = {i, k:0}; st.step = step-1;
        await tween(1100, k=>{ st.anim.k = k; render(); });
        st.anim = null; st.step = step;
      }
      render(); if(opts.onStep) opts.onStep(st.step, nSteps);
    }
    render();
    return { go, next:()=>go(st.step+1), prev:()=>go(st.step-1), get step(){return st.step;}, steps:()=>2+method.build(t).tr.length, t, render };
  }

  /* 证明实验室 */
  function proofLab(root){
    const svg = root.querySelector('svg');
    const lines = [...root.querySelectorAll('.proof .ln')];
    const read = root.querySelector('.pl-read');
    const fig = transferFig(svg, METHODS.A, {
      onStep(s, n){
        lines.forEach(l=>{ const k = +l.dataset.s; l.classList.toggle('show', k<=s); l.classList.toggle('cur', k===s); });
        root.querySelector('.pl-prev').disabled = s===0; root.querySelector('.pl-next').disabled = s===n;
        root.querySelector('.pl-next').innerHTML = s===n ? '证明完成 ✓' : (s===0 ? '开始证明 ▶' : '下一步 ▶');
        if(s===n) root.dispatchEvent(new CustomEvent('proof-done'));
      },
      onRender(t){ const a = angAt(t.A,t.B,t.C), b = angAt(t.B,t.C,t.A), c = angAt(t.C,t.A,t.B);
        read.innerHTML = `<span class="cA">∠A=${fmt(a)}°</span>　<span class="cB">∠B=${fmt(b)}°</span>　<span class="cC">∠C=${fmt(c)}°</span>　和 = <b class="cG">${fmt(a+b+c)}°</b>`; }
    });
    root.querySelector('.pl-next').onclick = ()=>fig.next();
    root.querySelector('.pl-prev').onclick = ()=>fig.prev();
    root.querySelector('.pl-reset').onclick = ()=>fig.go(0);
    fig.go(0);
  }

  /* 方法画廊 */
  function gallery(root){
    const svg = root.querySelector('svg');
    const tabs = root.querySelector('.tabs'); const txt = root.querySelector('.mg-steps');
    const keys = ['C','A','D','S','P','I','O'];
    let fig = null, cur = null;
    tabs.innerHTML = keys.map((k,i)=>`<button data-k="${k}">${'①②③④⑤⑥⑦'[i]} ${METHODS[k].name}</button>`).join('');
    function open(k){
      cur = METHODS[k]; tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.k===k));
      txt.innerHTML = cur.texts.map((s,i)=>`<div class="ln" data-s="${i}">${s}</div>`).join('');
      fig = transferFig(svg, cur, { box:[30,40,680,450], onStep(s,n){
        txt.querySelectorAll('.ln').forEach(l=>{ const k2=+l.dataset.s; l.classList.toggle('show', k2<=s); l.classList.toggle('cur', k2===s); });
        root.querySelector('.mg-next').disabled = s===n; root.querySelector('.mg-prev').disabled = s===0;
        root.querySelector('.mg-tag').textContent = '转化为：' + cur.tag;
      }});
      fig.go(0);
    }
    tabs.onclick = e=>{ const b = e.target.closest('button'); if(b) open(b.dataset.k); };
    root.querySelector('.mg-next').onclick = ()=>fig.next();
    root.querySelector('.mg-prev').onclick = ()=>fig.prev();
    root.querySelector('.mg-play').onclick = async ()=>{ await fig.go(0); for(let i=0;i<fig.steps();i++){ await wait(500); await fig.next(); } };
    open('C');
  }

  /* ======================================================
     3. 定理碑：随意拖动，和始终 180°
     ====================================================== */
  function theorem(root){
    const svg = root.querySelector('svg'); svg.innerHTML = '';
    const t = { A:P(300,90), B:P(80,400), C:P(580,400) };
    const box = [30,40,650,450];
    const L1 = S('g',{}, svg), HL = S('g',{}, svg);
    const bar = root.querySelector('.sum-bar'); const big = root.querySelector('.th-sum');
    const H = makeHandles(svg, HL, t, ['A','B','C'], box, draw);
    function draw(){
      L1.innerHTML = '';
      S('polygon',{points:`${t.A.x},${t.A.y} ${t.B.x},${t.B.y} ${t.C.x},${t.C.y}`, fill:'url(#thg)', stroke:COL.ink, 'stroke-width':3, 'stroke-linejoin':'round'}, L1);
      const vals = {};
      [['A','B','C'],['B','C','A'],['C','A','B']].forEach(([v,p,q])=>{
        const s = sector(t[v],t[p],t[q]); vals[v] = deg(s.span);
        const w = wedge(L1, 46, s.span, COL[v], null, {op:.9}); w.place(t[v], s.a0);
        const m = add(t[v], mul(dir(s.a0+s.span/2), 78));
        const tx = S('text',{x:m.x, y:m.y+8, 'text-anchor':'middle', 'font-size':21, 'font-weight':800, fill:COL[v]}, L1); tx.textContent = fmt(vals[v])+'°';
        vLabel(L1, t, v);
      });
      H.update();
      bar.innerHTML = ['A','B','C'].map(k=>`<div style="flex:${vals[k]};background:${COL[k]}">∠${k}</div>`).join('');
      big.textContent = fmt(vals.A+vals.B+vals.C);
    }
    const defs = S('defs',{}, svg); const lg = S('linearGradient',{id:'thg', x1:0,y1:0,x2:0,y2:1}, defs);
    S('stop',{offset:0,'stop-color':'#7cc4ff','stop-opacity':.22}, lg); S('stop',{offset:1,'stop-color':'#7cc4ff','stop-opacity':.04}, lg);
    svg.insertBefore(defs, svg.firstChild);
    async function morph(to){ const fr = JSON.parse(JSON.stringify(t)); await tween(900, k=>{ ['A','B','C'].forEach(n=>{ t[n] = lerp(fr[n], to[n], k); }); draw(); }); }
    root.querySelectorAll('[data-shape]').forEach(b=>b.onclick = ()=>{
      const s = b.dataset.shape;
      if(s==='rand'){ let to; do{ to = {A:P(120+Math.random()*420, 60+Math.random()*120), B:P(50+Math.random()*200, 320+Math.random()*120), C:P(420+Math.random()*220, 320+Math.random()*120)}; }while(!validTri(to, box)); morph(to); }
      if(s==='right') morph({A:P(120,90), B:P(120,410), C:P(560,410)});
      if(s==='obtuse') morph({A:P(170,300), B:P(60,420), C:P(630,420)});
      if(s==='equi') morph({A:P(340,75), B:P(110,425), C:P(570,425)});
      if(s==='flat') morph({A:P(340,388), B:P(60,410), C:P(630,410)});
    });
    draw();
  }

  /* ======================================================
     4. 例1：角平分线与内角和（可变式）
     ====================================================== */
  function example(root){
    const svg = root.querySelector('svg'); const sb = root.querySelector('.ex-b'), sc = root.querySelector('.ex-c');
    const sol = root.querySelector('.ex-sol'); let shown = 0;
    function geo(B, C){
      const b = P(70,380), c = P(640,380); const a1 = B*PI/180, a2 = C*PI/180;
      // 正弦定理求 A
      const BC = lineLen(b,c); const AB = BC*Math.sin(a2)/Math.sin(a1+a2);
      const A = P(b.x + AB*Math.cos(a1), b.y - AB*Math.sin(a1));
      const AC = lineLen(A,c); const D = lerp(b,c, AB/(AB+AC));
      // 自适应缩放到画布内
      const xs=[A.x,b.x,c.x], ys=[A.y,b.y,c.y];
      const w=Math.max(...xs)-Math.min(...xs), h=Math.max(...ys)-Math.min(...ys);
      const s=Math.min(1, 620/w, 330/h); const cx=(Math.max(...xs)+Math.min(...xs))/2;
      const f=p=>P(360+(p.x-cx)*s, 390+(p.y-380)*s);
      return {A:f(A), B:f(b), C:f(c), D:f(D)};
    }
    function draw(){
      let B = +sb.value, C = +sc.value; if(B+C>160){ C = 160-B; sc.value = C; }
      root.querySelector('.ex-bv').textContent = B+'°'; root.querySelector('.ex-cv').textContent = C+'°';
      const g = geo(B,C); svg.innerHTML = '';
      const sA = 180-B-C, half = sA/2, adb = 180-B-half;
      // 缩放以适应
      const minY = Math.min(g.A.y, 60); const sh = minY<60 ? (60-minY) : 0;
      const L = S('g',{transform:`translate(0 ${sh*0})`}, svg);
      S('polygon',{points:`${g.A.x},${g.A.y} ${g.B.x},${g.B.y} ${g.C.x},${g.C.y}`, fill:'#7cc4ff10', stroke:COL.ink, 'stroke-width':3}, L);
      S('line',{x1:g.A.x,y1:g.A.y,x2:g.D.x,y2:g.D.y, stroke:COL.gold, 'stroke-width':2.5, 'stroke-dasharray':'8 6'}, L);
      const w = (V,p,q,c,r=40)=>{ const s=sector(V,p,q); const x=wedge(L,r,s.span,c,null,{op:.85}); x.place(V,s.a0); return s; };
      w(g.B,g.C,g.A,COL.B); w(g.C,g.A,g.B,COL.C); w(g.A,g.B,g.D,COL.A,46); w(g.A,g.D,g.C,COL.A2,46);
      const sD = sector(g.D,g.A,g.B); S('path',{d:arcD(g.D,34,sD.a0,sD.span), fill:'none', stroke:'#fff', 'stroke-width':3}, L);
      const tl = (p,s,c,off)=>{ const e=S('text',{x:p.x+off.x,y:p.y+off.y,'text-anchor':'middle','font-size':20,'font-weight':800,fill:c},L); e.textContent=s; };
      tl(g.B, B+'°', COL.B, P(62,-10)); tl(g.C, C+'°', COL.C, P(-62,-10));
      const md = add(g.D, mul(dir(sD.a0+sD.span/2), 60)); tl(md, shown>=3? fmt(adb)+'°' : '?', '#fff', P(0,8));
      pLabel(L, g.A, 'A', P(0,-20), {size:26}); pLabel(L, g.B, 'B', P(-22,16), {size:26}); pLabel(L, g.C, 'C', P(22,16), {size:26}); pLabel(L, g.D, 'D', P(0,32), {size:26});
      root.querySelector('.ex-q').innerHTML = `在△ABC中，∠B=<b class="cB">${B}°</b>，∠C=<b class="cC">${C}°</b>，AD是△ABC的角平分线，求∠ADB的度数。`;
      const steps = [
        `解：在△ABC中，∵ ∠B=${B}°，∠C=${C}°，<br>∴ ∠BAC = 180° − ∠B − ∠C = 180° − ${B}° − ${C}° = <b class="cA">${sA}°</b>　<span class="reason">三角形内角和定理</span>`,
        `∵ AD是△ABC的角平分线，<br>∴ ∠BAD = ½∠BAC = <b class="cA">${fmt(half)}°</b>　<span class="reason">角平分线的定义</span>`,
        `在△ABD中，∠ADB = 180° − ∠B − ∠BAD = 180° − ${B}° − ${fmt(half)}° = <b class="cG">${fmt(adb)}°</b>`
      ];
      sol.innerHTML = steps.map((s,i)=>`<div class="ln ${i<shown?'show':''} ${i===shown-1?'cur':''}">${s}</div>`).join('');
    }
    sb.oninput = sc.oninput = draw;
    root.querySelector('.ex-next').onclick = ()=>{ shown = Math.min(3, shown+1); draw(); };
    root.querySelector('.ex-reset').onclick = ()=>{ shown = 0; sb.value = 38; sc.value = 62; draw(); };
    draw();
  }

  /* ======================================================
     5. AAS 证明：叠合动画
     ====================================================== */
  function aas(root){
    const svg = root.querySelector('svg'); svg.innerHTML = '';
    const t1 = {A:P(170,70), B:P(60,300), C:P(300,300)};
    const off = P(330,0);
    const t2 = {A:add(t1.A,off), B:add(t1.B,off), C:add(t1.C,off)}; // D E F
    const L = S('g',{}, svg); const M = S('g',{}, svg);
    let showCF = false, moved = 0;
    function marks(g, t, nm, k){
      S('polygon',{points:`${t.A.x},${t.A.y} ${t.B.x},${t.B.y} ${t.C.x},${t.C.y}`, fill:k?'#3ddbc414':'#7cc4ff10', stroke:COL.ink, 'stroke-width':3, 'stroke-linejoin':'round'}, g);
      const arc = (V,p,q,c,r,n=1)=>{ const s=sector(V,p,q); for(let i=0;i<n;i++) S('path',{d:arcD(V,r+i*7,s.a0,s.span), fill:'none', stroke:c, 'stroke-width':3}, g); };
      arc(t.A,t.B,t.C,COL.A,30); arc(t.B,t.C,t.A,COL.B,30,2);
      if(showCF){ const s=sector(t.C,t.A,t.B); const w=wedge(g,34,s.span,COL.gold,null,{op:.7}); w.place(t.C,s.a0); }
      const m = lerp(t.B,t.C,.5); S('line',{x1:m.x-4,y1:m.y-12,x2:m.x+4,y2:m.y+12, stroke:COL.C, 'stroke-width':4}, g); S('line',{x1:m.x+6,y1:m.y-12,x2:m.x+14,y2:m.y+12, stroke:COL.C, 'stroke-width':4}, g);
      pLabel(g, t.A, nm[0], P(0,-22), {size:28}); pLabel(g, t.B, nm[1], P(-22,14), {size:28}); pLabel(g, t.C, nm[2], P(22,14), {size:28});
    }
    function draw(){ L.innerHTML=''; M.innerHTML=''; marks(L, t1, 'ABC'); const tt = {A:lerp(t2.A,t1.A,moved), B:lerp(t2.B,t1.B,moved), C:lerp(t2.C,t1.C,moved)}; marks(M, tt, 'DEF', 1); M.setAttribute('opacity', 1 - moved*.25); }
    draw();
    root.querySelectorAll('.aas-proof .blank').forEach(b=>b.addEventListener('click', ()=>{
      b.classList.add('show');
      if(b.dataset.k==='cf'){ showCF = true; draw(); }
    }));
    root.querySelector('.aas-fill').onclick = async ()=>{ for(const b of root.querySelectorAll('.aas-proof .blank')){ if(!b.classList.contains('show')){ b.click(); await wait(380); } } };
    root.querySelector('.aas-move').onclick = async ()=>{ const from = moved, to = moved>.5?0:1; await tween(1200, k=>{ moved = from+(to-from)*k; draw(); }); };
    root.querySelector('.aas-reset').onclick = ()=>{ root.querySelectorAll('.aas-proof .blank').forEach(b=>b.classList.remove('show')); showCF=false; moved=0; draw(); };
  }

  /* ASA / AAS 对比 */
  function asaAas(root){
    const svg = root.querySelector('svg');
    function draw(mode){
      svg.innerHTML = '';
      const t = {A:P(160,40), B:P(40,240), C:P(300,240)};
      S('polygon',{points:`${t.A.x},${t.A.y} ${t.B.x},${t.B.y} ${t.C.x},${t.C.y}`, fill:'#7cc4ff10', stroke:COL.ink, 'stroke-width':3}, svg);
      const arc=(V,p,q,c)=>{ const s=sector(V,p,q); const w=wedge(svg,34,s.span,c,null,{op:.85}); w.place(V,s.a0); };
      if(mode==='ASA'){ arc(t.B,t.C,t.A,COL.B); arc(t.C,t.A,t.B,COL.C); S('line',{x1:t.B.x,y1:t.B.y,x2:t.C.x,y2:t.C.y, stroke:COL.gold, 'stroke-width':7, 'stroke-linecap':'round'}, svg); }
      else { arc(t.A,t.B,t.C,COL.A); arc(t.B,t.C,t.A,COL.B); S('line',{x1:t.B.x,y1:t.B.y,x2:t.C.x,y2:t.C.y, stroke:COL.gold, 'stroke-width':7, 'stroke-linecap':'round'}, svg); }
      pLabel(svg,t.A,'A',P(0,-20),{size:26}); pLabel(svg,t.B,'B',P(-20,14),{size:26}); pLabel(svg,t.C,'C',P(20,14),{size:26});
      root.querySelector('.cmp-txt').innerHTML = mode==='ASA' ? '<b class="cG">ASA</b>：相等的边 BC 是两个等角 ∠B、∠C 的<b class="cG">夹边</b>。' : '<b class="cG">AAS</b>：相等的边 BC 是其中一个等角 ∠A 的<b class="cG">对边</b>。';
      root.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on', b.dataset.m===mode));
    }
    root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>draw(b.dataset.m));
    draw('AAS');
  }

  /* ======================================================
     6. 当堂训练（5 题）
     ====================================================== */
  function quizFigs(){
    const f = {};
    const line=(g,a,b,o={})=>S('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:o.c||COL.ink,'stroke-width':o.w||2.6,'stroke-dasharray':o.d||'', 'stroke-linecap':'round'},g);
    const lb=(g,p,s,o)=>pLabel(g,p,s,o,{size:22});
    const rt=(g,V,p,q)=>{ const u=mul(norm(sub(p,V)),12), v=mul(norm(sub(q,V)),12); S('path',{d:`M${V.x+u.x} ${V.y+u.y} L${V.x+u.x+v.x} ${V.y+u.y+v.y} L${V.x+v.x} ${V.y+v.y}`,fill:'none',stroke:COL.ink,'stroke-width':2},g); };
    f[1] = g=>{ const A=P(170,30),B=P(60,300),C=P(280,300),D=lerp(A,B,.5),E=lerp(A,C,.5);
      [[A,B],[B,C],[C,A],[B,E],[C,D]].forEach(([a,b])=>line(g,a,b)); lb(g,A,'A',P(0,-14)); lb(g,B,'B',P(-16,10)); lb(g,C,'C',P(16,10)); lb(g,D,'D',P(-18,0)); lb(g,E,'E',P(18,0)); };
    f[2] = g=>{ const A=P(150,30),B=P(40,300),C=P(300,300);
      const foot=(p,a,b)=>{ const ab=sub(b,a); const k=((p.x-a.x)*ab.x+(p.y-a.y)*ab.y)/(ab.x*ab.x+ab.y*ab.y); return add(a,mul(ab,k)); };
      const D=foot(B,A,C), E=foot(C,A,B);
      const O = (()=>{ const d1=sub(D,B), d2=sub(E,C); const den=d1.x*d2.y-d1.y*d2.x; const s=((C.x-B.x)*d2.y-(C.y-B.y)*d2.x)/den; return add(B,mul(d1,s)); })();
      [[A,B],[B,C],[C,A],[B,D],[C,E]].forEach(([a,b])=>line(g,a,b)); rt(g,D,A,B); rt(g,E,A,C);
      lb(g,A,'A',P(0,-14)); lb(g,B,'B',P(-16,10)); lb(g,C,'C',P(16,10)); lb(g,D,'D',P(18,-4)); lb(g,E,'E',P(-18,-2)); lb(g,O,'O',P(0,-16)); };
    f[3] = g=>{ const A=P(150,30),B=P(70,300),C=P(260,300); const y=180; const Pq=lerp(A,C,(y-A.y)/(C.y-A.y));
      [[A,B],[B,C],[C,A]].forEach(([a,b])=>line(g,a,b)); line(g,P(20,y),P(320,y)); lb(g,P(320,y),'l',P(14,0));
      const s=sector(Pq,P(Pq.x+10,y),A); S('path',{d:arcD(Pq,20,s.a0,s.span),fill:'none',stroke:COL.gold,'stroke-width':2.5},g);
      lb(g,add(Pq,P(22,-24)),'1',P(0,0)); lb(g,A,'A',P(0,-14)); lb(g,B,'B',P(-16,12)); lb(g,C,'C',P(16,12)); };
    f[4] = g=>{ const A=P(150,25),B=P(30,290),C=P(300,290),D=P(150,290),E=lerp(A,C,.42);
      const d1=sub(E,B); const k=(150-B.x)/d1.x; const O=add(B,mul(d1,k));
      [[A,B],[B,C],[C,A],[A,D],[B,E]].forEach(([a,b])=>line(g,a,b));
      const s=sector(O,A,E); S('path',{d:arcD(O,18,s.a0,s.span),fill:'none',stroke:COL.gold,'stroke-width':2.5},g);
      lb(g,add(O,P(8,-26)),'1',P(0,0)); lb(g,A,'A',P(0,-14)); lb(g,B,'B',P(-16,8)); lb(g,C,'C',P(16,8)); lb(g,D,'D',P(0,24)); lb(g,E,'E',P(16,-6)); };
    f[5] = g=>{ const A=P(140,150); const B=add(A,mul(dir(-110*PI/180),150)); const C=add(A,mul(dir(-5*PI/180),150));
      const F=add(A,mul(dir(-110*PI/180),46)); const G=add(F,P(110,-4));
      const E=add(A,mul(dir(-5*PI/180+40*PI/180),160)); const D=add(A,mul(dir(-5*PI/180+130*PI/180),130));
      line(g,A,B); line(g,A,C); line(g,F,G); line(g,A,D); line(g,A,E); line(g,D,E,{d:'6 6'}); rt(g,A,D,E);
      lb(g,A,'A',P(-18,4)); lb(g,B,'B',P(-6,-14)); lb(g,C,'C',P(16,0)); lb(g,F,'F',P(-16,0)); lb(g,G,'G',P(14,-4)); lb(g,D,'D',P(-16,8)); lb(g,E,'E',P(16,8)); };
    return f;
  }
  function quiz(root, onRight){
    const figs = quizFigs();
    root.querySelectorAll('.q').forEach(q=>{
      const n = q.dataset.q; const sv = q.querySelector('svg.qf'); if(sv && figs[n]) figs[n](sv);
      q.querySelectorAll('.opt').forEach(o=>o.onclick = ()=>{
        const right = o.dataset.r === '1'; const fb = q.querySelector('.fb');
        if(right){ o.classList.add('right'); fb.innerHTML = q.dataset.exp; root.querySelector(`.qtabs [data-q="${n}"]`).classList.add('ok'); onRight && onRight(o); }
        else { o.classList.remove('wrong'); void o.offsetWidth; o.classList.add('wrong'); fb.innerHTML = '再想想～ <span class="hint">提示：' + (q.dataset.hint||'') + '</span>'; }
      });
      const rv = q.querySelector('.reveal'); if(rv) rv.onclick = ()=>{ q.querySelectorAll('.blank').forEach(b=>b.classList.add('show')); q.querySelector('.fb').innerHTML = q.dataset.exp; root.querySelector(`.qtabs [data-q="${n}"]`).classList.add('ok'); onRight && onRight(rv); };
    });
    const tabs = root.querySelector('.qtabs');
    tabs.onclick = e=>{ const b = e.target.closest('button'); if(!b) return; tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); root.querySelectorAll('.q').forEach(q=>q.classList.toggle('on', q.dataset.q===b.dataset.q)); };
  }

  /* 讨论计时器 */
  function timer(root){
    const el = root.querySelector('.timer'); let left = 180, iv = null;
    const show = ()=>{ el.textContent = `${String(left/60|0).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`; };
    root.querySelector('.tm-go').onclick = e=>{ if(iv){ clearInterval(iv); iv=null; e.target.textContent='▶ 开始讨论'; return; } e.target.textContent='❚❚ 暂停'; iv = setInterval(()=>{ left--; show(); if(left<=0){ clearInterval(iv); iv=null; el.textContent='时间到！'; } },1000); };
    root.querySelector('.tm-reset').onclick = ()=>{ clearInterval(iv); iv=null; left=180; show(); root.querySelector('.tm-go').textContent='▶ 开始讨论'; };
    show();
  }

  window.Geo = { cutPaste, proofLab, gallery, theorem, example, aas, asaAas, quiz, timer };
})();
