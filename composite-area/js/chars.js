/* =========================================================
   角色：小工程师「小乐」、测量猫「米尺」、后勤主任
   ========================================================= */
(function(){
  const boy = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="54" ry="7" fill="#23324d" opacity=".18"/>
 <g class="bodyg">
  <rect x="78" y="216" width="18" height="40" rx="8" fill="#2f4f8f"/><rect x="104" y="216" width="18" height="40" rx="8" fill="#2f4f8f"/>
  <rect x="72" y="248" width="28" height="12" rx="6" fill="#23324d"/><rect x="100" y="248" width="28" height="12" rx="6" fill="#23324d"/>
  <path d="M62 160 Q100 148 138 160 L140 224 L60 224 Z" fill="#5aa9e6"/>
  <path d="M66 160 L88 158 L92 224 L64 224 Z M134 160 L112 158 L108 224 L136 224 Z" fill="#ffd23f"/>
  <rect x="64" y="190" width="72" height="7" fill="#e8f1ff" opacity=".9"/>
  <rect x="42" y="160" width="20" height="50" rx="10" fill="#5aa9e6" transform="rotate(14 52 162)"/><circle cx="42" cy="210" r="9" fill="#ffd2ad"/>
  <g class="armW"><rect x="138" y="156" width="20" height="50" rx="10" fill="#5aa9e6" transform="rotate(-145 148 160)"/><circle cx="160" cy="118" r="9" fill="#ffd2ad"/>
    <g transform="translate(150 70) rotate(18)"><rect width="16" height="52" rx="6" fill="#dff0ff" stroke="#2f6fed" stroke-width="3"/><path d="M3 10 H13 M3 20 H13 M3 30 H13 M3 40 H13" stroke="#2f6fed" stroke-width="2"/></g></g>
  <g class="head">
   <ellipse cx="100" cy="104" rx="44" ry="46" fill="#ffd2ad"/>
   <path d="M58 98 Q60 66 100 64 Q140 66 142 98 Q126 84 100 86 Q74 84 58 98 Z" fill="#3a2a22"/>
   <g class="eye"><ellipse cx="84" cy="108" rx="6" ry="8" fill="#1d1a2e"/><circle cx="86" cy="105" r="2.4" fill="#fff"/></g>
   <g class="eye"><ellipse cx="116" cy="108" rx="6" ry="8" fill="#1d1a2e"/><circle cx="118" cy="105" r="2.4" fill="#fff"/></g>
   <ellipse cx="72" cy="124" rx="8" ry="5" fill="#ff9a8a" opacity=".55"/><ellipse cx="128" cy="124" rx="8" ry="5" fill="#ff9a8a" opacity=".55"/>
   <path d="M88 130 Q100 142 112 130" stroke="#7a2e1e" stroke-width="3.5" fill="#fff" stroke-linecap="round"/>
   <path d="M50 82 Q100 18 150 82 Z" fill="#ff7a1a"/><rect x="40" y="78" width="120" height="12" rx="6" fill="#e05f00"/><rect x="92" y="36" width="16" height="44" rx="6" fill="#ff9d52"/>
  </g>
 </g>
</svg>`;

  const cat = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="56" ry="7" fill="#23324d" opacity=".18"/>
 <g class="bodyg">
  <g class="tail"><path d="M134 222 C176 222 186 178 166 152 C162 172 156 192 130 204 Z" fill="#f2a65a"/><path d="M166 152 C172 160 174 170 170 178 L160 170 Z" fill="#5a3a24"/></g>
  <ellipse cx="100" cy="210" rx="44" ry="42" fill="#f2a65a"/>
  <ellipse cx="100" cy="220" rx="26" ry="28" fill="#fff4e6"/>
  <path d="M74 186 Q80 196 74 206 M126 186 Q120 196 126 206" stroke="#c97a35" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="80" cy="252" rx="16" ry="9" fill="#fff4e6"/><ellipse cx="120" cy="252" rx="16" ry="9" fill="#fff4e6"/>
  <g class="armW"><rect x="128" y="178" width="18" height="40" rx="9" fill="#f2a65a" transform="rotate(-120 137 182)"/>
   <g transform="translate(150 150)"><rect x="-14" y="-14" width="28" height="28" rx="8" fill="#ffc533" stroke="#23324d" stroke-width="3"/><circle r="6" fill="#23324d"/>
    <g class="tape-m"><rect x="14" y="-4" width="40" height="8" fill="#ffe27a" stroke="#c99a00" stroke-width="1.5"/><path d="M20 -4 v4 M26 -4 v4 M32 -4 v6 M38 -4 v4 M44 -4 v4 M50 -4 v6" stroke="#23324d" stroke-width="1.5"/></g></g></g>
  <g class="head">
   <path d="M52 78 L48 28 L88 56 Z" fill="#f2a65a"/><path d="M58 70 L56 40 L80 58 Z" fill="#ffb8c6"/>
   <path d="M148 78 L152 28 L112 56 Z" fill="#f2a65a"/><path d="M142 70 L144 40 L120 58 Z" fill="#ffb8c6"/>
   <ellipse cx="100" cy="104" rx="56" ry="48" fill="#f2a65a"/>
   <path d="M88 62 Q92 74 88 84 M100 58 Q100 72 100 84 M112 62 Q108 74 112 84" stroke="#c97a35" stroke-width="5" fill="none" stroke-linecap="round"/>
   <ellipse cx="100" cy="124" rx="30" ry="20" fill="#fff4e6"/>
   <g class="eye"><ellipse cx="78" cy="104" rx="8" ry="10" fill="#1d1a2e"/><circle cx="80" cy="100" r="3" fill="#fff"/></g>
   <g class="eye"><ellipse cx="122" cy="104" rx="8" ry="10" fill="#1d1a2e"/><circle cx="124" cy="100" r="3" fill="#fff"/></g>
   <path d="M94 118 L106 118 L100 125 Z" fill="#ff7b9c"/>
   <path d="M100 125 Q92 134 86 128 M100 125 Q108 134 114 128" stroke="#5a3a24" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M60 120 L36 116 M60 128 L36 132 M140 120 L164 116 M140 128 L164 132" stroke="#5a3a24" stroke-width="2.5" stroke-linecap="round"/>
   <rect x="62" y="80" width="30" height="20" rx="8" fill="none" stroke="#23324d" stroke-width="3"/><rect x="108" y="80" width="30" height="20" rx="8" fill="none" stroke="#23324d" stroke-width="3"/><path d="M92 90 H108" stroke="#23324d" stroke-width="3"/>
  </g>
 </g>
</svg>`;

  const chief = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="52" ry="7" fill="#23324d" opacity=".18"/>
 <g class="bodyg">
  <rect x="80" y="206" width="18" height="52" rx="8" fill="#3c4a66"/><rect x="102" y="206" width="18" height="52" rx="8" fill="#3c4a66"/>
  <rect x="74" y="250" width="28" height="11" rx="5" fill="#1d2436"/><rect x="100" y="250" width="28" height="11" rx="5" fill="#1d2436"/>
  <path d="M60 148 Q100 136 140 148 L144 214 L56 214 Z" fill="#5c6b8a"/>
  <path d="M88 142 L100 170 L112 142 Z" fill="#fff"/><path d="M96 150 L104 150 L102 186 L100 192 L98 186 Z" fill="#e23b3b"/>
  <rect x="40" y="148" width="20" height="54" rx="10" fill="#5c6b8a" transform="rotate(10 50 150)"/>
  <g class="armW"><rect x="140" y="146" width="20" height="50" rx="10" fill="#5c6b8a" transform="rotate(-38 150 150)"/>
   <g transform="translate(112 166) rotate(-8)"><rect width="44" height="56" rx="5" fill="#b07a46"/><rect x="5" y="9" width="34" height="43" fill="#fff"/><rect x="14" y="2" width="16" height="9" rx="3" fill="#9aa3b5"/><path d="M10 20 H34 M10 28 H34 M10 36 H28" stroke="#2f6fed" stroke-width="2.5"/></g>
   <circle cx="132" cy="196" r="9" fill="#f6c9a4"/></g>
  <g class="head">
   <ellipse cx="100" cy="92" rx="40" ry="44" fill="#f6c9a4"/>
   <path d="M60 86 Q58 46 100 44 Q144 46 140 86 Q132 64 100 66 Q70 66 60 86 Z" fill="#2c2a2e"/>
   <g class="eye"><circle cx="84" cy="96" r="4.5" fill="#1d1a2e"/></g><g class="eye"><circle cx="116" cy="96" r="4.5" fill="#1d1a2e"/></g>
   <rect x="70" y="86" width="26" height="18" rx="6" fill="none" stroke="#23324d" stroke-width="3"/><rect x="104" y="86" width="26" height="18" rx="6" fill="none" stroke="#23324d" stroke-width="3"/><path d="M96 94 H104" stroke="#23324d" stroke-width="3"/>
   <path d="M88 116 Q100 126 112 116" stroke="#8a3b2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>
 </g>
</svg>`;

  const MAKERS = { boy, cat, chief };
  const render = s => s.replace(/\*(.+?)\*/g,'<b>$1</b>');
  window.Chars = {
    mount(root=document){
      root.querySelectorAll('.char[data-char]').forEach(el=>{
        if(el.dataset.mounted) return; el.dataset.mounted = 1;
        el.innerHTML = `<div class="wrap"><div class="bubble"></div>${MAKERS[el.dataset.char]()}</div>`;
        el.querySelector('.bubble').dataset.full = el.dataset.say || '';
      });
    },
    speak(slide){
      slide.querySelectorAll('.char').forEach((el,i)=>{
        const b = el.querySelector('.bubble'); if(!b) return;
        clearTimeout(b._t); clearInterval(b._iv); b.classList.remove('show'); b.innerHTML = '';
        if(!b.dataset.full) return;
        const delay = (parseFloat(el.style.getPropertyValue('--d'))||.5)*1000 + 1000 + i*600;
        b._t = setTimeout(()=>{ b.classList.add('show'); const full = b.dataset.full; let n = 0;
          b._iv = setInterval(()=>{ n++; b.innerHTML = render(full.slice(0,n)).replace(/\*[^*]*$/,''); if(n>=full.length) clearInterval(b._iv); }, 36); }, delay);
      });
    },
    say(el, text){ const b = el.querySelector('.bubble'); if(!b) return; clearInterval(b._iv); clearTimeout(b._t); b.dataset.full = text; b.classList.add('show'); b.innerHTML = render(text); },
    mood(el, cls, ms=1800){ el.classList.add(cls); setTimeout(()=>el.classList.remove(cls), ms); }
  };
})();
