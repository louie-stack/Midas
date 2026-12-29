/* The film on the homepage. It arrives playing, silent, and freezes on "Who wins?". Pressing play carries on from that
   exact frame with sound. Chapters let you jump; at the end it hands over to the same trade in the ticket below. */
(() => {
  const $ = s => document.querySelector(s), box = $('#film'), v = $('#filmV'), bar = $('#filmBar'), segs = [...document.querySelectorAll('#filmBar [data-t]')];
  if (!v) return;
  const HOLD = 6.8, LAST = 57.6, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  const starts = segs.map(b => +b.dataset.t);
  let mode = 'idle', idle = 0, seen = false;             // idle > tease > hold > play <> pause > end
  const set = m => { mode = m; box.dataset.mode = m; document.documentElement.classList.toggle('film-on', m === 'play');
    $('#filmToggle').setAttribute('aria-label', m === 'play' ? 'Pause' : 'Play'); bar.inert = !(m === 'play' || m === 'pause'); $('#filmEnd').inert = m !== 'end'; $('#filmPlay').inert = !(m === 'idle' || m === 'tease' || m === 'hold'); };
  if (innerWidth <= 860) v.src = 'video/midas-explainer-s.mp4';                             // phones: the lighter copy
  v.controls = false; v.muted = true; box.classList.add('is-js'); set('idle');

  const wake = () => { box.classList.add('is-awake'); clearTimeout(idle); idle = setTimeout(() => box.classList.remove('is-awake'), 2600); };
  const centre = () => { const r = box.getBoundingClientRect(), y = scrollY + r.top + r.height / 2 - innerHeight / 2; if (Math.abs(y - scrollY) < 4) return;
    window.__lenis ? window.__lenis.scrollTo(y, { duration: 1 }) : scrollTo(0, y); };
  const play = from => { if (from != null) v.currentTime = from; v.muted = false; set('play'); wake(); centre(); v.play().catch(() => { if (mode === 'play') set('pause'); }); };
  const pause = () => { v.pause(); set('pause'); };

  const paint = () => { const t = v.currentTime;
    segs.forEach((b, i) => { const a = starts[i], z = starts[i + 1] || v.duration || 61; b.style.setProperty('--p', Math.max(0, Math.min(1, (t - a) / (z - a)))); const on = t >= a - .05 && t < z - .05; if (on !== b.classList.contains('is-on')) { b.classList.toggle('is-on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); } }); };
  const loop = () => { if (v.paused) return;
    if (mode === 'tease' && v.currentTime >= HOLD) { v.pause(); set('hold'); return; }
    if (mode === 'play') paint();
    requestAnimationFrame(loop); };
  v.addEventListener('play', () => requestAnimationFrame(loop));
  v.addEventListener('seeked', paint);
  v.addEventListener('pause', () => { if (mode === 'play' && !v.ended) set('pause'); });     // headphones out, a call, the system
  v.addEventListener('play', () => { if (mode === 'pause') set('play'); });

  // the ending: back to the logo, with the next step beneath it
  v.addEventListener('ended', () => { box.classList.add('is-dip'); v.addEventListener('seeked', () => { set('end'); requestAnimationFrame(() => box.classList.remove('is-dip')); }, { once: true }); v.currentTime = LAST;
    if (document.fullscreenElement) document.exitFullscreen(); if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); });

  $('#filmPlay').addEventListener('click', () => { play(mode === 'hold' ? null : 0); $('#filmToggle').focus({ preventScroll: true }); });
  $('#filmToggle').addEventListener('click', () => mode === 'play' ? pause() : play());
  segs.forEach(b => b.addEventListener('click', () => { play(+b.dataset.t); paint(); }));
  $('#filmAgain').addEventListener('click', () => { play(0); $('#filmToggle').focus({ preventScroll: true }); });
  $('#filmMute').addEventListener('click', () => { v.muted = !v.muted; });
  v.addEventListener('volumechange', () => { box.classList.toggle('is-muted', v.muted); $('#filmMute').setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); });
  $('#filmFull').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
  // the picture is one big button; on touch the first tap only brings the controls back
  v.addEventListener('click', e => { if (mode === 'play') { if (matchMedia('(hover: none)').matches && !box.classList.contains('is-awake')) wake(); else pause(); } else if (mode === 'pause') play(); else if (mode !== 'end') $('#filmPlay').click(); });
  box.addEventListener('pointermove', wake); box.addEventListener('focusin', wake);

  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm) v.preload = 'auto'; }), { rootMargin: '60% 0px' }).observe(box);
  new IntersectionObserver(es => es.forEach(e => { const r = e.intersectionRatio;
    if (r > .5 && !seen && !calm && mode === 'idle') { seen = true; set('tease'); v.play().catch(() => { if (mode === 'tease') set('idle'); }); }
    else if (r > .5 && mode === 'tease' && v.paused) v.play().catch(() => {});
    else if (r < .3 && mode === 'tease') v.pause();
    else if (r < .3 && mode === 'play' && !document.fullscreenElement) pause();
  }), { threshold: [0, .3, .31, .5, .51, 1] }).observe(box);
})();
