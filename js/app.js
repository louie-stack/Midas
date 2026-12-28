(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isM = innerWidth <= 860;
  const tall = isM || innerWidth / innerHeight < .92;   // portrait tablets use the portrait art too
  const IMG = window.MIDAS_IMG || {};
  gsap.registerPlugin(ScrollTrigger, SplitText);
  window.__ready = false;

  /* ---------- hero ---------- */
  const imgD = $('#heroImg'), imgM = $('#heroImgM');
  const src = tall ? imgM : imgD;
  if (!tall) imgM.removeAttribute('src');
  let dec = null;
  try { dec = Decode.attach($('#heroGL'), src, { align: tall ? [.5, .5] : [.62, .5], beam: tall ? [-.06, .33, .23, .53] : [.36, -.04, .5, .3], matte: tall ? (IMG['matte-m'] || 'img/matte-m.webp') : (IMG.matte || 'img/matte.webp') }); } catch (e) { console.warn(e); }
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
    if (tall) {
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
    dec.wave = 0;   // clean wordmark: no pixel grid, no light wave (Louie, 19 Dec)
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
  const fontsAll = document.fonts.ready.then(() => Promise.all(['500 100px "Clash Display"', '400 40px "Clash Display"', '400 16px "Supreme"', '500 16px "Supreme"', '300 40px "Geist"', '500 14px "Geist"']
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

  const M = window.MIDAS;

  /* ---------- band: live odds, read from the same data as the market pages ---------- */
  const tick = m => { const d = M.change(m); return `<a class="bi" href="market.html?m=${m.id}">${m.short}<b>${Math.round(m.pct)}%</b>${Math.abs(d) >= .1 ? UI.delta(d) : ''}</a>`; };
  const bh = ['ltc-100-2027', 'parthenon-marbles', 'litvm-mainnet', 'man-city-title', 'btc-250k-2027', 'trump-impeached', 'mars-2030', 'ltc-over-sol', 'eth-3112-may', 'hottest-year-2026'].map(M.byId).filter(m => m && M.isLive(m)).map(tick).join('');
  if (isM) { const band = $('#band'); band.innerHTML = bh; band.classList.add('band__track--flip'); const items = $$('.bi', band); let bi = 0; items[0].classList.add('is-on');
    setInterval(() => { if (document.hidden) return; const prev = items[bi]; prev.classList.replace('is-on', 'is-out'); setTimeout(() => prev.classList.toggle('is-out', false), 700); bi = (bi + 1) % items.length; items[bi].classList.add('is-on'); }, 2600); }
  else $('#band').innerHTML = bh + bh.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');

  /* ---------- reveals ---------- */
  if (!reduce) {
    $$('.h2').filter(h => !h.closest('.story')).forEach(h => { const s = new SplitText(h, { type: 'lines', mask: 'lines' });
      gsap.from(s.lines, { yPercent: 105, duration: 1.3, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 86%' } }); });
    $$('.lede, .seg, .m-head .tlink, .qlist li, .foot__id, .foot__cols div, .foot__bot').forEach(el =>
      gsap.from(el, { autoAlpha: 0, y: 22, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
    // story headline: each word lights as the section arrives, and "believe." turns to gold
    const sh = new SplitText('.story .h2', { type: 'words' }); const last = sh.words[sh.words.length - 1]; last.classList.add('gw');
    if (!isM) gsap.fromTo(sh.words, { opacity: .14 }, { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 75%', end: 'top 5%', scrub: true } });
    gsap.fromTo(last, { '--gw': 0 }, { '--gw': 1, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 20%', end: 'top -10%', scrub: true } });
        // the golden touch: veins of gold spread out from the fingertip as the section scrolls in
    const cta = $('.cta'); if (cta) { const IW = 2560, IH = 1440, TX = .345, TY = .735;
    const place = () => { const w = cta.clientWidth, h = cta.clientHeight, sc = Math.max(w / IW, h / IH), dw = IW * sc, dh = IH * sc;
      const ox = isM ? .38 : .40, oy = .70; const x = (w - dw) * ox + TX * dw, y = (h - dh) * oy + TY * dh;
      cta.style.setProperty('--mx', x + 'px'); cta.style.setProperty('--my', y + 'px'); return Math.hypot(Math.max(x, w - x), Math.max(y, h - y)); };
    let reach = place(); addEventListener('resize', () => { reach = place(); });
    const tr = { r: 0 };
    gsap.to(tr, { r: 1, ease: 'none', onUpdate: () => cta.style.setProperty('--r', (tr.r * reach * 1.15) + 'px'),
      scrollTrigger: { trigger: cta, start: 'top 75%', end: 'bottom bottom', scrub: .8 } });
    const ct = new SplitText('.cta__t', { type: 'words' });
    gsap.from(ct.words, { autoAlpha: .12, duration: .6, stagger: .08, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top 60%', end: 'top 10%', scrub: true } }); }
  }

  /* ---------- why LitVM: the coin turns from silver to gold, spreading from where the light lands ---------- */
  const coin = $('#ltcArt');
  if (reduce) coin.style.setProperty('--r', '140%');
  else { gsap.fromTo(coin, { '--r': '-12%' }, { '--r': '112%', ease: 'none', scrollTrigger: { trigger: coin, start: isM ? 'top 62%' : 'top 48%', end: isM ? 'bottom 72%' : 'bottom 88%', scrub: .7 } });
    gsap.from('.ltc__l > div, .ltc__by', { autoAlpha: 0, y: 20, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.ltc__l', start: 'top 88%' } }); }

  /* ---------- product story ---------- */
  const ltc = M.byId('ltc-100-2027'), pts = M.histOf(ltc, 'All'), nP = pts.length - 1, PX = Math.round(ltc.pct) / 100;
  const lo = Math.max(0, Math.min(...pts) - 10), hi = Math.min(100, Math.max(...pts) + 6), xy = (p, i) => [i / nP * 640, 200 - (p - lo) / (hi - lo) * 200];
  const line = pts.map((p, i) => (i ? 'L' : 'M') + xy(p, i).map(v => v.toFixed(1)).join(' ')).join(' ');
  $('#chartL').setAttribute('d', line); $('#chartA').setAttribute('d', line + ' L640 200 L0 200 Z');
  $('#mkVol').textContent = M.money(ltc.vol) + ' volume'; $('#app [data-y]').textContent = Math.round(ltc.pct) + '\u00a2'; $('#app [data-n]').textContent = 100 - Math.round(ltc.pct) + '\u00a2';
  $('#tkFill').textContent = `${(250 / PX).toFixed(2)} Yes shares at ${Math.round(ltc.pct)}\u00a2`;
  const end = xy(pts[nP], nP); $('#chartDot').setAttribute('cx', end[0]); $('#chartDot').setAttribute('cy', end[1]);
  const L = $('#chartL'); const clip = v => `inset(-10px ${((1 - v) * 100).toFixed(2)}% -10px 0)`;
  const app = $('#app');
  const S = { chart: .34, yes: 0, amt: 0, chip: 0, toast: 0 };
  const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const render = () => {
    L.style.clipPath = $('#chartA').style.clipPath = clip(S.chart); $('#chartDot').style.opacity = S.chart > .985 ? 1 : 0;
    $('#mkPct').textContent = Math.round(pts[Math.round(S.chart * nP)]);
    $('#tkYes').classList.toggle('is-on', S.yes > .5);
    const a = Math.round(S.amt / 10) * 10; $('#amt').textContent = '$' + a;
    const sh = a / PX; $('#tkSh').textContent = sh.toFixed(2); $('#tkPay').textContent = money(sh);
    $('#chip100').classList.toggle('is-on', S.chip > .5);
    $('#tkBtn').textContent = S.toast > .5 ? 'Position open' : 'Buy Yes';
    gsap.set('#toast', { autoAlpha: S.toast, y: (1 - S.toast) * -10 });
  };
  // spotlight: the part of the app that matches the step stays lit, the rest of the screen settles back
  const GROUPS = [['.mk__q', '.mk__odds', '.chart', '.tk__side'], ['.tk__amt', '.tk__chips', '.tk__rows'], ['.tk__rows', '.tk__btn', '.toast']];
  const DIMS = ['.mk__q', '.mk__odds', '.chart', '.tk__side', '.tk__amt', '.tk__chips', '.tk__rows', '.tk__btn'].map(s => $(s, app));
  DIMS.forEach(el => el.classList.add('dimmable'));
  const spot = i => { app.classList.add('is-spot'); DIMS.forEach(el => el.classList.remove('lit')); GROUPS[i].forEach(s => { const el = $(s, app); el && el.classList.add('lit'); }); };
  let cur = -1;
  const setStep = i => {
    if (i === cur) return; cur = i;
    $$('#steps li').forEach((li, j) => li.classList.toggle('is-on', j === i));
    spot(i);
  };
  if (!isM && !reduce) {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: render });
    tl.to(S, { chart: 1, duration: .8 })
      .to(S, { yes: 1, duration: .15 }, .85)
      .to(S, { amt: 250, chip: 1, duration: .7 }, 1.2)
      .to(S, { toast: 1, duration: .2 }, 2.15)
      .to({}, { duration: .45 });
    ScrollTrigger.create({ trigger: '#storyPin', start: 'top top', end: '+=130%', pin: true, scrub: .6, animation: tl,
      onUpdate: s => { const p = s.progress, B = [0, .4, .74, 1];
        $$('#steps li').forEach((li, k) => li.style.setProperty('--f', Math.min(1, Math.max(0, (p - B[k]) / (B[k + 1] - B[k]))).toFixed(3)));
        setStep(p < .4 ? 0 : p < .74 ? 1 : 2); } });
    setStep(0);
  } else {
    Object.assign(S, { chart: 1, yes: 1, amt: 250, chip: 1, toast: 0 }); render();
  }
  render();




  ScrollTrigger.sort(); ScrollTrigger.refresh();

  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
