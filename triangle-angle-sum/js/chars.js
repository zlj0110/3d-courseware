/* =========================================================
   卡通角色：小狐狸「π仔」(导览员)、熊猫工程师「阿直」、学生「小琪」
   用法：<div class="char wave" data-char="fox" data-say="..." style="left:..;top:.."></div>
   ========================================================= */
(function(){
  const fox = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="58" ry="7" fill="#000" opacity=".25"/>
 <g class="bodyg">
  <g class="tail"><path d="M128 205 C175 200 196 160 178 128 C170 150 150 168 122 178 Z" fill="#f08a2c"/><path d="M178 128 C190 150 186 170 172 182 C176 162 172 146 166 138 Z" fill="#fff4e6"/></g>
  <rect class="legL" x="78" y="222" width="18" height="34" rx="9" fill="#5a3418"/>
  <rect class="legR" x="104" y="222" width="18" height="34" rx="9" fill="#5a3418"/>
  <path d="M62 170 Q100 140 138 170 L136 228 Q100 242 64 228 Z" fill="#f59a3c"/>
  <ellipse cx="100" cy="200" rx="24" ry="28" fill="#fff4e6"/>
  <rect x="44" y="168" width="18" height="46" rx="9" fill="#f59a3c" transform="rotate(14 53 170)"/>
  <g class="armW"><rect x="138" y="160" width="18" height="48" rx="9" fill="#f59a3c" transform="rotate(-150 147 166)"/><circle cx="158" cy="122" r="10" fill="#fff4e6"/></g>
  <g class="head">
   <path d="M52 78 L40 22 L84 56 Z" fill="#f08a2c"/><path d="M56 70 L50 36 L76 56 Z" fill="#5a3418"/>
   <path d="M148 78 L160 22 L116 56 Z" fill="#f08a2c"/><path d="M144 70 L150 36 L124 56 Z" fill="#5a3418"/>
   <ellipse cx="100" cy="100" rx="58" ry="50" fill="#f59a3c"/>
   <path d="M44 108 Q70 150 100 150 Q130 150 156 108 Q140 128 100 128 Q60 128 44 108 Z" fill="#fff4e6"/>
   <g class="eye"><ellipse cx="78" cy="96" rx="7.5" ry="10" fill="#1d1a2e"/><circle cx="80" cy="92" r="3" fill="#fff"/></g>
   <g class="eye"><ellipse cx="122" cy="96" rx="7.5" ry="10" fill="#1d1a2e"/><circle cx="124" cy="92" r="3" fill="#fff"/></g>
   <ellipse cx="66" cy="114" rx="8" ry="5" fill="#ff7a7a" opacity=".55"/><ellipse cx="134" cy="114" rx="8" ry="5" fill="#ff7a7a" opacity=".55"/>
   <ellipse cx="100" cy="118" rx="7" ry="5" fill="#1d1a2e"/>
   <path d="M90 128 Q100 138 110 128" stroke="#1d1a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M48 70 Q100 18 152 70 Z" fill="#ffc83d"/><rect x="38" y="66" width="124" height="10" rx="5" fill="#f0a91e"/>
   <text x="100" y="62" text-anchor="middle" font-size="26" font-weight="900" fill="#7a4a00" font-family="Times New Roman" font-style="italic">π</text>
  </g>
 </g>
</svg>`;

  const panda = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="60" ry="7" fill="#000" opacity=".25"/>
 <g class="bodyg">
  <rect class="legL" x="72" y="222" width="24" height="34" rx="11" fill="#222"/>
  <rect class="legR" x="104" y="222" width="24" height="34" rx="11" fill="#222"/>
  <ellipse cx="100" cy="196" rx="48" ry="46" fill="#f8f8f8"/>
  <path d="M60 182 Q100 172 140 182 L140 226 Q100 244 60 226 Z" fill="#3a7bd5"/>
  <rect x="80" y="160" width="9" height="30" fill="#3a7bd5"/><rect x="111" y="160" width="9" height="30" fill="#3a7bd5"/>
  <rect x="88" y="196" width="24" height="16" rx="3" fill="#2a5fae"/>
  <rect x="38" y="168" width="22" height="48" rx="11" fill="#222" transform="rotate(16 49 170)"/>
  <g class="armW"><rect x="140" y="164" width="22" height="46" rx="11" fill="#222" transform="rotate(-130 151 168)"/>
    <g transform="translate(150 98) rotate(-12)"><path d="M0 0 L54 0 L0 -44 Z" fill="#ffd27a" stroke="#b0801c" stroke-width="3"/><path d="M12 -6 L30 -6 L12 -21 Z" fill="#0d1a3d"/></g></g>
  <g class="head">
   <circle cx="52" cy="52" r="20" fill="#222"/><circle cx="148" cy="52" r="20" fill="#222"/>
   <ellipse cx="100" cy="100" rx="60" ry="54" fill="#fff"/>
   <ellipse cx="76" cy="100" rx="17" ry="21" fill="#222" transform="rotate(-24 76 100)"/>
   <ellipse cx="124" cy="100" rx="17" ry="21" fill="#222" transform="rotate(24 124 100)"/>
   <g class="eye"><circle cx="78" cy="98" r="7" fill="#fff"/><circle cx="79" cy="98" r="3.6" fill="#111"/></g>
   <g class="eye"><circle cx="122" cy="98" r="7" fill="#fff"/><circle cx="121" cy="98" r="3.6" fill="#111"/></g>
   <ellipse cx="100" cy="122" rx="9" ry="6" fill="#222"/>
   <path d="M90 134 Q100 142 110 134" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
   <ellipse cx="62" cy="124" rx="9" ry="5" fill="#ff9aa2" opacity=".6"/><ellipse cx="138" cy="124" rx="9" ry="5" fill="#ff9aa2" opacity=".6"/>
   <path d="M42 64 Q100 6 158 64 Z" fill="#ff9f1c"/><rect x="34" y="60" width="132" height="11" rx="5.5" fill="#e07f00"/><rect x="94" y="22" width="12" height="40" rx="5" fill="#ffc15e"/>
  </g>
 </g>
</svg>`;

  const girl = () => `
<svg viewBox="0 0 200 270">
 <ellipse cx="100" cy="262" rx="52" ry="7" fill="#000" opacity=".25"/>
 <g class="bodyg">
  <rect class="legL" x="82" y="218" width="14" height="40" rx="7" fill="#ffd9b8"/>
  <rect class="legR" x="104" y="218" width="14" height="40" rx="7" fill="#ffd9b8"/>
  <rect x="78" y="250" width="22" height="10" rx="5" fill="#333"/><rect x="100" y="250" width="22" height="10" rx="5" fill="#333"/>
  <path d="M100 30 C150 30 158 80 150 120 L170 190 Q160 196 146 186 L138 120 Z" fill="#2d1f2f"/>
  <path d="M68 158 L132 158 L148 226 L52 226 Z" fill="#2f4f9e"/>
  <path d="M70 150 Q100 140 130 150 L132 190 L68 190 Z" fill="#fff"/>
  <path d="M92 150 L100 168 L108 150 Z" fill="#e84a5f"/>
  <rect x="48" y="152" width="16" height="50" rx="8" fill="#fff" transform="rotate(14 56 154)"/><circle cx="46" cy="204" r="8" fill="#ffd9b8"/>
  <g class="armW"><rect x="136" y="150" width="16" height="48" rx="8" fill="#fff" transform="rotate(-140 144 154)"/><circle cx="154" cy="116" r="8" fill="#ffd9b8"/></g>
  <rect x="30" y="180" width="40" height="30" rx="3" fill="#ff8c42" transform="rotate(-10 50 195)"/><rect x="33" y="183" width="34" height="24" rx="2" fill="#fff4e6" transform="rotate(-10 50 195)"/>
  <g class="head">
   <circle cx="100" cy="98" r="50" fill="#2d1f2f"/>
   <ellipse cx="100" cy="108" rx="42" ry="44" fill="#ffd9b8"/>
   <path d="M56 96 Q70 50 104 56 Q138 54 146 98 Q130 70 100 74 Q74 72 56 96 Z" fill="#2d1f2f"/>
   <circle cx="146" cy="62" r="8" fill="#e84a5f"/>
   <g class="eye"><ellipse cx="84" cy="108" rx="6" ry="8" fill="#1d1a2e"/><circle cx="86" cy="105" r="2.4" fill="#fff"/></g>
   <g class="eye"><ellipse cx="116" cy="108" rx="6" ry="8" fill="#1d1a2e"/><circle cx="118" cy="105" r="2.4" fill="#fff"/></g>
   <ellipse cx="72" cy="124" rx="8" ry="5" fill="#ff8a8a" opacity=".5"/><ellipse cx="128" cy="124" rx="8" ry="5" fill="#ff8a8a" opacity=".5"/>
   <path d="M90 130 Q100 140 110 130" stroke="#c0392b" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
 </g>
</svg>`;

  const MAKERS = { fox, panda, girl };
  window.Chars = {
    mount(root=document){
      root.querySelectorAll('.char[data-char]').forEach(el=>{
        if(el.dataset.mounted) return; el.dataset.mounted = 1;
        const say = el.dataset.say || '';
        el.innerHTML = `<div class="wrap"><div class="bubble"></div>${MAKERS[el.dataset.char]()}</div>`;
        el.querySelector('.bubble').dataset.full = say;
      });
    },
    // 在幻灯片激活时让角色“说话”（打字机效果）
    speak(slide){
      slide.querySelectorAll('.char').forEach((el,i)=>{
        const b = el.querySelector('.bubble'); if(!b || !b.dataset.full) return;
        clearTimeout(b._t); clearInterval(b._iv); b.classList.remove('show'); b.innerHTML = '';
        const delay = (parseFloat(getComputedStyle(el).getPropertyValue('--d'))||.5)*1000 + 1100 + i*500;
        b._t = setTimeout(()=>{
          b.classList.add('show');
          const full = b.dataset.full; let n = 0;
          b._iv = setInterval(()=>{ n++; b.innerHTML = full.slice(0,n).replace(/\*(.+?)\*/g,'<b>$1</b>').replace(/\*[^*]*$/,''); if(n>=full.length) clearInterval(b._iv); }, 38);
        }, delay);
      });
    },
    say(el, text){ const b = el.querySelector('.bubble'); if(!b) return; clearInterval(b._iv); b.dataset.full = text; b.classList.add('show'); b.innerHTML = text.replace(/\*(.+?)\*/g,'<b>$1</b>'); },
    mood(el, cls, ms=1600){ el.classList.add(cls); setTimeout(()=>el.classList.remove(cls), ms); }
  };
})();
