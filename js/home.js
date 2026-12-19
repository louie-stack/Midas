(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isM = innerWidth <= 860;
  const IMG = window.MIDAS_IMG || {};
  gsap.registerPlugin(ScrollTrigger, SplitText);
  window.__ready = false;

  /* ---------- hero ---------- */
  const imgD = $('#heroImg'), imgM = $('#heroImgM');
  const src = isM ? imgM : imgD;
  if (!isM) imgM.removeAttribute('src');
  let dec = null;
  try { dec = Decode.attach($('#heroGL'), src, { align: isM ? [.5, .5] : [.62, .5], beam: isM ? [-.06, .33, .23, .53] : [.36, -.04, .5, .3], matte: isM ? (IMG['matte-m'] || 'img/matte-m.webp') : (IMG.matte || 'img/matte.webp') }); } catch (e) { console.warn(e); }
  if (!dec) { document.documentElement.classList.add('no-gl'); src.hidden = false; }

  // giant wordmark, drawn once per size and composited behind the statue in the shader
  const drawWord = () => {
    if (!dec) return;
    const cv = document.createElement('canvas'), r = $('#heroGL').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    const x = cv.getContext('2d'); const W = cv.width, H = cv.height;
    const mg = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--m')) || 40) * d;
    const font = f => { x.font = `500 ${f}px "Clash Display"`; if ('letterSpacing' in x) x.letterSpacing = `${-f * .04}px`; };
    let fs = 100; font(fs);
    const paint = (txt, px, base, f) => { font(f); const g = x.createLinearGradient(0, base - f * .72, 0, base);
      g.addColorStop(0, 'rgba(240,230,210,.96)'); g.addColorStop(1, 'rgba(196,166,116,.5)'); x.fillStyle = g; x.fillText(txt, px, base); };
    if (isM) {
      const tw = x.measureText('MIDAS').width; fs = fs * W * .9 / tw; font(fs);
      paint('MIDAS', (W - x.measureText('MIDAS').width) / 2, H * .46, fs);
    } else {
      // map video x (0..1) to canvas x, matching the shader's cover fit
      const ta = 16 / 9, ra = W / H, sx = ra > ta ? 1 : ra / ta;
      const vx = u => ((u - .5 - (.62 - .5) * (1 - sx)) / sx + .5) * W;
      const handL = vx(.355), handR = vx(.53), faceL = vx(.69), gap = W * .012;
      const tw = x.measureText('MIDAS').width; fs = fs * (vx(.703) - mg) / tw; font(fs);
      const blTop = $('.hero__bl').offsetTop * d; paint('MIDAS', mg - fs * .03, Math.min(H * .66, blTop - fs * .1), fs);
    }
    dec.setText(cv);
  };

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.__lenis = lenis;
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (t === 0 ? scrollTo(0, 0) : t.scrollIntoView());
  }));

  /* ---------- intro: nothing staggers. The page waits (briefly) until the still, the matte and every font are
     in hand, then the whole hero (image, light, MIDAS, type, nav) arrives in one fade. ---------- */
  const HERO = ['.nav', '.hero__bl', '#heroGL'];
  gsap.set(HERO, { autoAlpha: 0 });
  const fontsAll = document.fonts.ready.then(() => Promise.all(['500 100px "Clash Display"', '400 40px "Zodiak"', '400 16px "Switzer"', '500 16px "Switzer"', '300 20px "Spline Sans Mono"', '400 11px "Spline Sans Mono"']
    .map(f => document.fonts.load(f).catch(() => {}))));
  const imgIn = new Promise(r => { if (!dec || dec.ready) r(); else dec.onready = r; });
  let shown = false;
  const show = () => { if (shown) return; shown = true; (window.__t || {}).show = Math.round(performance.now());
    if (dec) { drawWord(); dec.onresize = drawWord; dec.prog = 1; }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      gsap.to(HERO, { autoAlpha: 1, duration: 1.1, ease: 'power2.out', onComplete: () => { window.__ready = true; ScrollTrigger.refresh(); } });
    }));
  };
  const T = window.__t = {}; const mk = k => () => { T[k] = Math.round(performance.now()); };
  fontsAll.then(mk('fonts')); imgIn.then(mk('img')); dec && dec.matteReady.then(mk('matte')); dec && dec.glReady.then(mk('gl'));
  Promise.all([fontsAll, imgIn, dec ? dec.matteReady : 0, dec ? dec.glReady : 0]).then(() => { mk('all')(); show(); });
  setTimeout(show, 3500);                                   // never hold the page longer than this
  if (dec) window.__dec = dec;

  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---------- markets: tabs over real markets ---------- */
  const M = window.MIDAS, grid = $('#homeGrid');
  const lists = {
    trending: () => [...M.markets].sort((a, b) => (b.trend || 0) - (a.trend || 0) || b.vol - a.vol),
    boosted: () => M.markets.filter(m => m.boosted).concat([...M.markets].filter(m => !m.boosted).sort((a, b) => b.vol - a.vol)),
    closing: () => M.markets.filter(m => new Date(m.end) > Date.now()).sort((a, b) => new Date(a.end) - new Date(b.end)),
    quick: () => ['q-btc-15m', 'q-ltc-15m', 'q-gold-1d', 'q-btc-1h', 'q-oil-1d', 'q-silver-15m'].map(id => M.quick.find(q => q.id === id)).filter(Boolean),
  };
  let cur = 'trending';
  const draw = () => {
    const quick = cur === 'quick', L = lists[cur]().slice(0, innerWidth <= 860 ? 4 : 6);
    grid.innerHTML = L.map(x => quick ? UI.qcard(x) : UI.card(x)).join('');
    if (quick) UI.qtick(grid);
    const more = $('.hx__more .btn'); more.href = quick ? 'quick.html' : 'markets.html'; $('.btn__t', more).textContent = quick ? 'View all quick markets' : 'View all 960 markets';
    if (!reduce) gsap.fromTo(grid.children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .04 });
  };
  $$('#homeTabs button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.t === cur) return; cur = b.dataset.t;
    $$('#homeTabs button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); }); draw();
  }));
  draw(); setInterval(() => { if (!document.hidden && cur === 'quick') UI.qtick(grid); }, 1000);

  /* ---------- quiet reveals: one fade per block, no choreography ---------- */
  if (!reduce) $$('.hx__h, .sx__c, .cx__c, .fx, .fx__more').forEach(el =>
    gsap.from(el, { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
})();
