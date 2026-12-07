/* Photo viewer shared by the home page and the Selects. Needs frames.js.
   Signature: a photograph exposes at the speed of its real shutter. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dlg = document.createElement('dialog');
  dlg.className = 'viewer';
  dlg.setAttribute('aria-label', 'Photo viewer');
  dlg.innerHTML = `
    <div class="viewer-inner">
      <img class="viewer-img" alt="" />
      <div class="viewer-bar">
        <span class="viewer-cap"></span>
        <div class="viewer-meta">
          <span class="viewer-gauge" aria-hidden="true"><i></i></span>
          <span class="readout" aria-label="Camera settings"></span>
        </div>
        <div class="viewer-btns">
          <button type="button" data-v="prev">Previous</button>
          <button type="button" data-v="next">Next</button>
          <button type="button" data-v="close">Close</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(dlg);
  const img = dlg.querySelector('.viewer-img');
  const cap = dlg.querySelector('.viewer-cap');
  const ro = dlg.querySelector('.readout');

  let list = [], cur = 0, opener = null;
  const collect = () => Array.from(document.querySelectorAll('[data-frame]'));

  function show(i) {
    list = collect();
    if (!list.length) return;
    cur = (i + list.length) % list.length;
    const el = list[cur];
    const f = window.Frames && Frames.find(el.currentSrc || el.src);
    img.classList.remove('exposing'); dlg.classList.remove('is-exposing');
    img.alt = el.alt;
    img.src = f ? f.l : (el.currentSrc || el.src);
    const fc = el.closest('figure')?.querySelector('figcaption');
    cap.textContent = el.dataset.caption || (fc && fc.firstChild ? fc.firstChild.textContent.trim() : '');
    ro.innerHTML = f && f.x ? f.x.map(v => '<span>' + v + '</span>').join('') : '';
    const ms = f && f.t ? Frames.exposeMs(f.t) : 500;
    dlg.style.setProperty('--expose', ms + 'ms');
    const go = () => { void img.offsetWidth; img.classList.add('exposing'); dlg.classList.add('is-exposing'); };
    if (img.complete && img.naturalWidth) go(); else img.onload = go;
    if (!dlg.open) dlg.showModal();
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-frame]');
    if (el) { opener = el; show(collect().indexOf(el)); }
  });
  document.addEventListener('keydown', e => {
    const el = e.target.closest && e.target.closest('[data-frame]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); opener = el; show(collect().indexOf(el)); }
  });
  dlg.addEventListener('click', e => {
    const v = e.target.closest('[data-v]')?.dataset.v;
    if (v === 'prev') show(cur - 1);
    else if (v === 'next') show(cur + 1);
    else if (v === 'close' || e.target === dlg || e.target.classList.contains('viewer-inner')) dlg.close();
  });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  dlg.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); });
})();
