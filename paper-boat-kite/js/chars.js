/* =========================================================
   角色：森林小精灵「乐乐」、小熊、松鼠
   ========================================================= */
(function(){
  const lele = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="50" ry="7" fill="#4a3426" opacity=".2"/>
 <g class="bodyg">
  <rect x="82" y="214" width="16" height="40" rx="7" fill="#f3c7a1"/><rect x="102" y="214" width="16" height="40" rx="7" fill="#f3c7a1"/>
  <path d="M74 250 q10 -8 26 0 v10 h-28z M100 250 q10 -8 26 0 v10 h-28z" fill="#6b4a2b"/>
  <path d="M64 156 Q100 146 136 156 L146 222 L132 214 L122 226 L110 214 L100 228 L90 214 L78 226 L68 214 L54 222 Z" fill="#5f9e48"/>
  <path d="M88 156 L100 178 L112 156" stroke="#3f7030" stroke-width="3" fill="none"/>
  <path d="M64 196 H136" stroke="#8a5a32" stroke-width="6"/>
  <rect x="42" y="158" width="18" height="48" rx="9" fill="#f3c7a1" transform="rotate(16 52 160)"/><rect x="38" y="190" width="16" height="8" rx="3" fill="#5f9e48" transform="rotate(16 46 194)"/>
  <g class="armW"><rect x="138" y="154" width="18" height="50" rx="9" fill="#f3c7a1" transform="rotate(-140 147 158)"/><circle cx="160" cy="118" r="9" fill="#f3c7a1"/></g>
  <g class="head">
   <path d="M54 104 L26 86 L58 118 Z M146 104 L174 86 L142 118 Z" fill="#f3c7a1"/>
   <ellipse cx="100" cy="106" rx="46" ry="46" fill="#f8d4b2"/>
   <path d="M54 100 Q54 60 100 58 Q148 60 146 100 Q138 80 120 82 Q112 72 100 80 Q84 70 76 84 Q60 82 54 100 Z" fill="#7a4a2a"/>
   <g class="eye"><ellipse cx="82" cy="110" rx="8" ry="10" fill="#2a5aa8"/><circle cx="82" cy="110" r="4.5" fill="#152a4a"/><circle cx="85" cy="106" r="2.6" fill="#fff"/></g>
   <g class="eye"><ellipse cx="118" cy="110" rx="8" ry="10" fill="#2a5aa8"/><circle cx="118" cy="110" r="4.5" fill="#152a4a"/><circle cx="121" cy="106" r="2.6" fill="#fff"/></g>
   <ellipse cx="70" cy="126" rx="8" ry="5" fill="#ff9a8a" opacity=".55"/><ellipse cx="130" cy="126" rx="8" ry="5" fill="#ff9a8a" opacity=".55"/>
   <path d="M86 130 Q100 146 114 130 Z" fill="#fff" stroke="#8a3a24" stroke-width="3" stroke-linejoin="round"/>
   <path d="M56 80 Q100 56 144 80" stroke="#7a5a2a" stroke-width="5" fill="none"/>
   <g fill="#6fae4e" stroke="#3f7030" stroke-width="2">
    <path d="M60 80 q-14 -16 4 -24 q10 10 -4 24z"/><path d="M78 68 q-6 -22 14 -22 q4 16 -14 22z"/><path d="M100 64 q4 -22 22 -14 q-6 16 -22 14z"/>
    <path d="M120 68 q16 -16 26 2 q-14 10 -26 -2z"/><path d="M140 82 q20 -6 20 12 q-16 4 -20 -12z"/><path d="M90 66 q-10 -14 -2 -24 q12 8 2 24z"/>
   </g>
  </g>
 </g>
</svg>`;

  const bear = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="58" ry="7" fill="#4a3426" opacity=".2"/>
 <g class="bodyg">
  <ellipse cx="74" cy="248" rx="20" ry="13" fill="#7a4e30"/><ellipse cx="126" cy="248" rx="20" ry="13" fill="#7a4e30"/>
  <ellipse cx="100" cy="200" rx="56" ry="54" fill="#8a5a3b"/>
  <ellipse cx="100" cy="210" rx="34" ry="36" fill="#d9b48a"/>
  <path d="M60 178 Q100 196 140 178 L136 214 Q100 230 64 214 Z" fill="#c4413a" opacity=".9"/>
  <ellipse cx="48" cy="196" rx="14" ry="26" fill="#8a5a3b" transform="rotate(20 48 196)"/>
  <g class="armW"><ellipse cx="152" cy="190" rx="14" ry="26" fill="#8a5a3b" transform="rotate(-30 152 190)"/></g>
  <g class="head">
   <circle cx="56" cy="62" r="20" fill="#8a5a3b"/><circle cx="56" cy="62" r="10" fill="#d9b48a"/>
   <circle cx="144" cy="62" r="20" fill="#8a5a3b"/><circle cx="144" cy="62" r="10" fill="#d9b48a"/>
   <ellipse cx="100" cy="104" rx="56" ry="50" fill="#8a5a3b"/>
   <ellipse cx="100" cy="124" rx="26" ry="20" fill="#d9b48a"/>
   <g class="eye"><ellipse cx="78" cy="100" rx="7" ry="9" fill="#1d1a17"/><circle cx="80" cy="97" r="2.6" fill="#fff"/></g>
   <g class="eye"><ellipse cx="122" cy="100" rx="7" ry="9" fill="#1d1a17"/><circle cx="124" cy="97" r="2.6" fill="#fff"/></g>
   <ellipse cx="100" cy="116" rx="10" ry="7" fill="#2a1c14"/>
   <path class="mouth" d="M90 130 Q100 140 110 130" stroke="#2a1c14" stroke-width="3.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="66" cy="122" rx="9" ry="5" fill="#ff8a7a" opacity=".45"/><ellipse cx="134" cy="122" rx="9" ry="5" fill="#ff8a7a" opacity=".45"/>
  </g>
 </g>
</svg>`;

  const squirrel = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="52" ry="7" fill="#4a3426" opacity=".2"/>
 <g class="bodyg">
  <g class="tail"><path d="M128 238 C190 236 196 150 160 100 C150 82 128 84 132 104 C150 140 160 180 124 214 Z" fill="#c8662c"/><path d="M150 110 C168 140 172 180 148 214" stroke="#e8954f" stroke-width="10" fill="none" stroke-linecap="round"/></g>
  <ellipse cx="82" cy="250" rx="16" ry="9" fill="#b85a26"/><ellipse cx="116" cy="250" rx="16" ry="9" fill="#b85a26"/>
  <ellipse cx="98" cy="206" rx="40" ry="46" fill="#e07a35"/>
  <ellipse cx="98" cy="214" rx="24" ry="32" fill="#fbe3c4"/>
  <g class="armW"><ellipse cx="122" cy="186" rx="10" ry="18" fill="#e07a35" transform="rotate(-40 122 186)"/></g>
  <ellipse cx="74" cy="186" rx="10" ry="18" fill="#e07a35" transform="rotate(30 74 186)"/>
  <g transform="translate(90 186)"><ellipse rx="12" ry="14" fill="#8b5a2b"/><path d="M-12 -4 Q0 -18 12 -4" fill="#6b4220"/></g>
  <g class="head">
   <path d="M62 74 L58 34 L88 62 Z M134 74 L140 34 L110 62 Z" fill="#e07a35"/><path d="M66 68 L64 46 L80 62 Z M130 68 L134 46 L116 62 Z" fill="#ffc7a6"/>
   <ellipse cx="98" cy="108" rx="44" ry="42" fill="#e07a35"/>
   <ellipse cx="98" cy="128" rx="26" ry="18" fill="#fbe3c4"/>
   <g class="eye"><ellipse cx="80" cy="104" rx="8" ry="10" fill="#1d1a17"/><circle cx="82" cy="100" r="3" fill="#fff"/></g>
   <g class="eye"><ellipse cx="116" cy="104" rx="8" ry="10" fill="#1d1a17"/><circle cx="118" cy="100" r="3" fill="#fff"/></g>
   <ellipse cx="98" cy="120" rx="6" ry="4.5" fill="#5a2a14"/>
   <path class="mouth" d="M90 130 Q98 138 106 130" stroke="#5a2a14" stroke-width="3" fill="none" stroke-linecap="round"/>
   <ellipse cx="68" cy="124" rx="7" ry="4" fill="#ff8a7a" opacity=".5"/><ellipse cx="128" cy="124" rx="7" ry="4" fill="#ff8a7a" opacity=".5"/>
  </g>
 </g>
</svg>`;

  const MAKERS = { lele, bear, squirrel };
  const render = t => t.replace(/\*([^*]+)\*/g,'<b>$1</b>');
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
        b.dataset.full = el.dataset.say || '';
        if(!b.dataset.full) return;
        const delay = (parseFloat(el.style.getPropertyValue('--d'))||.5)*1000 + 1000 + i*700;
        b._t = setTimeout(()=>{ b.classList.add('show'); const full = b.dataset.full; let n = 0;
          b._iv = setInterval(()=>{ n++; b.innerHTML = render(full.slice(0,n)).replace(/\*[^*]*$/,''); if(n>=full.length) clearInterval(b._iv); }, 40); }, delay);
      });
    },
    say(el, text){ const b = el.querySelector('.bubble'); if(!b) return; clearInterval(b._iv); clearTimeout(b._t); b.dataset.full = text; b.classList.add('show'); b.innerHTML = render(text); },
    mood(el, cls, ms=1800){ el.classList.add(cls); if(ms) setTimeout(()=>el.classList.remove(cls), ms); }
  };
})();
