/* Midas ui: shared pieces for the app pages (cards, charts, selects, tabs, live countdowns). */
window.UI = (() => {
  const { $, $$, LS, S, fmtOdds } = Shell;
  const M = window.MIDAS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = {
    mark: '<svg viewBox="0 0 14 14"><path d="M3.5 1.8h7v10.6L7 9.8l-3.5 2.6z"/></svg>',
    search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg>',
    share: '<svg viewBox="0 0 14 14"><path d="M7 1.8v7.4M4.2 4.4L7 1.6l2.8 2.8M2.5 7.5v4.2h9V7.5"/></svg>',
    arr: '<svg class="btn__arr" viewBox="0 0 18 18"><path d="M3 9h11M10 4.5L14.5 9 10 13.5"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 10 10"><path d="M2 3.8L5 6.8 8 3.8"/></svg>',
    check: '<svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.4 2.4 4.6-5"/></svg>',
  };
  const btn = (label, href, cls = '', attrs = '') => `<${href ? 'a href="' + href + '"' : 'button'} class="btn ${cls}" ${attrs}><span class="btn__fill"></span><span class="btn__t">${label}</span></${href ? 'a' : 'button'}>`;
  const tokChip = t => `<span class="tok ${t === 'zkLTC' ? 'tok--ltc' : ''}">${t === 'zkLTC' ? '\u0141' : '$'}</span>`;
  const isMarked = id => S.marks.includes(id);
  const bm = id => `<button class="bm ${isMarked(id) ? 'is-on' : ''}" data-mark="${id}" aria-label="Bookmark" aria-pressed="${isMarked(id)}">${ICON.mark}</button>`;
  const statusPill = end => new Date(end) > Date.now() ? '<span class="pill pill--live">Active</span>' : '<span class="pill pill--closed">Closed</span>';
  const cents = p => Math.round(p) + '\u00a2';

  /* subject emblem: a struck gold coin per category (classical marks for a Midas world), crypto shows its currency sign */
  const G = {
    coins: '<ellipse cx="12" cy="7" rx="6.5" ry="2.4"/><path d="M5.5 7v3.6c0 1.33 2.9 2.4 6.5 2.4s6.5-1.07 6.5-2.4V7"/><path d="M5.5 10.6v3.6c0 1.33 2.9 2.4 6.5 2.4s6.5-1.07 6.5-2.4v-3.6"/><path d="M5.5 14.2v3.4c0 1.33 2.9 2.4 6.5 2.4s6.5-1.07 6.5-2.4v-3.4"/>',
    laurel: '<path d="M14.22 18.05 L17.6 15.73 L19.16 11.95 L18.42 7.93 L15.6 4.96 M14.22 18.05Q15.53 19.54 17.73 18.89Q16.07 17.31 14.22 18.05Z M17.6 15.73Q19.4 16.31 20.75 14.61Q18.63 14.14 17.6 15.73Z M19.16 11.95Q20.92 11.55 21.05 9.49Q19.1 10.15 19.16 11.95Z M18.42 7.93Q19.66 6.74 18.64 5.09Q17.37 6.56 18.42 7.93Z M15.6 4.96Q16.05 3.39 14.36 2.68Q14.03 4.48 15.6 4.96Z M9.78 18.05 L6.4 15.73 L4.84 11.95 L5.58 7.93 L8.4 4.96 M9.78 18.05Q7.93 17.31 6.27 18.89Q8.47 19.54 9.78 18.05Z M6.4 15.73Q5.37 14.14 3.25 14.61Q4.6 16.31 6.4 15.73Z M4.84 11.95Q4.9 10.15 2.95 9.49Q3.08 11.55 4.84 11.95Z M5.58 7.93Q6.63 6.56 5.36 5.09Q4.34 6.74 5.58 7.93Z M8.4 4.96Q9.97 4.48 9.64 2.68Q7.95 3.39 8.4 4.96Z M10.2 19.4 12 18.2l1.8 1.2"/>',
    column: '<path d="M3.8 8.6 12 4.2l8.2 4.4z"/><path d="M5 10.4h14"/><path d="M6.6 10.4v7.4M9.8 10.4v7.4M14.2 10.4v7.4M17.4 10.4v7.4"/><path d="M5 17.8h14M3.8 19.8h16.4"/>',
    gear: '<path d="M11.02 5.68 L11.18 3.64 L12.82 3.64 L12.98 5.68 L15.32 6.53 L16.75 5.07 L18 6.12 L16.82 7.78 L18.06 9.94 L20.09 9.74 L20.38 11.36 L18.4 11.87 L17.97 14.31 L19.65 15.47 L18.83 16.89 L16.99 16.01 L15.08 17.61 L15.63 19.58 L14.09 20.14 L13.24 18.28 L10.76 18.28 L9.91 20.14 L8.37 19.58 L8.92 17.61 L7.01 16.01 L5.17 16.89 L4.35 15.47 L6.03 14.31 L5.6 11.87 L3.62 11.36 L3.91 9.74 L5.94 9.94 L7.18 7.78 L6 6.12 L7.25 5.07 L8.68 6.53Z"/><circle cx="12" cy="12" r="2.6"/>',
    scales: '<path d="M12 5.2v13.6M8.4 19h7.2M5.4 7.6h13.2"/><circle cx="12" cy="4.4" r=".9"/><path d="M5.4 7.6 3 13.2M5.4 7.6l2.4 5.6M3 13.2a2.4 2.4 0 0 0 4.8 0zM18.6 7.6 16.2 13.2M18.6 7.6l2.4 5.6M16.2 13.2a2.4 2.4 0 0 0 4.8 0z"/>',
    lyre: '<path d="M8.2 19.2C5.4 16.6 4.6 11 6.6 5.6c.4-1 1.6-1.1 2-.1M15.8 19.2c2.8-2.6 3.6-8.2 1.6-13.6-.4-1-1.6-1.1-2-.1"/><path d="M6.4 8.4h11.2M7.6 19.2h8.8"/><path d="M10 8.4v10.8M12 8.4v10.8M14 8.4v10.8" opacity=".7"/>',
    drop: '<path d="M12 3.8s5.8 6.2 5.8 10.4a5.8 5.8 0 0 1-11.6 0C6.2 10 12 3.8 12 3.8z"/><path d="M9.2 14.6a2.9 2.9 0 0 0 2.4 2.7" opacity=".7"/>',
    ball: '<circle cx="12" cy="12" r="8"/><path d="M12 8.2l3.4 2.5-1.3 4h-4.2l-1.3-4z"/><path d="M12 4v4.2M15.4 10.7l4.2-1.3M14.1 14.7l2.5 3.6M9.9 14.7l-2.5 3.6M8.6 10.7L4.4 9.4"/>',
    layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5z"/><path d="M4 12.5l8 4.5 8-4.5"/><path d="M4 16.5l8 4.5 8-4.5" opacity=".5"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.3 3.6 5 3.6 8s-1 5.7-3.6 8c-2.6-2.3-3.6-5-3.6-8s1-5.7 3.6-8z"/>'
  };
  G.ingot = '<path d="M3.8 17.6 7.3 10.2h9.4l3.5 7.4z"/><path d="M7.3 10.2 9.1 6.8h5.8l1.8 3.4"/><path d="M9.6 13.9h4.8" opacity=".6"/>';
  const TICON = { XAU: ['ingot', ''], XAG: ['ingot', ' gl--ag'], WTI: ['drop', ''] };
  const SYM = { LTC: '\u0141', BTC: '\u20bf', ETH: '\u039e', SOL: 'S', NEAR: 'N', DOGE: '\u00d0' };
  let glDefs = false;
  const glInit = () => { if (glDefs || !document.body) return; glDefs = true;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="glg" gradientUnits="userSpaceOnUse" x1="4" y1="3" x2="20" y2="21"><stop offset="0" stop-color="#f8e7b6"/><stop offset=".55" stop-color="#f3c960"/><stop offset="1" stop-color="#a8823f"/></linearGradient></defs></svg>'); };
  /* ---------- subject art: each market's subject, decoded into an ordered-dither pixel field ----------
     the Greek/gold imagery of the brand, rendered the way a terminal would see it. one palette per category. */
  const ACC = { Crypto: [250, 206, 100], Sports: [95, 220, 184], Political: [142, 166, 255], Technology: [185, 140, 255], Economy: [236, 222, 184], Culture: [255, 151, 184], News: [142, 166, 255], ag: [206, 212, 222] };
  const SRC = { ltc: [.5, .5], chip: [.5, .45], ballot: [.5, .45], columns: [.5, .35], stadium: [.5, .5], oil: [.5, .45], vault: [.5, .4], scales: [.42, .55], coinhand: [.55, .55], coins: [.5, .55], touch: [.4, .45], statue: [.48, .4], statue_w: [.5, .5], hand_w: [.5, .5], };
  const subj = m => {
    const q = (m.q || '').toLowerCase(), t = m.ticker || '';
    if (t === 'BTC') return 'c:\u20bf'; if (t === 'LTC') return 'ltc'; if (t === 'XAU' || t === 'XAG') return 'vault'; if (t === 'WTI') return 'oil';
    if (t) return 'c:' + (SYM[t] || t.charAt(0));
    if (/satoshi/.test(q)) return 'statue';
    if (/litecoin|\bltc\b|litvm/.test(q)) return 'ltc';
    if (/which coin|altcoin/.test(q)) return 'coins';
    if (/ethereum/.test(q)) return 'c:\u039e'; if (/solana/.test(q)) return 'c:S'; if (/\bnear\b/.test(q)) return 'c:N';
    if (/bitcoin|\bbtc\b/.test(q)) return 'c:\u20bf';
    if (/market cap/.test(q)) return 'coins';
    if (/defi|tvl/.test(q)) return 'vault';
    if (/\bai\b|gpt|agi|lmarena|playstation|model/.test(q)) return 'chip';
    if (/oil|crude/.test(q)) return 'oil';
    if (/parthenon|museum|nato|ukraine/.test(q)) return 'columns';
    if (/war|china|fighter|india|pakistan/.test(q)) return 'scales';
    return ({ Sports: 'stadium', Political: 'ballot', Technology: 'chip', Economy: 'scales', Culture: 'columns' })[m.cat] || 'coinhand';
  };
  const glyph = (m, o = {}) => {
    const s = o.src || subj(m), cat = m.ticker === 'XAG' ? 'ag' : m.ticker ? 'Crypto' : (m.cat || 'Crypto');
    return `<span class="gl px${o.cls ? ' ' + o.cls : ''}" aria-hidden="true"><canvas data-px="${esc(s)}" data-pc="${cat}" data-ps="${esc(m.id || m.ticker || m.q || s)}"${o.dot ? ' data-pd="1"' : ''}></canvas></span>`;
  };
  const PXI = {}, BAY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const coinSrc = sym => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
    let g = x.createRadialGradient(96, 80, 10, 128, 128, 120); g.addColorStop(0, '#d8d8d8'); g.addColorStop(.6, '#6a6a6a'); g.addColorStop(1, '#262626');
    x.beginPath(); x.arc(128, 128, 104, 0, 7); x.fillStyle = g; x.fill();
    x.lineWidth = 7; x.strokeStyle = '#1c1c1c'; x.beginPath(); x.arc(128, 128, 86, 0, 7); x.stroke();
    x.lineWidth = 2; x.strokeStyle = '#bdbdbd'; x.beginPath(); x.arc(128, 128, 80, 0, 7); x.stroke();
    x.font = '600 112px "Geist Mono", ui-monospace, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#141414'; x.fillText(sym, 132, 136); x.fillStyle = '#f2f2f2'; x.fillText(sym, 127, 130);
    return c; };
  const pxSrc = k => PXI[k] || (PXI[k] = new Promise(res => {
    if (k.startsWith('c:')) return (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => res(coinSrc(k.slice(2))));
    const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = 'img/px/' + k + '.webp'; }));
  const pxPaint = async cv => {
    cv.dataset.pxd = '1';
    const k = cv.dataset.px, src = await pxSrc(k); if (!src) return;
    const r = cv.getBoundingClientRect(), W = Math.max(8, r.width), H = Math.max(8, r.height), dpr = Math.min(2, devicePixelRatio || 1);
    const dot = !!cv.dataset.pd, cell = Math.max(2, Math.round((+cv.dataset.pcell || (dot ? Math.max(3, W / 90) : W < 80 ? 1.5 : W / 70)) * dpr));
    const cw = Math.ceil(W * dpr / cell), ch = Math.ceil(H * dpr / cell);
    const rnd = rng(cv.dataset.ps), [fx, fy] = SRC[k] || [.5, .5], z = +cv.dataset.pz || (k.startsWith('c:') ? 1 : 1 + rnd() * .3);
    const sw = src.width, sh = src.height, s = Math.max(cw / sw, ch / sh) * z, vw = cw / s, vh = ch / s;
    const sx = Math.max(0, Math.min(sw - vw, sw * (fx + (cv.dataset.pz ? 0 : (rnd() - .5) * .12)) - vw / 2)), sy = Math.max(0, Math.min(sh - vh, sh * (fy + (cv.dataset.pz ? 0 : (rnd() - .5) * .12)) - vh / 2));
    const o = document.createElement('canvas'); o.width = cw; o.height = ch; const ox = o.getContext('2d', { willReadFrequently: true });
    ox.imageSmoothingQuality = 'high'; ox.drawImage(src, sx, sy, vw, vh, 0, 0, cw, ch);
    const d = ox.getImageData(0, 0, cw, ch).data, L = new Float32Array(cw * ch), hist = new Uint32Array(256);
    for (let i = 0; i < L.length; i++) { const v = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; L[i] = v; hist[v | 0]++; }
    let lo = 0, hi = 255, acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc < L.length * .03) lo = i; if (acc < L.length * .995) hi = i; }
    hi = Math.max(hi, lo + 40);
    const a = ACC[cv.dataset.pc] || ACC.Crypto, mix = (t, w) => `rgb(${a.map(c => Math.round(c * t + 255 * w)).join(',')})`;
    const PAL = [null, mix(.2, 0), mix(.42, 0), mix(.72, 0), mix(.82, .14), mix(.55, .45)], N = PAL.length - 1;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
    const gap = dot ? Math.max(1, Math.round(cell * .28)) : 0;
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      let v = (L[j * cw + i] - lo) / (hi - lo); v = Math.max(0, Math.min(1, v)); v = Math.pow(v, 1.15);
      const lv = Math.min(N, Math.floor(v * N + BAY[(j & 7) * 8 + (i & 7)] / 64)); if (!lv) continue;
      x.fillStyle = PAL[lv]; x.fillRect(i * cell, j * cell, cell - gap, cell - gap);
    }
  };
  const pxIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { pxIO.unobserve(e.target); pxPaint(e.target); } }), { rootMargin: '200px' }) : null;
  const pxScan = (root = document) => $$('canvas[data-px]:not([data-pxo])', root).forEach(cv => { cv.dataset.pxo = '1'; (!pxIO || (cv.clientWidth && cv.clientWidth < 120)) ? pxPaint(cv) : pxIO.observe(cv); });
  new MutationObserver(() => { cancelAnimationFrame(pxScan.r); pxScan.r = requestAnimationFrame(() => pxScan()); }).observe(document.documentElement, { childList: true, subtree: true });
  const pctHtml = p => fmtOdds(p).replace(/[%\u00a2]/, s => '<small>' + s + '</small>');

  /* ---------- prediction card: a living instrument, not a tile ----------
     odds set large, a week of history drawn in gold with a pulse at "now", payout on hover,
     a quiet live-trade line in the footer, and a gold edge that follows the cursor (the touch). */
  const hsh = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const tago = s => s < 5 ? 'just now' : s < 60 ? s + 's ago' : Math.floor(s / 60) + 'm ago';
  const AMTS = [25, 40, 50, 75, 100, 120, 150, 200, 250, 300, 500, 750, 1000, 2500];
  let pmOn = false;
  const pmInit = () => {
    if (pmOn) return; pmOn = true;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="pmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c960" stop-opacity=".24"/><stop offset="1" stop-color="#f3c960" stop-opacity="0"/></linearGradient><linearGradient id="pml" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a2e"/><stop offset=".7" stop-color="#f3c960"/><stop offset="1" stop-color="#ffeab0"/></linearGradient></defs></svg>');
    document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.pm'); if (!c) return; const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); }, { passive: true });
    setInterval(() => {
      if (document.hidden) return; const now = Date.now() / 1000, all = $$('[data-tr]');
      all.forEach(el => { const a = $('[data-ago]', el); if (a) a.textContent = tago(Math.max(0, Math.floor(now - +el.dataset.t))); });
      if (Math.random() > .5) return;
      const vis = all.filter(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      const el = vis[Math.floor(Math.random() * vis.length)]; if (!el) return;
      const sides = el.dataset.sides.split('|'), w = (el.dataset.w || '').split('|').map(Number);
      let k = 0; if (w.length === sides.length && w.every(x => x >= 0)) { let r = Math.random() * w.reduce((x, y) => x + y, 0); while (k < w.length - 1 && (r -= w[k]) > 0) k++; } else k = Math.floor(Math.random() * sides.length);
      const amt = AMTS[Math.floor(Math.random() * AMTS.length)];
      el.dataset.t = now; el.classList.toggle('is-no', k === 1 && sides.length === 2);
      $('b', el).textContent = sides[k]; $('[data-amt]', el).textContent = '$' + amt.toLocaleString('en-US'); $('[data-ago]', el).textContent = 'just now';
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }, 1000);
  };
  const trade = (id, sides, w) => { const h = hsh(id), t0 = 3 + h % 54; let k = 0;
    if (w) { let r = (h >>> 5) % 1000 / 1000 * w.reduce((x, y) => x + y, 0); while (k < w.length - 1 && (r -= w[k]) > 0) k++; }
    const amt = AMTS[(h >>> 9) % AMTS.length];
    return `<span class="pm__tr${k === 1 && sides.length === 2 ? ' is-no' : ''}" data-tr data-sides="${esc(sides.join('|'))}" data-w="${w ? w.join('|') : ''}" data-t="${(Date.now() / 1000 - t0).toFixed(0)}"><i></i><b>${esc(sides[k])}</b><span data-amt>$${amt.toLocaleString('en-US')}</span><span class="pm__sep">\u00b7</span><span data-ago>${tago(t0)}</span></span>`; };
  const pbtn = (k, href, lab, v, alt) => `<a class="pm__b pm__b--${k}" href="${href}"><span class="pm__bl"><i>${lab}</i><i>${alt || '$100 \u2192 $' + Math.round(10000 / Math.max(1, v)).toLocaleString('en-US')}</i></span><b${k === 'y' && alt ? ' data-up' : k === 'n' && alt ? ' data-dn' : ''}>${v == null ? '--' : cents(v)}</b></a>`;
  const sparkSvg = (pts, dir) => { const sp = spark(pts, 200, 56), ex = parseFloat(sp.end[0]), ey = parseFloat(sp.end[1]), c = dir == null ? '' : dir ? ' is-up' : ' is-dn';
    return `<div class="pm__sp${c}"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__sa" d="${sp.area}"/><path class="pm__sl" d="${sp.line}"/></svg><i class="pm__dot" style="left:${(ex / 2).toFixed(2)}%;top:${(ey / 56 * 100).toFixed(2)}%"></i></div>`; };
  const pmTop = (gl, cat, extra, end, id) => `<div class="pm__top">${gl}<span class="pm__cat">${cat}</span>${extra || ''}<span class="pm__end">${end}</span>${bm(id)}</div>`;
  const BOOST = '<span class="pm__boost"><svg viewBox="0 0 12 12"><path d="M6 .8l1.3 3.9L11.2 6 7.3 7.3 6 11.2 4.7 7.3.8 6l3.9-1.3z"/></svg>2\u00d7 points</span>';
  /* header: subject art, a terminal meta line, the question; right slot holds the chance gauge */
  const pmHd = (gl, meta, q, right) => `<div class="pm__hd">${gl}<div class="pm__ht"><span class="pm__meta">${meta}</span><h3 class="pm__q">${q}</h3></div>${right || ''}</div>`;
  const gauge = p => { const v = Math.max(0, Math.min(100, p)), up = v >= 50;
    return `<span class="pm__g ${up ? 'is-up' : 'is-dn'}" aria-label="${Math.round(v)}% chance"><svg viewBox="0 0 60 34" aria-hidden="true"><path class="pm__gt" d="M5 31a25 25 0 0 1 50 0"/><path class="pm__gv" d="M5 31a25 25 0 0 1 50 0" pathLength="100" style="stroke-dasharray:${v.toFixed(1)} 100"/></svg><b>${S.set.odds === 'cents' ? Math.round(v) + '\u00a2' : Math.round(v) + '%'}</b><small>chance</small></span>`; };
  const OC = ['#e8c27a', '#8ea6ff', '#ff97b8', '#5fdcb8'];
  const catMeta = (m, extra) => `<i class="pm__cd" style="--ac:${(ACC[m.cat] || ACC.Crypto).join(',')}"></i>${esc(m.cat)}${m.boosted ? '<em class="pm__bst">2\u00d7 pts</em>' : ''}${extra || ''}`;

  const card = (m, o = {}) => {
    pmInit();
    const p = M.yesPct(m), multi = m.type === 'multi', url = 'market.html?m=' + m.id, live = new Date(m.end) > Date.now();
    const end = live ? `<span class="pm__end"><b data-left="${m.end}">${M.leftTxt(m.end)}</b></span>` : '<span class="pm__end">Closed</span>';
    let body, tr, hd;
    if (multi) {
      const os = m.outcomes.slice(0, 3), more = m.outcomes.length - os.length;
      hd = pmHd(glyph(m), catMeta(m, ` <span class="pm__n">${m.outcomes.length} outcomes</span>`), esc(m.q));
      body = `<div class="pm__mo">${os.map(([n, v], i) => `<a class="pm__o${i ? '' : ' is-lead'}" href="${url}&o=${i}" style="--oc:${OC[i]}"><span class="pm__on">${esc(n)}</span><span class="pm__ob"><i style="--p:${(v / 100).toFixed(3)}"></i></span><span class="pm__op">${pctHtml(v)}</span></a>`).join('')}</div>`;
      tr = trade(m.id, os.map(x => x[0]), os.map(x => x[1]));
      if (more > 0) tr = `<span class="pm__more">+${more}</span>` + tr;
    } else {
      const up = (m.d24 || 0) >= 0;
      hd = pmHd(glyph(m), catMeta(m), esc(m.q), gauge(p));
      body = `<div class="pm__mid">${sparkSvg(series(m.id + '1W', p, 48), up)}<span class="pm__d ${up ? 'up' : 'dn'}">${m.d24 ? (up ? '\u25b2 ' : '\u25bc ') + Math.abs(m.d24).toFixed(1) + ' 24h' : '7d'}</span></div>
        <div class="pm__btns">${pbtn('y', url + '&side=yes', 'Yes', p)}${pbtn('n', url + '&side=no', 'No', 100 - p)}</div>`;
      tr = trade(m.id, ['Yes', 'No'], [p, 100 - p]);
    }
    return `<article class="pm pm--v4${multi ? ' pm--multi' : ''}" data-id="${m.id}"><a class="pm__lnk" href="${url}" aria-label="${esc(m.q)}"></a>${hd}${body}<div class="pm__foot"><span class="pm__vol">${M.money(m.vol)} vol</span>${end}${tr}${bm(m.id)}</div></article>`;
  };

  /* quick round card: same anatomy as a market card, live price against the price to beat */
  const fmtPx = (a, v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: a.dp, maximumFractionDigits: a.dp });
  const qcard = q => { pmInit(); const a = M.asset(q.asset), url = 'market.html?m=' + q.id;
    return `<article class="pm pm--v4 pm--q" data-q="${q.id}"><a class="pm__lnk" href="${url}" aria-label="${a.name} up or down, ${q.frameName}"></a>
      ${pmHd(glyph({ ticker: a.sym }), `<i class="pm__live"></i>${q.frameName} round<span class="pm__end"><b data-cd>--:--</b></span>`, `${a.name} up or down`)}
      <div class="pm__mid"><div class="pm__k"><span class="pm__p pm__p--px" data-now>--</span><span class="pm__ks" data-qs>&nbsp;</span></div>
        <div class="pm__sp pm__sp--q"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__sa" data-qa/><path class="pm__beat" data-qb/><path class="pm__sl" data-ql/></svg><i class="pm__dot" data-qd></i></div></div>
      <div class="pm__btns">${pbtn('y', url + '&side=up', 'Up', null, 'Closes higher')}${pbtn('n', url + '&side=down', 'Down', null, 'Closes lower')}</div>
      <div class="pm__foot"><span class="pm__vol">${M.money(q.vol)} vol</span>${trade(q.id, ['Up', 'Down'])}${bm(q.id)}</div>
    </article>`; };
  const qtick = (root = document) => { const now = Date.now() / 1000;
    $$('[data-q]', root).forEach(el => { const q = M.quick.find(x => x.id === el.dataset.q); if (!q) return; const a = M.asset(q.asset), rd = M.round(q.secs, now, q.off);
      const beat = M.priceAt(a.id, rd.start), cur = M.priceAt(a.id, now), left = Math.max(0, Math.ceil(rd.end - now));
      const h = Math.floor(left / 3600), mi = Math.floor(left % 3600 / 60), se = left % 60;
      const cd = $('[data-cd]', el); if (cd) cd.textContent = h ? `${h}h ${String(mi).padStart(2, '0')}m ${String(se).padStart(2, '0')}s` : `${String(mi).padStart(2, '0')}m ${String(se).padStart(2, '0')}s`;
      const sp = $('.pm__sp--q', el); if (sp) { sp.classList.toggle('is-up', cur >= beat); sp.classList.toggle('is-dn', cur < beat); }
      const n = $('[data-now]', el); if (n) { n.textContent = fmtPx(a, cur); n.classList.toggle('up', cur >= beat); n.classList.toggle('dn', cur < beat); }
      const bt = $('[data-beat]', el); if (bt) bt.textContent = fmtPx(a, beat);
      const u = M.lean(q, cur, beat), up = $('[data-up]', el), dn = $('[data-dn]', el); if (up) up.textContent = cents(u); if (dn) dn.textContent = cents(100 - u);
      const bu = $('[data-bu]', el); if (bu) { bu.style.flex = u; $('[data-bd]', el).style.flex = 100 - u; }
      const qs = $('[data-qs]', el);
      if (qs) { const d = (cur - beat) / beat * 100; qs.innerHTML = `<em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '\u25b2' : '\u25bc'} ${Math.abs(d).toFixed(2)}%</em> vs ${fmtPx(a, beat)}`; }
      const ql = $('[data-ql]', el);
      if (ql) { // the round so far, drawn across the full round so the line walks toward the close
        const N = 44, t1 = Math.min(now, rd.end), pts = []; for (let i = 0; i <= N; i++) { const t = rd.start + (t1 - rd.start) * i / N; pts.push([t, M.priceAt(a.id, t)]); }
        let mn = Math.min(beat, ...pts.map(x => x[1])), mx = Math.max(beat, ...pts.map(x => x[1])); const pad = (mx - mn) * .18 || beat * .001; mn -= pad; mx += pad;
        const X = t => ((t - rd.start) / (rd.end - rd.start) * 200), Y = v => (56 - (v - mn) / (mx - mn) * 56);
        const d = 'M' + pts.map(([t, v]) => X(t).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L'), ex = X(pts[N][0]), ey = Y(pts[N][1]);
        ql.setAttribute('d', d); $('[data-qa]', el).setAttribute('d', d + ` L${ex.toFixed(1)} 56 L0 56Z`); $('[data-qb]', el).setAttribute('d', `M0 ${Y(beat).toFixed(1)} L200 ${Y(beat).toFixed(1)}`);
        const dot = $('[data-qd]', el); dot.style.left = (ex / 2).toFixed(2) + '%'; dot.style.top = (ey / 56 * 100).toFixed(2) + '%';
      } });
  };


  /* feature card (boosted): the card plus a week of odds, drawn from data */
  const spark = (pts, w = 400, h = 120) => { const n = pts.length, mn = Math.min(...pts) - 4, mx = Math.max(...pts) + 4;
    const P = pts.map((v, i) => [(i / (n - 1) * w).toFixed(1), (h - (v - mn) / (mx - mn) * h).toFixed(1)]);
    const d = 'M' + P.map(p => p.join(' ')).join(' L'); return { line: d, area: d + ` L${w} ${h} L0 ${h}Z`, end: P[n - 1] }; };
  const fcard = m => { pmInit();
    const p = M.yesPct(m), url = 'market.html?m=' + m.id, up = (m.d24 || 0) >= 0;
    return `<article class="pm pm--v4 pm--f" data-id="${m.id}"><a class="pm__lnk" href="${url}" aria-label="${esc(m.q)}"></a>
      <div class="pm--f__l">
        ${pmHd(glyph(m), catMeta(m, `<span class="pm__end"><b data-left="${m.end}">${M.leftTxt(m.end)}</b></span>`), esc(m.q))}
        <div class="pm__k"><span class="pm__p">${pctHtml(p)}</span><span class="pm__ks">${S.set.odds === 'cents' ? 'per Yes share' : 'chance'}${m.d24 ? `<em class="${up ? 'up' : 'dn'}">${up ? '\u25b2' : '\u25bc'} ${Math.abs(m.d24).toFixed(1)} this week</em>` : ''}</span></div>
        <div class="pm__btns">${pbtn('y', url + '&side=yes', 'Yes', p)}${pbtn('n', url + '&side=no', 'No', 100 - p)}</div>
      </div>
      <div class="pm--f__r">${sparkSvg(series(m.id + '1W', p, 72), up)}<p class="pm--f__x"><span>7 days ago</span><span>Now</span></p></div>
      <div class="pm__foot"><span class="pm__vol">${M.money(m.vol)} vol</span>${trade(m.id, ['Yes', 'No'], [p, 100 - p])}${bm(m.id)}</div>
    </article>`; };


  /* ---------- live price strip: the five quick assets, ticking ---------- */
  const priceStrip = pxs => {
    if (!pxs) return;
    pxs.innerHTML = M.assets.map(a => { const q = M.quick.find(x => x.asset === a.id) || {}; return `<a class="pxs__i" href="${q.id ? 'market.html?m=' + q.id : 'quick.html'}" data-pa="${a.id}">${UI.glyph({ ticker: a.sym })}<span class="pxs__s">${a.sym}</span><b data-pp>--</b><em data-pch>--</em><svg viewBox="0 0 60 18" preserveAspectRatio="none" aria-hidden="true"><path data-psp/></svg></a>`; }).join('') + '<a class="pxs__all" href="quick.html">Quick markets</a>';
    const tickP = () => { const now = Date.now() / 1000;
      $$('[data-pa]', pxs).forEach(el => { const a = M.asset(el.dataset.pa), cur = M.priceAt(a.id, now), o = M.priceAt(a.id, now - 86400), d = (cur - o) / o * 100, up = d >= 0;
        $('[data-pp]', el).textContent = UI.fmtPx(a, cur); const c = $('[data-pch]', el); c.textContent = (up ? '+' : '') + d.toFixed(2) + '%'; c.className = up ? 'up' : 'dn';
        const pts = Array.from({ length: 24 }, (_, i) => { let v = 0; for (let j = 0; j < 9; j++) v += M.priceAt(a.id, now - 86400 + i * 3600 + j * 400); return v / 9; }); pts.push(cur); const mn = Math.min(...pts), mx = Math.max(...pts);
        const p = $('[data-psp]', el); p.setAttribute('d', 'M' + pts.map((v, i) => (i / 24 * 60).toFixed(1) + ' ' + (17 - (v - mn) / (mx - mn || 1) * 16).toFixed(1)).join(' L')); p.setAttribute('class', up ? 'up' : 'dn'); }); };
    tickP(); setInterval(() => { if (!document.hidden) tickP(); }, 1000);
  };

  /* signed-out panel: what you get, shown as an empty preview of the real figures (no imagery) */
  const lock = (title, text, tiles) => `<section class="panel lock"><div class="lock__c"><span class="gl" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg></span><h2>${title}</h2><p>${text}</p>${btn('Connect wallet', '', '', 'data-connect')}</div>
    <div class="lock__pv" aria-hidden="true">${tiles.map(([l, v]) => `<div class="lock__t"><span>${l}</span><b>${v}</b><i></i></div>`).join('')}</div></section>`;

  /* bookmarks (delegated) */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mark]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const id = b.dataset.mark; let mk = S.marks; const on = !mk.includes(id); mk = on ? [...mk, id] : mk.filter(x => x !== id); LS.set('marks', mk);
    $$(`[data-mark="${id}"]`).forEach(x => { x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    Shell.toast(on ? 'Bookmarked' : 'Bookmark removed', null, 'info'); document.dispatchEvent(new CustomEvent('marks'));
  });

  /* live countdowns */
  setInterval(() => { if (document.hidden) return; $$('[data-left]').forEach(el => { el.textContent = M.leftTxt(el.dataset.left); }); }, 1000);

  /* deterministic random */
  const rng = seed => { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; s = s % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  /* a probability path that wanders and lands on `end` */
  /* believable odds history: a random walk with momentum and a few news jumps, bridged so it lands on the live value */
  const series = (seed, end, n = 120, startish) => {
    const r = rng(seed); const start = startish ?? Math.max(6, Math.min(94, end + (r() - .5) * 46));
    const walk = [0]; let mom = 0;
    const jumps = new Set([Math.floor(r() * n * .5 + n * .15), Math.floor(r() * n * .3 + n * .6)]);
    for (let i = 1; i < n; i++) {
      mom = mom * .82 + (r() - .5) * 1.5;
      let step = mom + (r() - .5) * .9;
      if (jumps.has(i)) step += (r() < .5 ? -1 : 1) * (4 + r() * 7);
      walk.push(walk[i - 1] + step);
    }
    const out = walk.map((w, i) => { const t = i / (n - 1); return start + (end - start) * t + (w - walk[n - 1] * t); });
    const room = Math.min(end, 100 - end, 45);   // keep the wander inside sensible bounds near 0 or 100
    const dev = Math.max(...out.map((v, i) => Math.abs(v - (start + (end - start) * i / (n - 1))))) || 1;
    const k = Math.min(1, Math.max(8, room) / dev);
    for (let i = 0; i < n; i++) { const base = start + (end - start) * i / (n - 1); out[i] = Math.max(1, Math.min(99, base + (out[i] - base) * k + (i < n - 1 ? (r() - .5) * Math.min(1.4, room * .12 + .3) : 0))); }
    out[n - 1] = end; return out;
  };

  /* line chart with hover readout. lines: [{ name, color, pts }], labels: x labels array (same length) */
  const chart = (wrap, lines, o = {}) => {
    const n = lines[0].pts.length; const min = o.min ?? 0, max = o.max ?? 100; const unit = o.unit || '%';
    const W = 1000, H = 300, PB = 22, PR = o.pr ?? Math.round(1000 * 46 / (wrap.clientWidth || 800));
    const X = i => i / (n - 1) * (W - PR), Yv = v => (1 - (v - min) / (max - min)) * (H - PB);
    const ticks = o.ticks || [0, 25, 50, 75, 100];
    const g = '<g class="ch__grid">' + ticks.map(t => `<line x1="0" x2="${W - PR}" y1="${Yv(t)}" y2="${Yv(t)}"/>`).join('') + '</g>';
    const ax = axes(ticks.map(t => [Yv(t) / H, o.fmt ? o.fmt(t) : t + unit]), o.labels || [], (W - PR) / W);
    const paths = lines.map(L => { const d = L.pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yv(v).toFixed(1)).join(' ');
      return (L.fill ? `<path d="${d} L${X(n - 1)} ${H - PB} L0 ${H - PB}Z" fill="url(#chf)" opacity=".9"/>` : '') + `<path class="ch__ln" d="${d}" stroke="${L.color}" ${L.dash ? 'stroke-dasharray="4 5"' : ''}/>` +
        `<circle cx="${X(n - 1)}" cy="${Yv(L.pts[n - 1])}" r="4" fill="${L.color}"/>`; }).join('');
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="chf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lines[0].color}" stop-opacity=".16"/><stop offset="1" stop-color="${lines[0].color}" stop-opacity="0"/></linearGradient></defs>${g}${o.extra || ''}${paths}</svg>${ax}<i class="ch__hv"></i><div class="ch__tip"></div>`;
    // keep dots round: svg is stretched, so redraw circles as html would be heavier; use vector-effect on lines and accept slight oval at extremes
    const hv = $('.ch__hv', wrap), tip = $('.ch__tip', wrap);
    wrap.onpointermove = e => { const r = wrap.getBoundingClientRect(); const fx = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width * (W - PR) / W))); const i = Math.round(fx * (n - 1));
      const px = X(i) / W * r.width; hv.style.left = px + 'px'; tip.style.left = Math.max(60, Math.min(r.width - 60, px)) + 'px';
      tip.innerHTML = (o.tipLabel ? `<span style="color:var(--dim)">${o.tipLabel(i, n)}</span><br>` : '') + lines.map(L => `<span style="color:${L.color}">${esc(L.name)}</span> ${o.fmt ? o.fmt(L.pts[i]) : L.pts[i].toFixed(1) + unit}`).join('<br>'); };
  };

  /* axis labels as html, positioned in % of the plot so they never stretch with the svg */
  const axes = (ys, xs, plotW) => '<div class="ch__ax">' + ys.map(([f, t]) => `<span class="ch__y" style="top:${(f * 100).toFixed(2)}%;left:${(plotW * 100).toFixed(2)}%">${t}</span>`).join('') +
    xs.map((l, i) => `<span class="ch__x" style="left:${(i / (xs.length - 1) * plotW * 100).toFixed(2)}%;transform:translateX(${i === 0 ? 0 : i === xs.length - 1 ? -100 : -50}%)">${l}</span>`).join('') + '</div>';

  /* simple select menus: .sel > .sel__b + .sel__m buttons[data-v] */
  const sel = (el, onPick) => {
    const b = $('.sel__b', el);
    b.addEventListener('click', e => { e.stopPropagation(); const o = el.classList.contains('is-open'); $$('.sel.is-open').forEach(s => s.classList.remove('is-open')); el.classList.toggle('is-open', !o); });
    $$('.sel__m button', el).forEach(x => x.addEventListener('click', () => { $$('.sel__m button', el).filter(y => y.dataset.g === x.dataset.g).forEach(y => y.classList.toggle('is-on', y === x)); onPick(x.dataset.v, x, x.dataset.g); if (!x.dataset.g) el.classList.remove('is-open'); }));
  };
  document.addEventListener('click', e => { if (!e.target.closest('.sel')) $$('.sel.is-open').forEach(s => s.classList.remove('is-open')); });

  /* tabs: container with .tab[data-t] and panels [data-p] */
  const tabs = (root, onTab) => { $$('.tab', root).forEach(t => t.addEventListener('click', () => { $$('.tab', root).forEach(x => x.classList.toggle('is-on', x === t)); onTab && onTab(t.dataset.t); })); };

  /* reveal on scroll (light touch, no library) */
  const reveal = () => { if (S.set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'both' }); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    $$('[data-rv]').forEach(el => io.observe(el)); };

  const nameAv = n => { const s = n.replace(/[^A-Za-z0-9]/g, ''); return (s.slice(0, 2) || 'MI').toUpperCase(); };
  const ago = mins => mins < 1 ? 'just now' : mins < 60 ? Math.round(mins) + 'm ago' : mins < 1440 ? Math.round(mins / 60) + 'h ago' : Math.round(mins / 1440) + 'd ago';

  const tight = (root = document) => $$('.sx__c b, .lock__t b, .ch__big, .tile__n, .pd__pnl, .ph__stat b, .mc__p, .qc__cd, .fc b, .acct__bal dd, .tt__win b', root).forEach(el => {
    if (el.dataset.tight === el.textContent) return; el.innerHTML = el.innerHTML.replace(/([,.])(?=\d)/g, '<span class="pn">$1</span>'); el.dataset.tight = el.textContent; });
  new MutationObserver(() => { cancelAnimationFrame(tight.r); tight.r = requestAnimationFrame(() => tight()); }).observe(document.body, { childList: true, subtree: true, characterData: true });

  return { priceStrip, gauge, OC, ACC, pmHd, pxScan, subj, pmInit, trade, hsh, lock, fcard, spark, qcard, qtick, fmtPx, glyph, pctHtml, axes, tight, esc, ICON, btn, tokChip, bm, card, statusPill, cents, rng, series, chart, sel, tabs, reveal, nameAv, ago };
})();
