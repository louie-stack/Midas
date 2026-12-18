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
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault(); document.body.classList.remove('menu-open'); lenis && lenis.start(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (t === 0 ? scrollTo(0, 0) : t.scrollIntoView());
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

  /* ---------- band ---------- */
  const B = [['Litecoin above $100 in 2026', 'Yes 95¢', 1.2], ['PSV v Ajax over 3.5 goals', 'Over 53¢', -2.1], ['Crypto market cap above $2.5T', 'Yes 86¢', .8],
    ['Bitcoin · 15 min', 'Up 52¢', 3.4], ['Gold above $4,500 by March', 'Yes 61¢', 1.9], ['Fed cuts rates in January', 'Yes 38¢', -4.2], ['Oil · 15 min', 'Down 49¢', -.6], ['AI model scores 80% on ARC-AGI-2', 'Yes 27¢', 5.1]];
  const spark = up => { let v = .5, d = 'M0 ' + 8; for (let i = 1; i <= 12; i++) { v += (rnd() - (up ? .4 : .6)) * .35; v = Math.max(0, Math.min(1, v)); d += ` L${(i / 12 * 46).toFixed(1)} ${(14 - v * 12).toFixed(1)}`; } return d; };
  const bh = B.map(b => { const up = b[2] >= 0; return `<span class="bi">${b[0]} <span class="bi__p">${b[1]}</span><svg viewBox="0 0 46 16" aria-hidden="true"><path class="${up ? 'up' : 'dn'}" stroke="currentColor" d="${spark(up)}"/></svg><span class="bi__c ${up ? 'up' : 'dn'}">${up ? '▲ +' : '▼ '}${b[2].toFixed(1)}%</span></span>`; }).join('');
  $('#band').innerHTML = bh + bh;

  /* ---------- reveals ---------- */
  if (!reduce) {
    $$('.h2').filter(h => !h.closest('.story')).forEach(h => { const s = new SplitText(h, { type: 'lines', mask: 'lines' });
      gsap.from(s.lines, { yPercent: 105, duration: 1.3, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 86%' } }); });
    $$('.lede, .seg, .m-head .tlink, .qlist li, .foot__id, .foot__cols div, .foot__bot').forEach(el =>
      gsap.from(el, { autoAlpha: 0, y: 22, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
    // story headline: each word lights as the section arrives, and "believe." turns to gold
    const sh = new SplitText('.story .h2', { type: 'words' }); const last = sh.words[sh.words.length - 1]; last.classList.add('gw');
    gsap.fromTo(sh.words, { opacity: .14 }, { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 75%', end: 'top 5%', scrub: true } });
    gsap.fromTo(last, { '--gw': 0 }, { '--gw': 1, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 20%', end: 'top -10%', scrub: true } });
    gsap.from('.dial', { scale: .9, autoAlpha: 0, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: '.dial', start: 'top 80%' } });
    // the golden touch: veins of gold spread out from the fingertip as the section scrolls in
    const cta = $('.cta'); const IW = 2560, IH = 1440, TX = .345, TY = .735;
    const place = () => { const w = cta.clientWidth, h = cta.clientHeight, sc = Math.max(w / IW, h / IH), dw = IW * sc, dh = IH * sc;
      const ox = isM ? .38 : .40, oy = .70; const x = (w - dw) * ox + TX * dw, y = (h - dh) * oy + TY * dh;
      cta.style.setProperty('--mx', x + 'px'); cta.style.setProperty('--my', y + 'px'); return Math.hypot(Math.max(x, w - x), Math.max(y, h - y)); };
    let reach = place(); addEventListener('resize', () => { reach = place(); });
    const tr = { r: 0 };
    gsap.to(tr, { r: 1, ease: 'none', onUpdate: () => cta.style.setProperty('--r', (tr.r * reach * 1.15) + 'px'),
      scrollTrigger: { trigger: cta, start: 'top 75%', end: 'bottom bottom', scrub: .8 } });
    const ct = new SplitText('.cta__t', { type: 'words' });
    gsap.from(ct.words, { autoAlpha: .12, duration: .6, stagger: .08, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top 60%', end: 'top 10%', scrub: true } });
  }
  $$('.t').forEach(c => c.classList.add('in'));

  /* ---------- markets: road, wheel, handoff ---------- */
  const mw = $('#mw'); let wheel = null;
  const cardData = $$('.bento .t').map(t => { const b = $$('.t__btns .btn__t', t).map(x => x.textContent), pct = parseInt($('.t__row b', t).textContent);
    return { src: $('.t__img', t).getAttribute('src'), cat: $('.t__cat span', t).textContent, vol: $$('.t__cat span', t)[1].textContent, q: $('h3', t).textContent, pct,
      yes: b[0] || 'Yes ' + pct + '¢', no: b[1] || 'No ' + (100 - pct) + '¢' }; });
  cardData.push({ final: true });
  if (!reduce) fontsAll.then(() => {
    try { wheel = Wheel.init({ back: $('#mwBack'), front: $('#mwFront'), road: $('#mwRoad'), cards: cardData }); } catch (e) { console.warn(e); }
    if (!wheel) { document.documentElement.classList.add('no-wheel'); ScrollTrigger.refresh(); return; }
    const size = () => wheel.resize(mw.clientWidth, mw.clientHeight); size(); addEventListener('resize', size);
    const lw = new SplitText('#mwLead', { type: 'words' }).words; lw.forEach(w => w.classList.add('w'));
    const gold = $('#mwLead em'), bg = $('#mwBg'), head = $('#mwT'), endEl = $('#mwEnd');
    const c1 = [11, 10, 9], c2 = [235, 228, 214];
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    let active = false, prog = 0;
    const apply = p => {
      const S = (a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
      wheel.progress = p;
      const lit = (p / .31 - .05) / .38; lw.forEach((w, i) => { w.style.opacity = (.16 + .84 * Math.min(1, Math.max(0, lit * lw.length - i))).toFixed(3); });
      gold.style.color = `color-mix(in srgb, var(--g2) ${Math.round(S(.13, .17) * 100)}%, currentColor)`;
      $('#mwLead').style.opacity = 1 - S(.16, .22);
      $('#mwLead').style.transform = (isM ? '' : 'translateY(-50%) ') + `translateY(${-S(.16, .22) * 30}px)`;
      const b = S(.295, .30); bg.style.background = `rgb(${mix(c1, c2, b)})`; const fl = S(.215, .295); bg.style.setProperty('--lit', b >= 1 ? 0 : (fl * fl * 3.6).toFixed(3));
      const hv = S(.3, .37) * (1 - S(.72, .78));
      head.style.opacity = hv; head.style.filter = `blur(${((1 - S(.3, .37)) * 10).toFixed(1)}px)`; head.style.transform = `scale(${(.96 + .04 * S(.3, .37)).toFixed(4)})`;
      endEl.style.opacity = S(.93, .965);
      nav.classList.toggle('is-light', p > .28 && p < .93);
    };
    const loop = t => { if (!active) return; wheel.render(t / 1000); requestAnimationFrame(loop); };
    ScrollTrigger.create({ trigger: mw, start: 'top top', end: () => '+=' + Math.round(innerHeight * (isM ? 5 : 5.6)), pin: true, scrub: true,
      onUpdate: s => { prog = s.progress; apply(prog); },
      onToggle: s => { if (s.isActive && !active) { active = true; requestAnimationFrame(loop); } else if (!s.isActive) { active = false; wheel.render(performance.now() / 1000); } } });
    apply(0); wheel.render(0);
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  });
  else document.documentElement.classList.add('no-wheel');

  /* ---------- product story ---------- */
  const pts = []; let v = .58;
  for (let i = 0; i < 90; i++) { const goal = .58 + .37 * Math.pow(i / 89, 1.4); v += (goal - v) * .18 + (rnd() - .5) * .03; pts.push(Math.min(.97, v)); } pts[89] = .95;
  const xy = (p, i) => [i / 89 * 640, 200 - (p - .3) / .7 * 200];
  const line = pts.map((p, i) => xy(p, i)).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  $('#chartL').setAttribute('d', line); $('#chartA').setAttribute('d', line + ' L640 200 L0 200 Z');
  const end = xy(.95, 89); $('#chartDot').setAttribute('cx', end[0]); $('#chartDot').setAttribute('cy', end[1]);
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
    const sh = a / .95; $('#tkSh').textContent = sh.toFixed(2); $('#tkPay').textContent = money(sh);
    $('#chip100').classList.toggle('is-on', S.chip > .5);
    $('#tkBtn').textContent = S.toast > .5 ? 'Position open' : 'Buy Yes';
    gsap.set('#toast', { autoAlpha: S.toast, y: (1 - S.toast) * -10 });
  };
  const focusOn = (sel, pad = 10) => {
    const t = $(sel), a = app.getBoundingClientRect(), r = t.getBoundingClientRect();
    gsap.to(focus, { x: r.left - a.left - pad, y: r.top - a.top - pad, width: r.width + pad * 2, height: r.height + pad * 2, autoAlpha: 1, duration: .9, ease: 'expo.inOut' });
  };
  const targets = ['#fOdds', '#fSide', '#fAmt', '#fPay'];
  let cur = -1;
  const setStep = i => {
    if (i === cur) return; cur = i;
    $$('#steps li').forEach((li, j) => li.classList.toggle('is-on', j === i));
    focusOn(targets[i], i === 0 ? 12 : 8);
  };
  if (!isM && !reduce) {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: render });
    tl.to(S, { chart: 1, pct: 95, duration: 1 })
      .to(S, { yes: 1, duration: .2 }, 1.2)
      .to(S, { amt: 250, chip: 1, duration: .8 }, 1.8)
      .to(S, { toast: 1, duration: .25 }, 2.9)
      .to({}, { duration: .5 });
    ScrollTrigger.create({ trigger: '#storyPin', start: 'top top', end: '+=230%', pin: true, scrub: .6, animation: tl,
      onUpdate: s => { $('#sprog').style.transform = `scaleX(${s.progress})`; const p = s.progress; setStep(p < .3 ? 0 : p < .46 ? 1 : p < .76 ? 2 : 3); } });
    setStep(0);
  } else {
    Object.assign(S, { chart: 1, pct: 95, yes: 1, amt: 250, chip: 1, toast: 0 }); render();
  }
  render();

  /* ---------- quick markets: dial ---------- */
  // a precision clock face: guilloche, a minute ring, a round hand and a second hand that ticks like a movement
  const NS = 'http://www.w3.org/2000/svg', P = (r, a) => [260 + Math.cos(a) * r, 260 + Math.sin(a) * r];
  const tg = $('#ticks'); let th = '';
  for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2 - Math.PI / 2, big = i % 10 === 0, mid = i % 2 === 0, r1 = big ? 198 : mid ? 203 : 206, r2 = 213;
    const [x1, y1] = P(r1, a), [x2, y2] = P(r2, a); th += `<line ${big ? 'class="big"' : ''} x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
  tg.innerHTML = th; const ticks = $$('line', tg);
  let nh = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2, [x, y] = P(234, a); nh += `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle">${String(i * 5).padStart(2, '0')}</text>`; }
  $('#dNum').innerHTML = nh;
  let gh = ''; for (let r = 10; r < 176; r += 3.4) gh += `<circle cx="260" cy="260" r="${r.toFixed(1)}"/>`;
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, [x1, y1] = P(14, a), [x2, y2] = P(175, a); gh += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
  $('#dGuil').innerHTML = gh;
  const arc = $('#arc'), C = 2 * Math.PI * 190; arc.style.strokeDasharray = C;
  const hR = $('#hRound'), hS = $('#hSec'), head = $('#arcHead');
  const Q = [{ n: 'Bitcoin', t: 'BTC', p: 94820, u: 52 }, { n: 'Litecoin', t: 'LTC', p: 112.4, u: 48 }, { n: 'Gold', t: 'XAU', p: 4312.6, u: 61 }, { n: 'Silver', t: 'XAG', p: 52.18, u: 45 }, { n: 'Oil', t: 'WTI', p: 68.4, u: 51 }];
  const fmt = x => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  Q.forEach(q => { q.o = q.p * (1 + (rnd() - .5) * .02); q.pool = Math.round(40000 + rnd() * 200000); q.pl = Math.round(q.pool / (120 + rnd() * 40)); q.h = Array.from({ length: 12 }, () => rnd() < .53); });
  let sel = 0, round = 900, ts = Date.now() - 214000;
  const ql = $('#qlist');
  ql.innerHTML = Q.map((q, i) => `<li data-i="${i}"><b>${q.n}</b><span class="px"></span><span class="mono tk2">${q.t}</span><span class="ch"></span></li>`).join('');
  const drawQ = () => {
    $$('li', ql).forEach((li, i) => { const q = Q[i], ch = (q.p / q.o - 1) * 100; li.classList.toggle('is-on', i === sel);
      $('.px', li).textContent = fmt(q.p); const c = $('.ch', li); c.textContent = (ch >= 0 ? '▲ +' : '▼ ') + ch.toFixed(2) + '%'; c.className = 'ch ' + (ch >= 0 ? 'up' : 'dn'); });
    const q = Q[sel]; $('#rPool').textContent = '$' + q.pool.toLocaleString('en-US'); $('#rPlay').textContent = q.pl.toLocaleString('en-US'); $('.round__split i').style.setProperty('--u', q.u / 100); $('.round__su').innerHTML = `<span>Up ${q.u}%</span><span>Down ${100 - q.u}%</span>`;
    $('#rHist').innerHTML = q.h.map(u => `<i class="${u ? '' : 'd'}" title="${u ? 'Up' : 'Down'}"></i>`).join('');
    $('#dAsset').textContent = q.n + ' · ' + q.t; $('#dPrice').textContent = fmt(q.p); $('#dUp').textContent = q.u + '¢'; $('#dDn').textContent = (100 - q.u) + '¢'; $('#dUpX').textContent = 'Pays ' + (100 / q.u).toFixed(2) + '×'; $('#dDnX').textContent = 'Pays ' + (100 / (100 - q.u)).toFixed(2) + '×';
  };
  const settle = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };   // a tick with a small overshoot
  const clock = () => {
    const now = Date.now(), el = ((now - ts) / 1000) % round, left = round - el, f = el / round;
    const s = Math.ceil(left), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    const t = (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(ss).padStart(2, '0');
    if (t !== lastT) { lastT = t; roll(t); }
    arc.style.strokeDashoffset = C * (1 - f);
    const ha = f * Math.PI * 2 - Math.PI / 2; head.setAttribute('cx', (260 + Math.cos(ha) * 190).toFixed(2)); head.setAttribute('cy', (260 + Math.sin(ha) * 190).toFixed(2));
    hR.setAttribute('transform', `rotate(${(f * 360).toFixed(3)} 260 260)`);
    const sec = Math.floor(now / 1000), fr = (now % 1000) / 1000, step = fr < .22 ? settle(fr / .22) : 1;
    hS.setAttribute('transform', `rotate(${(((sec - 1 + step) % 60) * 6).toFixed(3)} 260 260)`);
    const lit = Math.round(f * 120); ticks.forEach((tk, i) => tk.classList.toggle('lit', i < lit));
  };
  // rolling digits: each place is a strip of numerals that turns, like the wheels of a counter
  const dTime = $('#dTime'); let lastT = '', cells = [];
  const strip = '<span>' + Array.from({ length: 20 }, (_, i) => `<i>${9 - i % 10}</i>`).join('') + '</span>';
  const roll = t => {
    if (cells.length !== t.length) { dTime.innerHTML = [...t].map(ch => ch === ':' ? '<b class="dc">:</b>' : `<b class="dg">${strip}</b>`).join(''); cells = [...dTime.children].map(el => ({ el, s: el.firstChild, i: -1 })); }
    [...t].forEach((ch, k) => { const c = cells[k]; if (ch === ':') return; const ni = 9 - (+ch);
      if (c.i === ni) return;
      if (c.i < 0) { c.s.classList.add('snap'); c.s.style.transform = `translateY(${-ni}em)`; c.s.offsetHeight; c.s.classList.remove('snap'); c.i = ni; return; }
      if (ni > c.i) { c.s.style.transform = `translateY(${-ni}em)`; c.i = ni; }
      else { const to = ni + 10; c.s.style.transform = `translateY(${-to}em)`; c.i = ni;
        clearTimeout(c.tm); c.tm = setTimeout(() => { c.s.classList.add('snap'); c.s.style.transform = `translateY(${-ni}em)`; c.s.offsetHeight; c.s.classList.remove('snap'); }, 800); } });
  };
  // applied gold batons at the hours
  let bat = ''; for (let i = 0; i < 12; i++) { const big = i % 3 === 0; bat += `<rect x="${260 - (big ? 2.6 : 1.6)}" y="${260 - 170}" width="${big ? 5.2 : 3.2}" height="${big ? 22 : 14}" rx="1" transform="rotate(${i * 30} 260 260)"/>`; }
  $('#dBat').innerHTML = bat;
  $$('.ud__b').forEach(b => b.addEventListener('click', () => { const on = !b.classList.contains('is-on'); $$('.ud__b').forEach(x => x.classList.remove('is-on')); b.classList.toggle('is-on', on); }));
  const clockLoop = () => { clock(); requestAnimationFrame(clockLoop); }; clockLoop();
  drawQ();
  $$('li', ql).forEach(li => li.addEventListener('click', () => { sel = +li.dataset.i; drawQ(); gsap.fromTo('#dAsset, #dPrice', { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'expo.out' }); }));
  setInterval(() => { if (document.hidden) return; const q = Q[Math.floor(Math.random() * Q.length)]; const o = q.p; q.p *= 1 + (Math.random() - .5) * .002; drawQ();
    if (Q[sel] === q) { const p = $('#dPrice'); p.style.fill = q.p > o ? 'var(--yes)' : 'var(--no)'; setTimeout(() => { p.style.fill = ''; }, 600); } }, 1000);
  setInterval(() => { if (!document.hidden && !ql.matches(':hover')) { sel = (sel + 1) % Q.length; drawQ(); gsap.fromTo('#dAsset, #dPrice', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .6 }); } }, 4500);
  $$('#seg button').forEach((b, i) => b.addEventListener('click', () => { $$('#seg button').forEach(x => x.classList.toggle('is-on', x === b)); $('#seg').classList.toggle('is-b', i === 1); round = +b.dataset.r; ts = Date.now() - (i ? 47000000 : 214000) % (round * 1000); }));

  /* ---------- how it works: scenes ---------- */
  if (!isM && !reduce) {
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
  $$('.sc').forEach((c, k) => {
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
  if (!reduce) { gsap.set('.sc__n', { autoAlpha: 0, y: 24 }); ScrollTrigger.create({ trigger: '.sgrid', start: 'top 82%', once: true, onEnter: () => gsap.to('.sc__n', { autoAlpha: 1, y: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }) }); }

  /* ---------- footer: a live block height ---------- */
  let blk = 1284551; setInterval(() => { if (document.hidden) return; blk += 1; $('#blk').textContent = blk.toLocaleString('en-US'); }, 2400);

  /* ---------- gold-flood buttons ---------- */
  const at = (b, e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - r.left) + 'px'); b.style.setProperty('--y', (e.clientY - r.top) + 'px'); b.style.setProperty('--d', Math.hypot(r.width, r.height) * 2.3 + 'px'); };
  document.addEventListener('pointerover', e => { const b = e.target.closest('.btn'); if (!b || b.contains(e.relatedTarget)) return; at(b, e); b.classList.add('is-in'); });
  document.addEventListener('pointerout', e => { const b = e.target.closest('.btn'); if (!b || b.contains(e.relatedTarget)) return; at(b, e); b.classList.remove('is-in'); });

  /* ---------- nav: hides on the way down, turns dark over the light section ---------- */
  const nav = $('#nav'); let ly = 0;
  const onS = y => { nav.classList.toggle('is-solid', y > 40); if (y > 500 && y > ly + 4) nav.classList.add('is-hidden'); else if (y < ly - 4 || y < 500) nav.classList.remove('is-hidden'); ly = y; };
  lenis ? lenis.on('scroll', e => onS(e.scroll)) : addEventListener('scroll', () => onS(scrollY), { passive: true });
  ScrollTrigger.create({ trigger: '.how--stone', start: 'top 40px', end: () => 'bottom ' + (40 + (isM ? 24 : 40)) + 'px', toggleClass: { targets: nav, className: 'is-light' } });
  if (document.documentElement.classList.contains('no-wheel') || reduce) ScrollTrigger.create({ trigger: '.markets', start: 'top 40px', end: () => 'bottom ' + (40 + (isM ? 24 : 40)) + 'px', toggleClass: { targets: nav, className: 'is-light' } });

  ScrollTrigger.sort(); ScrollTrigger.refresh();
  // phone menu
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = on => { document.body.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); menu.setAttribute('aria-hidden', !on); on ? lenis && lenis.stop() : lenis && lenis.start(); };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
