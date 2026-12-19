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

  /* the wordmark, quietly decoded: same letters and size, resampled onto a pixel grid. Alpha is quantised with an
     ordered dither (so the softer lower half of each letter breaks into pixels), then a faint gap grid shows the cells. */
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pixelate = (x, cv, fs) => {
    const W = cv.width, H = cv.height, s = Math.max(3, Math.round(fs / PXK)), w = Math.ceil(W / s), h = Math.ceil(H / s);
    const o = document.createElement('canvas'); o.width = w; o.height = h; const ox = o.getContext('2d', { willReadFrequently: true });
    ox.imageSmoothingQuality = 'high'; ox.drawImage(cv, 0, 0, W, H, 0, 0, W / s, H / s);
    const id = ox.getImageData(0, 0, w, h), dd = id.data;
    /* binary cell mask: the gradient's faintest alpha is about .5, so a cell is in when its coverage clears ~.3 (dithered at the edge) */
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4;
      const in_ = dd[k + 3] / 255 + (BAY[(j & 3) * 4 + (i & 3)] / 16 - .5) * .22 > .3; dd[k] = dd[k + 1] = dd[k + 2] = 0; dd[k + 3] = in_ ? 255 : 0; }
    ox.putImageData(id, 0, 0);
    x.save(); x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'destination-in'; x.drawImage(o, 0, 0, w * s, h * s);
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.2)'; const g = Math.max(1, Math.round(s * .1));
    for (let X = 0; X < W; X += s) x.fillRect(X, 0, g, H); for (let Y = 0; Y < H; Y += s) x.fillRect(0, Y, W, g);
    x.restore(); return [W / s, H / s];
  };
  const PXK = 96;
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
    dec.wave = 0;   // clean wordmark: no pixel grid, no light wave (Louie, 19 Dec); pixelate() kept unused in case he wants it back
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
  const fontsAll = document.fonts.ready.then(() => Promise.all(['500 100px "Clash Display"', '400 40px "Clash Display"', '400 16px "Supreme"', '500 16px "Supreme"', '300 20px "Geist Mono"', '400 11px "Geist Mono"']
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

  /* ---------- band ---------- */
  const B = [['Litecoin hits $100 in 2026', 'Yes 92¢', 3.2], ['Haaland wins the Ballon d\'Or', 'Yes 65¢', 2.2], ['Crypto market cap hits $2.5T', 'Yes 74¢', 3.1],
    ['Bitcoin · 15 min', 'Up 52¢', 3.4], ['US starts leaving NATO in 2026', 'Yes 69¢', -1.6], ['GPT-6 before 2027', 'Yes 58¢', -3.5], ['Oil · 24 hours', 'Up 88¢', 1.1], ['DeFi TVL hits $100B', 'Yes 68¢', 1.4], ['Bitcoin dips below $60,000', 'Yes 58¢', -2.4]]
  const spark = up => { let v = .5, d = 'M0 ' + 8; for (let i = 1; i <= 12; i++) { v += (rnd() - (up ? .4 : .6)) * .35; v = Math.max(0, Math.min(1, v)); d += ` L${(i / 12 * 46).toFixed(1)} ${(14 - v * 12).toFixed(1)}`; } return d; };
  const GK = '\u0391\u0392\u0393\u0394\u0395\u0396\u0397\u0398\u0399', hx = () => '0x' + Math.floor(rnd() * 65535).toString(16).padStart(4, '0');
  const bh = B.map((b, i) => { const up = b[2] >= 0; return `<span class="bi"><span class="bi__g">${GK[i]}</span>${b[0]} <span class="bi__p">${b[1]}</span><svg viewBox="0 0 46 16" aria-hidden="true"><path class="${up ? 'up' : 'dn'}" stroke="currentColor" d="${spark(up)}"/></svg><span class="bi__c ${up ? 'up' : 'dn'}">${up ? '▲ +' : '▼ '}${b[2].toFixed(1)}%</span><span class="bi__h">${hx()}</span></span>`; }).join('');
  if (isM) { const band = $('#band'); band.innerHTML = bh; band.classList.add('band__track--flip'); const items = $$('.bi', band); let bi = 0; items[0].classList.add('is-on');
    setInterval(() => { if (document.hidden) return; const prev = items[bi]; prev.classList.replace('is-on', 'is-out'); setTimeout(() => prev.classList.toggle('is-out', false), 700); bi = (bi + 1) % items.length; items[bi].classList.add('is-on'); }, 2600); }
  else $('#band').innerHTML = bh + bh;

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
  $$('.t').forEach(c => c.classList.add('in'));

  /* ---------- markets: road, wheel, handoff ---------- */
  const mw = $('#mw'); let wheel = null;
  const cardData = $$('.bento .t').map(t => { const b = $$('.t__btns .btn__t', t).map(x => x.textContent), pct = parseInt($('.t__row b', t).textContent);
    return { src: $('.t__img', t).getAttribute('src'), cat: $('.t__cat span', t).textContent, vol: $$('.t__cat span', t)[1].textContent, q: $('h3', t).textContent, pct,
      yes: b[0] || 'Yes ' + pct + '¢', no: b[1] || 'No ' + (100 - pct) + '¢' }; });
  cardData.push({ final: true });
  /* phones get a static, swipeable market row instead of the 3D wheel */
  if (!reduce && !isM) fontsAll.then(() => {
    try { wheel = Wheel.init({ back: $('#mwBack'), front: $('#mwFront'), road: $('#mwRoad'), end: $('#mwEnd'), cards: cardData }); } catch (e) { console.warn(e); }
    if (!wheel) { document.documentElement.classList.add('no-wheel'); ScrollTrigger.refresh(); return; }
    const size = () => wheel.resize(mw.clientWidth, mw.clientHeight); size(); addEventListener('resize', size);
    const lw = new SplitText('#mwLead', { type: 'words' }).words; lw.forEach(w => w.classList.add('w'));
    const hc = new SplitText('#mwH', { type: 'chars' }).chars, link = $('#mwT a');
    const gold = $('#mwLead em'), bg = $('#mwBg'), head = $('#mwT'), endEl = $('#mwEnd');
    const c1 = [11, 10, 9], c2 = [235, 228, 214];
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    let active = false, prog = 0;
    const apply = p => {
      const S = (a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
      wheel.progress = p;
      const lit = (p / .31 - .05) / .36; lw.forEach((w, i) => { w.style.opacity = (.24 + .76 * Math.min(1, Math.max(0, lit * lw.length - i))).toFixed(3); });
      gold.style.color = `color-mix(in srgb, var(--g2) ${Math.round(S(.12, .15) * 100)}%, currentColor)`;
      $('#mwLead').style.opacity = 1 - S(.16, .22);
      $('#mwLead').style.transform = (isM ? '' : 'translateY(-50%) ') + `translateY(${-S(.16, .22) * 30}px)`;
      const b = S(.298, .30); bg.style.background = `rgb(${mix(c1, c2, b)})`; bg.style.setProperty('--dots', (b * (1 - S(.302, .36))).toFixed(3)); bg.style.setProperty('--blob', b.toFixed(3));
      const hv = S(.3, .37) * (1 - S(.72, .78));
      head.style.opacity = 1 - S(.72, .78); head.style.visibility = p > .3 ? '' : 'hidden';
      // the headline arrives letter by letter out of a gold blur, settling into ink
      const q = Math.min(1, Math.max(0, (p - .305) / .085)) * (hc.length + 9);
      hc.forEach((c, i) => { const t0 = Math.min(1, Math.max(0, (q - i) / 9)), t = t0 * t0 * (3 - 2 * t0);
        c.style.opacity = t.toFixed(3); c.style.filter = t < 1 ? `blur(${((1 - t) * 9).toFixed(1)}px)` : '';
        c.style.color = t < 1 ? `color-mix(in srgb, var(--g2) ${Math.round((1 - t) * 100)}%, var(--pink))` : ''; });
      link.style.opacity = S(.37, .41);
      endEl.style.opacity = isM ? S(.9, .95) : S(.955, .962);
      endEl.style.cursor = parseFloat(endEl.style.opacity) > .5 ? 'pointer' : ''; endEl.style.pointerEvents = parseFloat(endEl.style.opacity) > .5 ? 'auto' : 'none';
      nav.classList.toggle('is-light', p > .298 && p < .9);
    };
    endEl.addEventListener('click', () => { if (parseFloat(endEl.style.opacity) > .5) location.href = 'quick.html'; });
    const loop = t => { if (!active) return; wheel.render(t / 1000); requestAnimationFrame(loop); };
    ScrollTrigger.create({ trigger: mw, start: 'top top', end: () => '+=' + Math.round(innerHeight * (isM ? 4.2 : 6.4)), pin: true, scrub: true,
      onUpdate: s => { prog = s.progress; apply(prog); },
    });
    ScrollTrigger.create({ trigger: mw, start: 'top bottom', end: () => '+=' + Math.round(innerHeight * (isM ? 6.2 : 8.4)),
      onToggle: s => { if (s.isActive && !active) { active = true; requestAnimationFrame(loop); } else if (!s.isActive) active = false; } });
    apply(0); wheel.render(0);
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  });
  else document.documentElement.classList.add('no-wheel');

  /* ---------- product story ---------- */
  const pts = []; let v = .58;
  for (let i = 0; i < 90; i++) { const goal = .58 + .34 * Math.pow(i / 89, 1.4); v += (goal - v) * .18 + (rnd() - .5) * .03; pts.push(Math.min(.95, v)); } pts[89] = .92;
  const xy = (p, i) => [i / 89 * 640, 200 - (p - .3) / .7 * 200];
  const line = pts.map((p, i) => xy(p, i)).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  $('#chartL').setAttribute('d', line); $('#chartA').setAttribute('d', line + ' L640 200 L0 200 Z');
  const end = xy(.92, 89); $('#chartDot').setAttribute('cx', end[0]); $('#chartDot').setAttribute('cy', end[1]);
  const L = $('#chartL'), len = L.getTotalLength(); L.style.strokeDasharray = len;
  const app = $('#app'), focus = $('#focus');
  const S = { chart: 0, pct: 50, yes: 0, amt: 0, chip: 0, toast: 0 };
  const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const render = () => {
    L.style.strokeDashoffset = len * (1 - S.chart);
    $('#chartA').style.opacity = Math.max(0, S.chart * 1.6 - .6); $('#chartDot').style.opacity = S.chart > .97 ? 1 : 0;
    $('#mkPct').textContent = Math.round(S.pct);
    $('#tkYes').classList.toggle('is-on', S.yes > .5);
    const a = Math.round(S.amt / 10) * 10; $('#amt').textContent = '$' + a;
    const sh = a / .92; $('#tkSh').textContent = sh.toFixed(2); $('#tkPay').textContent = money(sh);
    $('#chip100').classList.toggle('is-on', S.chip > .5);
    $('#tkBtn').textContent = S.toast > .5 ? 'Position open' : 'Buy Yes';
    gsap.set('#toast', { autoAlpha: S.toast, y: (1 - S.toast) * -10 });
  };
  // spotlight: the part of the app that matches the step stays lit, the rest of the screen settles back
  const GROUPS = [['.mk__q', '.mk__odds', '.chart'], ['.tk__side'], ['.tk__amt', '.tk__chips'], ['.tk__rows', '.tk__btn', '.toast']];
  const DIMS = ['.app__bar', '.mk__crumb', '.mk__q', '.mk__meta', '.mk__odds', '.chart', '.tk__side', '.tk__amt', '.tk__chips', '.tk__rows', '.tk__btn'].map(s => $(s, app));
  DIMS.forEach(el => el.classList.add('dimmable'));
  const spot = i => { app.classList.add('is-spot'); DIMS.forEach(el => el.classList.remove('lit')); GROUPS[i].forEach(s => { const el = $(s, app); el && el.classList.add('lit'); }); };
  const focusOn = (sel, pad = 10) => {
    const t = $(sel), a = app.getBoundingClientRect(), r = t.getBoundingClientRect();
    gsap.to(focus, { x: r.left - a.left - pad, y: r.top - a.top - pad, width: r.width + pad * 2, height: r.height + pad * 2, autoAlpha: 1, duration: .9, ease: 'expo.inOut' });
  };
  const targets = ['#fOdds', '#fSide', '#fAmt', '#fPay'];
  let cur = -1;
  const setStep = i => {
    if (i === cur) return; cur = i;
    $$('#steps li').forEach((li, j) => li.classList.toggle('is-on', j === i));
    spot(i);
  };
  if (!isM && !reduce) {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: render });
    tl.to(S, { chart: 1, pct: 92, duration: 1 })
      .to(S, { yes: 1, duration: .2 }, 1.2)
      .to(S, { amt: 250, chip: 1, duration: .8 }, 1.8)
      .to(S, { toast: 1, duration: .25 }, 2.9)
      .to({}, { duration: .5 });
    ScrollTrigger.create({ trigger: '#storyPin', start: 'top top', end: '+=230%', pin: true, scrub: .6, animation: tl,
      onUpdate: s => { const p = s.progress, B = [0, .3, .46, .76, 1];
        $$('#steps li').forEach((li, k) => li.style.setProperty('--f', Math.min(1, Math.max(0, (p - B[k]) / (B[k + 1] - B[k]))).toFixed(3)));
        setStep(p < .3 ? 0 : p < .46 ? 1 : p < .76 ? 2 : 3); } });
    setStep(0);
  } else {
    Object.assign(S, { chart: 1, pct: 92, yes: 1, amt: 250, chip: 1, toast: 0 }); render();
  }
  render();

  /* ---------- how it works: scenes ---------- */
  if (!isM && !reduce && $('#howPin')) {
    const sc = $$('.scene'), tx = $$('.ht');
    // arch outline: drawn from the bottom left, over the top, down to the bottom right
    const svg = $('.arch__line'), base = $('.arch__base'), prog = $('#archProg');
    let plen = 1;
    const archPath = () => { const r = svg.getBoundingClientRect(), w = r.width, h = r.height, R = w / 2;
      const d = `M0 ${h} L0 ${R} A${R} ${R} 0 0 1 ${w} ${R} L${w} ${h}`; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      base.setAttribute('d', d); prog.setAttribute('d', d); plen = prog.getTotalLength(); prog.style.strokeDasharray = plen; };
    archPath(); addEventListener('resize', archPath);
    gsap.set(sc.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.fromTo($('img', sc[0]), { scale: 1.15 }, { scale: 1.04, duration: 1 }, 0);
    [1, 2].forEach(i => {
      const at = i * 1.2 - .2;
      tl.to(sc[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power3.inOut' }, at)
        .fromTo($('img', sc[i]), { scale: 1.3, yPercent: 6 }, { scale: 1.04, yPercent: 0, duration: 1.2 }, at)
        .to($('img', sc[i - 1]), { yPercent: -8, duration: .8, ease: 'power3.inOut' }, at);
    });
    tl.to({}, { duration: .3 });
    const cap = $('#archCap span'), bars = tx.map(t => $('.ht__bar b', t)); let cur = -1;
    ScrollTrigger.create({ trigger: '#howPin', start: 'top top', end: '+=240%', pin: true, scrub: .7, animation: tl,
      onUpdate: s => { const p = s.progress, i = Math.min(2, Math.floor(p * 2.9));
        bars.forEach((b, k) => b.style.setProperty('--f', Math.max(0, Math.min(1, (p - k / 2.9) * 2.9)).toFixed(3)));
        if (i !== cur) { cur = i; tx.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.classList.toggle('is-done', k < i); }); cap.textContent = '0' + (i + 1); }
        prog.style.strokeDashoffset = plen * (1 - p); } });
    prog.style.strokeDashoffset = plen;
  }

  /* ---------- stats: each figure gets a small chart that draws once ---------- */
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6b062" stop-opacity=".22"/><stop offset="1" stop-color="#d6b062" stop-opacity="0"/></linearGradient></defs></svg>');
  if ($('.sgrid')) $$('.sc').forEach((c, k) => {
    let v = .15 + rnd() * .1, d = ''; const pts = [];
    for (let i = 0; i <= 28; i++) { v += (rnd() - .36) * .09; v = Math.max(.04, Math.min(.96, v)); pts.push([i / 28 * 200, 54 - v * 50]); }
    d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const pp = $('.sc__p', c); pp.setAttribute('d', d); $('.sc__a', c).setAttribute('d', d + ' L200 56 L0 56 Z');
    const len = pp.getTotalLength(); pp.style.strokeDasharray = len; pp.style.strokeDashoffset = reduce ? 0 : len;
    if (!reduce) ScrollTrigger.create({ trigger: '.sgrid', start: 'top 82%', once: true, onEnter: () => { c.classList.add('in'); gsap.to(pp, { strokeDashoffset: 0, duration: 1.8, delay: k * .12, ease: 'power2.inOut' }); } });
    else c.classList.add('in');
  });
  // big monospaced figures: commas and points sit tight, as in a set ledger, not one full cell each
  const tightPunct = el => { el.innerHTML = el.innerHTML.replace(/([,.])(?=\d)/g, '<span class="pn">$1</span>'); };
  $$('.sc__n, .mk__odds b, .tk__amt b, .t__row b').forEach(tightPunct);
  if (!reduce && $('.sgrid')) { gsap.set('.sc__n', { autoAlpha: 0, y: 24 }); ScrollTrigger.create({ trigger: '.sgrid', start: 'top 82%', once: true, onEnter: () => gsap.to('.sc__n', { autoAlpha: 1, y: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }) }); }



  /* ---------- nav: turns dark over the light sections (hide/solid handled by shell.js) ---------- */
  const nav = $('#nav');
  if ($('.how--stone')) ScrollTrigger.create({ trigger: '.how--stone', start: 'top 40px', end: () => 'bottom ' + (40 + (isM ? 24 : 40)) + 'px', toggleClass: { targets: nav, className: 'is-light' } });
  if (document.documentElement.classList.contains('no-wheel') || reduce) ScrollTrigger.create({ trigger: '.markets', start: 'top 40px', end: () => 'bottom ' + (40 + (isM ? 24 : 40)) + 'px', toggleClass: { targets: nav, className: 'is-light' } });

  ScrollTrigger.sort(); ScrollTrigger.refresh();

  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
