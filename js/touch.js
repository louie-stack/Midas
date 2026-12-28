/* The touch. Desktop: a pinned scene. A halo rises behind the statue, a light finds his hand, and one market after
   another comes up out of the dark, is touched, and turns to gold from the fingertip outwards. Each then moves aside
   for the next. Phones: the same cards in a swipe row under the statue; each turns to gold as it comes to rest.
   Everything animated is transform, opacity or a mask radius, driven by one scroll value. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('#markets'); if (!root) return;
  const cards = $$('.tc', root), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, isM = innerWidth <= 860;
  cards.forEach(c => { const m = MIDAS.byId(c.dataset.m), p = Math.round(MIDAS.yesPct(m)), set = (k, v) => { $(`[data-${k}]`, c).innerHTML = v; };
    set('cat', m.cat); set('vol', MIDAS.money(m.vol) + ' volume'); set('pct', p + '<small>%</small>'); set('y', `Yes ${p}\u00a2`); set('n', `No ${100 - p}\u00a2`); });
  const clamp = x => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  if (reduce) { root.classList.add('is-still', 'is-risen'); $$('img', root).forEach(i => { i.decoding = 'sync'; i.loading = 'eager'; }); cards.forEach(c => c.style.setProperty('--g', 1.5)); return; }

  if (isM) {
    root.classList.add('is-row');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio > .7) { e.target.classList.add('is-gold'); io.unobserve(e.target); } }), { threshold: [.7, .9] });
    cards.forEach(c => io.observe(c));
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { root.classList.add('is-risen'); o.disconnect(); } }), { threshold: .3 }).observe($('#touchStatue'));
    return;
  }

  const pin = $('#touchPin'), set = $('#touchSet'), halo = $('#halo'), statue = $('#touchStatue'), beam = $('#touchBeam'), head = $('.touch__h', root);
  const N = cards.length, IN = .15;                            // the first 15% of the scroll belongs to the halo
  let G = null;
  const measure = () => {
    const r = pin.getBoundingClientRect(), s = set.getBoundingClientRect(), cw = cards[0].offsetWidth, ch = cards[0].offsetHeight;
    const hx = s.left - r.left + s.width * .418, hy = s.top - r.top + s.height * .468;       // where his fingers rest on a card
    G = { w: r.width, h: r.height, cw, ch, x: hx - cw, y: Math.min(Math.max(hy - ch * .5, $('.h2', head).getBoundingClientRect().bottom - r.top + 30), r.height - ch - 44), pitch: cw + 22, bx: hx - cw * .62 };
    beam.style.left = G.bx + 'px';
  };
  // t: -1 waiting below, 0 under his hand, 1+ moved aside to the left. Each step travels, then rests.
  const settle = f => { const i = Math.floor(f), u = f - i; return i + ss(0, .62, u); };
  const apply = p => {
    if (!G) return;
    const rise = ss(0, .13, p);
    halo.style.transform = `translate(-50%, -50%) translateY(${(1 - rise) * 62}%)`; halo.style.opacity = ss(.035, .11, p);
    statue.style.opacity = lerp(.3, 1, ss(0, .07, p)).toFixed(3);
    const f = settle(clamp((p - IN + .03) / (1 - IN - .02)) * N) - 1;   // which card is under the hand
    cards.forEach((c, i) => {
      const t = f - i, up = clamp(t + 1), aside = Math.max(0, t);
      const x = G.x - aside * G.pitch, y = G.y + (1 - up) * (G.h - G.y + 40), rot = (1 - up) * 5;
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      c.style.setProperty('--g', (ss(.8, 1.12, t + 1 + (i === N - 1 ? ss(.86, .97, p) * .2 : 0)) * 1.5).toFixed(3));
      c.style.opacity = (1 - ss(.35, 1.6, aside) * .72).toFixed(3);
      c.style.visibility = t <= -1 || x < -G.cw - 20 ? 'hidden' : '';
      c.style.pointerEvents = up > .9 && aside < .9 ? 'auto' : 'none'; c.tabIndex = up > .9 && aside < .9 ? 0 : -1;
    });
    // the light leans toward the card on its way up, then settles on the hand
    const u = clamp(f + 1) , trav = Math.sin(Math.PI * ((f % 1 + 1) % 1));
    const ax = G.x + G.cw * .62, ay = G.y + G.ch * .4, ang = Math.atan2(ax - G.bx, ay + G.h * .12) * 180 / Math.PI;
    beam.style.transform = `translateX(-50%) rotate(${(-ang + trav * 7).toFixed(2)}deg)`; beam.style.opacity = (.3 * rise + .42 * u * (1 - trav * .45)).toFixed(3);
    head.style.opacity = lerp(.0, 1, ss(.0, .08, p));
  };
  // once the hero is up, fetch and decode everything here, then draw a few cards behind the opaque hero for a moment:
  // the GPU has its effects compiled before anyone scrolls this far, and none of it competes with the hero for bandwidth
  const warm = () => { const im = $$('img', root); im.forEach(i => { i.loading = 'eager'; });
    Promise.all(im.map(i => i.decode().catch(() => {}))).then(() => { const stage = $('.hero__media'); if (!stage || scrollY > innerHeight * .5) return;
      const g = document.createElement('div'); g.className = 'touch__warm'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
      [.35, .9, 1.5].forEach((v, i) => { const c = cards[i].cloneNode(true); c.removeAttribute('href'); c.style.cssText = `--g:${v};transform:translate3d(${40 + i * 300}px,120px,0) rotate(${i - 1}deg);opacity:${1 - i * .2}`; g.append(c); });
      stage.prepend(g); setTimeout(() => g.remove(), 900); }); };
  const wait = () => window.__ready ? warm() : setTimeout(wait, 150); wait();
  measure(); addEventListener('resize', () => { measure(); apply(st.progress); });
  const st = ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.4), pin: true, scrub: true,
    onRefresh: s => { measure(); apply(s.progress); }, onUpdate: s => target = s.progress });
  // a little weight: the scene eases after the scroll instead of being nailed to it
  let target = 0, cur = 0, on = false;
  const loop = () => { if (!on) return; const d = target - cur; if (Math.abs(d) > .00005) { cur += d * .14; apply(cur); } requestAnimationFrame(loop); };
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: () => '+=' + Math.round(innerHeight * 5.4), onToggle: s => { if (s.isActive && !on) { on = true; requestAnimationFrame(loop); } else if (!s.isActive) { on = false; cur = target; apply(cur); } } });
  apply(0);
})();
