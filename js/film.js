/* The film on the homepage. It arrives as a wide band: a slow, silent moment (data-from to data-hold at data-slow speed)
   that settles on the two fighters. Pressing play opens it over the whole screen, from the start, with sound. Chapters let you jump; at the end it hands over to the same trade on the market page.
   To swap the film: the files, data-hold and data-last on #film, and data-t on the chapters. */
(() => {
  const $ = s => document.querySelector(s), box = $('#film'), v = $('#filmV'), bar = $('#filmBar'), segs = [...document.querySelectorAll('#filmBar [data-t]')];
  if (!v) return;
  const HOLD = +box.dataset.hold, LAST = +box.dataset.last, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  const starts = segs.map(b => +b.dataset.t);
  let mode = 'idle', idle = 0, seen = false;             // idle > tease > hold > play <> pause > end
  const set = m => { mode = m; box.dataset.mode = m; document.documentElement.classList.toggle('film-on', m === 'play');
    $('#filmToggle').setAttribute('aria-label', m === 'play' ? 'Pause' : 'Play'); bar.inert = !(m === 'play' || m === 'pause'); $('#filmEnd').inert = m !== 'end'; $('#filmPlay').inert = !(m === 'idle' || m === 'tease' || m === 'hold'); };
  if (innerWidth <= 860) v.src = 'video/midas-explainer-s.mp4';                             // phones: the lighter copy
  v.controls = false; v.muted = true; box.classList.add('is-js'); set('idle');

  const wake = () => { box.classList.add('is-awake'); clearTimeout(idle); idle = setTimeout(() => box.classList.remove('is-awake'), 2600); };
  const centre = () => { const r = box.getBoundingClientRect(), y = scrollY + r.top - (r.height > innerHeight * .75 ? 0 : (innerHeight - r.height) / 2);   // a tall film sits at the top edge, a phone's in the middle
    if (Math.abs(y - scrollY) < 4) return;
    window.__lenis ? window.__lenis.scrollTo(y, { duration: 1 }) : scrollTo(0, y); };
  // on a computer the film opens over the whole screen and closes back to the band; on phones it plays where it is
  const wideScreen = () => innerWidth > 860;
  const open = () => { if (!wideScreen() || box.classList.contains('is-th')) return; const r = box.getBoundingClientRect(); box.classList.add('is-th'); document.documentElement.classList.add('th-on'); window.__lenis && window.__lenis.stop();
    if (!calm) box.animate([{ clipPath: `inset(${Math.max(0, r.top)}px ${innerWidth - r.right}px ${Math.max(0, innerHeight - r.bottom)}px ${r.left}px round 16px)` }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 620, easing: 'cubic-bezier(.19,1,.22,1)' }); };
  const shut = () => { if (!box.classList.contains('is-th')) return; v.pause(); v.muted = true; if (document.fullscreenElement) document.exitFullscreen(); box.classList.remove('is-th'); document.documentElement.classList.remove('th-on'); window.__lenis && window.__lenis.start(); box.classList.add('is-dip'); v.addEventListener('seeked', () => { set('hold'); requestAnimationFrame(() => { box.classList.remove('is-dip'); $('#filmPlay').focus({ preventScroll: true }); }); }, { once: true }); v.currentTime = HOLD; };
  const play = from => { if (from != null) v.currentTime = from; v.muted = false; v.playbackRate = 1; set('play'); wake(); wideScreen() ? open() : centre(); v.play().catch(() => { if (mode === 'play') set('pause'); }); };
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

  $('#filmPlay').addEventListener('click', () => { play(0); $('#filmToggle').focus({ preventScroll: true }); });
  $('#filmToggle').addEventListener('click', () => mode === 'play' ? pause() : play());
  segs.forEach(b => b.addEventListener('click', () => { play(+b.dataset.t); paint(); }));
  $('#filmAgain').addEventListener('click', () => { play(0); $('#filmToggle').focus({ preventScroll: true }); });
  $('#filmX').addEventListener('click', shut); addEventListener('keydown', e => { if (e.key === 'Escape' && !document.fullscreenElement) shut(); if (e.key === 'Tab' && box.classList.contains('is-th')) { const f = [...box.querySelectorAll('button, a')].filter(b => !b.closest('[inert]') && b.offsetParent !== null), i = f.indexOf(document.activeElement); if (f.length && (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
  $('#filmMute').addEventListener('click', () => { v.muted = !v.muted; });
  v.addEventListener('volumechange', () => { box.classList.toggle('is-muted', v.muted); $('#filmMute').setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); });
  $('#filmFull').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
  // the picture is one big button; on touch the first tap only brings the controls back
  v.addEventListener('click', e => { if (mode === 'play') { if (matchMedia('(hover: none)').matches && !box.classList.contains('is-awake')) wake(); else pause(); } else if (mode === 'pause') play(); else if (mode !== 'end') $('#filmPlay').click(); });
  box.addEventListener('pointermove', wake); box.addEventListener('focusin', wake);

  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm) v.preload = 'auto'; }), { rootMargin: '60% 0px' }).observe(box);
  new IntersectionObserver(es => es.forEach(e => { const r = e.intersectionRatio;
    if (r > .5 && !seen && !calm && mode === 'idle') { seen = true; set('tease'); v.playbackRate = +box.dataset.slow || 1; v.currentTime = +box.dataset.from || 0; v.play().catch(() => { if (mode === 'tease') set('idle'); }); }
    else if (r > .5 && mode === 'tease' && v.paused) v.play().catch(() => {});
    else if (r < .3 && mode === 'tease') v.pause();
    else if (r < .3 && mode === 'play' && !document.fullscreenElement) pause();
  }), { threshold: [0, .3, .31, .5, .51, 1] }).observe(box);
})();
