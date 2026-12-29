(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isM = innerWidth <= 860;
  const tall = isM || innerWidth / innerHeight < .92;   // portrait tablets use the portrait art too
  const IMG = window.MIDAS_IMG || {};
  gsap.registerPlugin(ScrollTrigger);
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
      // the original champagne (v1 to v11), restored 29 Dec at Louie's request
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
    $$('.sx > .h2, .stgw, .try .app, .steps li, .fq').forEach(el =>
      gsap.from(el, { opacity: 0, y: 18, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
  }

  /* ---------- try a trade: a working ticket. Same sums as the real one, and it hands the trade over to it ---------- */
  const ltc = M.byId('ltc-100-2027'), PX = ltc.pct / 100; let tf = '1M';
  $('#mkVol').textContent = M.money(ltc.vol) + ' volume'; $('#app [data-y]').textContent = Math.round(ltc.pct) + '\u00a2'; $('#app [data-n]').textContent = 100 - Math.round(ltc.pct) + '\u00a2';
  $('#mkPct').textContent = Math.round(ltc.pct);
  const plot = () => {
    const pts = M.histOf(ltc, tf), n = pts.length, min = Math.max(0, Math.floor((Math.min(...pts) - 4) / 10) * 10), max = Math.min(100, Math.ceil((Math.max(...pts) + 4) / 10) * 10), mid = (min + max) / 2;
    const t1 = Date.now(), t0 = tf === 'All' ? +new Date(ltc.start) : t1 - (tf === '1W' ? 7 : 30) * 864e5, day = f => new Date(t0 + (t1 - t0) * f).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    UI.chart($('#mkChart'), [{ name: 'Yes', color: '#ecb93f', fill: true, pts }], { min, max, ticks: [min, mid, max], labels: (isM ? [0, .5, 1] : [0, .25, .5, .75, 1]).map(day), tipLabel: k => day(k / (n - 1)), fmt: v => Math.round(v) + '%' });
    $('#mkCh').innerHTML = UI.delta(ltc.pct - pts[0], { '1W': ' this week', '1M': ' this month', All: ' since launch' }[tf]);
  };
  $$('#mkTf button').forEach(b => b.addEventListener('click', () => { tf = b.dataset.v; $$('#mkTf button').forEach(x => x.classList.toggle('is-on', x === b)); plot(); }));
  plot(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(plot, 150); });
  const T2 = { side: 'yes', amt: 50 }, money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ticket = () => {
    const yes = T2.side === 'yes', px = yes ? PX : 1 - PX, fee = T2.amt * (1 + ltc.fee) / 100, sh = (T2.amt - fee) / px;
    [['#tkYes', yes], ['#tkNo', !yes]].forEach(([s, on]) => { $(s).classList.toggle('is-on', on); $(s).setAttribute('aria-pressed', on); });
    $('#amt').textContent = '$' + T2.amt.toLocaleString('en-US'); $('#tkSh').textContent = sh.toFixed(2); $('#tkFee').textContent = money(fee); $('#tkPay').textContent = money(sh);
    $('#tkBtn .btn__t').textContent = yes ? 'Buy Yes' : 'Buy No'; $('#tkBtn').href = `market.html?m=${ltc.id}&side=${T2.side}${T2.amt ? '&amt=' + T2.amt : ''}`;
  };
  $('#tkYes').addEventListener('click', () => { T2.side = 'yes'; ticket(); }); $('#tkNo').addEventListener('click', () => { T2.side = 'no'; ticket(); });
  $$('.tk__chips button').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.add; T2.amt = n ? Math.min(99999, T2.amt + n) : 0; ticket(); }));
  ticket();
  $('#filmTry').addEventListener('click', () => { T2.side = 'yes'; T2.amt = 50; ticket(); });   // the film's own trade

  ScrollTrigger.sort(); ScrollTrigger.refresh();

  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
