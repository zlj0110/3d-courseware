// Classroom reading size. The stage, canvas and gesture coordinates stay in pixels.
(() => {
  'use strict';
  const key = 'wbyx.classroom.textPercent';
  const html = document.documentElement;
  const panel = document.createElement('div');
  panel.id = 'type-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-labelledby', 'type-label');
  panel.innerHTML = `
    <div class="type-heading">
      <label for="type-size" id="type-label">课堂字号</label>
      <output for="type-size">100%</output>
      <button type="button" class="type-close" aria-label="关闭字号设置">×</button>
    </div>
    <div class="type-track">
      <button type="button" data-delta="-5" aria-label="缩小字号">−</button>
      <input id="type-size" type="range" min="100" max="160" step="5" value="100">
      <button type="button" data-delta="5" aria-label="放大字号">＋</button>
    </div>
    <div class="type-presets">
      <button type="button" data-size="100">原始</button>
      <button type="button" data-size="130">大字</button>
      <button type="button" data-size="160">超大</button>
    </div>`;
  document.body.append(panel);
  const range = panel.querySelector('input');
  const output = panel.querySelector('output');
  const presets = panel.querySelectorAll('[data-size]');
  const toggler = '[data-type-toggle]';
  let anchor;

  function setSize(percent, save = false) {
    range.value = Number.isFinite(percent) ? percent : 100;
    const size = range.valueAsNumber;
    html.style.setProperty('--cw-scale', size / 100);
    html.toggleAttribute('data-large-type', size > 100);
    output.value = size + '%';
    range.setAttribute('aria-valuetext', output.value);
    range.style.setProperty('--filled', (size - 100) / 60 * 100 + '%');
    for (const b of presets) b.setAttribute('aria-pressed', +b.dataset.size === size);
    panel.querySelector('[data-delta="-5"]').disabled = size === 100;
    panel.querySelector('[data-delta="5"]').disabled = size === 160;
    if (save) {
      try { localStorage.setItem(key, String(size)); } catch { /* Local files may block storage. */ }
    }
  }
  let saved;
  try { saved = Number(localStorage.getItem(key)); } catch {}
  setSize(saved);
  window.addEventListener('storage', e => {
    if (e.key === key) setSize(Number(e.newValue));
  });

  // The English toolbar assigns icons before DOMContentLoaded. The PK toolbar
  // creates its own toggle each time it changes between the race and word book.
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('#nav, header .tools');
    if (nav) nav.insertAdjacentHTML('afterbegin',
      '<button type="button" data-type-toggle aria-label="调整字号" title="调整字号" aria-expanded="false" aria-controls="type-panel">字号</button>');
  });
  function close(restoreFocus = false) {
    panel.hidden = true;
    if (anchor) {
      anchor.setAttribute('aria-expanded', 'false');
      if (restoreFocus) anchor.focus({preventScroll:true});
      anchor = null;
    }
  }
  function position() {
    if (!anchor) return;
    const box = anchor.getBoundingClientRect();
    if (!box.width) return close();
    const x = box.left + box.width / 2 - panel.offsetWidth / 2;
    const y = box.top + box.height / 2 < innerHeight / 2
      ? box.bottom + 10 : box.top - panel.offsetHeight - 10;
    panel.style.left = Math.max(8, Math.min(x, innerWidth - panel.offsetWidth - 8)) + 'px';
    panel.style.top = Math.max(8, Math.min(y, innerHeight - panel.offsetHeight - 8)) + 'px';
  }
  document.addEventListener('click', e => {
    const button = e.target.closest(toggler);
    if (!button) return;
    e.stopPropagation();
    if (button === anchor) return close();
    close();
    anchor = button;
    anchor.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    position();
    range.focus({preventScroll:true});
  }, true);
  function outside(e) {
    if (anchor && !panel.contains(e.target) && !e.target.closest(toggler)) close();
  }
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside);
  window.addEventListener('resize', position);
  window.addEventListener('hashchange', () => close());
  document.addEventListener('fullscreenchange', () => close());
  panel.addEventListener('click', e => {
    e.stopPropagation();
    const button = e.target.closest('button');
    if (!button) return;
    if (button.classList.contains('type-close')) return close(true);
    setSize(button.dataset.size ? +button.dataset.size : range.valueAsNumber + +button.dataset.delta, true);
    range.focus({preventScroll:true});
  });
  range.addEventListener('input', e => {
    e.stopPropagation();
    setSize(range.valueAsNumber, true);
  });
  // Keep the native range keyboard controls separate from slide and game keys.
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') close(true);
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest(toggler) && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });
  panel.addEventListener('wheel', e => e.stopPropagation(), {passive:true});
})();
