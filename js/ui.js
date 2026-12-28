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

  /* icons: one line-drawn set in gold. Greek marks for the subjects (laurel, temple, scales, lyre, sun), and the
     currency's own mark for crypto. No colour coding: colour is kept for Yes and No. */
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
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.3 3.6 5 3.6 8s-1 5.7-3.6 8c-2.6-2.3-3.6-5-3.6-8s1-5.7 3.6-8z"/>',
    ingot: '<path d="M3.8 17.6 7.3 10.2h9.4l3.5 7.4z"/><path d="M7.3 10.2 9.1 6.8h5.8l1.8 3.4"/><path d="M9.6 13.9h4.8" opacity=".6"/>',
    ltc: '<path class="fl" d="M10.3 4h4l-2.35 8.55 2.75-1-.55 2-2.75 1-.75 2.75h7.1l-.75 2.7H5.9l1.45-5.25-1.95.7.55-2 1.95-.7z"/>',
    litvm: '<g class="fl" transform="translate(3.6 3.7) scale(.341)"><path d="M12.8471 35.1047V8.88962C12.8471 7.70799 11.4237 7.11043 10.5802 7.93798L0.399504 17.9266C0.14397 18.1773 0 18.5203 0 18.8783V47.4064C0 48.1427 0.596893 48.7396 1.33319 48.7396H29.2815C29.624 48.7396 29.9533 48.6078 30.2013 48.3715L40.3113 38.7362C41.1823 37.906 40.5947 36.4379 39.3915 36.4379H14.1803C13.444 36.4379 12.8471 35.841 12.8471 35.1047Z"/><path d="M23.6716 0.355228L14.7144 9.4617C14.5156 9.66374 14.6588 10.0053 14.9422 10.0053H26.8009C26.9774 10.0053 27.1205 10.1483 27.1205 10.3248V22.4668C27.1205 22.6433 27.2635 22.7863 27.44 22.7863H39.4222C39.5987 22.7863 39.7417 22.9294 39.7417 23.1058V34.3166C39.7417 34.6013 40.0859 34.7439 40.2872 34.5426L49.2339 25.5959C49.2938 25.5359 49.3275 25.4547 49.3275 25.3699V12.881C49.3275 12.7046 49.1844 12.5615 49.008 12.5615H37.0258C36.8493 12.5615 36.7062 12.4184 36.7062 12.242V0.579291C36.7062 0.402822 36.5632 0.259766 36.3867 0.259766H23.8994C23.8137 0.259766 23.7316 0.294159 23.6716 0.355228Z"/></g>',
    btc: '<path d="M8.6 6.6h5a2.65 2.65 0 0 1 0 5.3h-5zM8.6 11.9h5.6a2.75 2.75 0 0 1 0 5.5H8.6zM6.9 6.6h1.7M6.9 17.4h1.7M10.5 4.4v2.2M13.1 4.4v2.2M10.5 17.4v2.2M13.1 17.4v2.2"/>',
    eth: '<path d="M12 3.6l5.3 8.7L12 15.4l-5.3-3.1zM12 9.9l5.3 2.4M12 9.9l-5.3 2.4M12 3.6v6.3M7.1 15l4.9 5.4 4.9-5.4-4.9 2.9z"/>',
    sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.6v2.6M12 17.8v2.6M3.6 12h2.6M17.8 12h2.6M6.1 6.1l1.8 1.8M16.1 16.1l1.8 1.8M17.9 6.1l-1.8 1.8M7.9 16.1l-1.8 1.8"/>',
    orbit: '<circle cx="12" cy="12" r="3.4"/><path d="M8.9 9.9C5.7 11.8 3.7 14 4.3 15.2c.8 1.5 5 .7 9.4-1.7s7.4-5.6 6.6-7.1c-.6-1.2-3.4-1-6.9.3"/><circle cx="18.6" cy="14.6" r=".9"/>'
  };
  const ICON_FOR = [[/litvm/i, 'litvm'], [/litecoin|\bltc\b/i, 'ltc'], [/bitcoin|\bbtc\b/i, 'btc'], [/ether|\beth\b/i, 'eth'], [/oil|crude/i, 'drop'], [/gold|silver/i, 'ingot'], [/defi|tvl/i, 'layers']];
  const CAT = { Crypto: 'coins', Sports: 'laurel', Politics: 'column', Technology: 'gear', Economy: 'scales', Culture: 'lyre', Science: 'orbit' };
  const glyph = (m, cls = '') => { const k = m.icon || (ICON_FOR.find(([re]) => re.test(m.q || '')) || [])[1] || CAT[m.cat] || 'coins';
    return `<span class="gl${m.sym === 'XAG' ? ' gl--ag' : ''}${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 24 24">${G[k] || G.coins}</svg></span>`; };
  const pctHtml = p => fmtOdds(p).replace(/[%\u00a2]/, s => '<small>' + s + '</small>');

  /* ---------- the market card: question, odds, a week of history, Yes or No ---------- */
  const OC = ['#dfbf7a', '#efe8da', '#8fb3c9', '#b8845a'];
  const delta = (v, tail = '') => Math.abs(v) < .05 ? `<span class="dt">No change${tail}</span>` : `<span class="dt ${v > 0 ? 'up' : 'dn'}"><i class="tri"></i>${Math.abs(v).toFixed(1)}${tail ? `<em>${tail}</em>` : ''}</span>`;
  const spark = (pts, w = 200, h = 56) => { const n = pts.length; let mn = Math.min(...pts), mx = Math.max(...pts); const pad = Math.max(0, 8 - (mx - mn)) / 2 + 1; mn -= pad; mx += pad;
    const P = pts.map((v, i) => [(i / (n - 1) * w).toFixed(1), (h - (v - mn) / (mx - mn) * h).toFixed(1)]);
    const d = 'M' + P.map(p => p.join(' ')).join(' L'); return { line: d, end: P[n - 1] }; };
  const sparkSvg = pts => { const sp = spark(pts); return `<div class="pm__sp"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__sl" d="${sp.line}"/></svg><i class="pm__dot" style="top:${(sp.end[1] / 56 * 100).toFixed(2)}%"></i></div>`; };
  const pbtn = (k, href, lab, v, at = '') => `<a class="yn yn--${k}" href="${href}">${lab}<b${at}>${v == null ? '--' : cents(v)}</b></a>`;
  const head = (gl, meta, id) => `<header class="pm__h">${gl}<span class="pm__meta">${meta}</span>${bm(id)}</header>`;
  const meta = m => `<b>${esc(m.cat)}</b>${m.boosted ? '<span class="pm__bst">2\u00d7 points</span>' : ''}`;
  const foot = (l, r) => `<footer class="pm__f"><span>${l}</span><span>${r}</span></footer>`;

  const card = m => {
    const p = M.yesPct(m), multi = m.type === 'multi', url = 'market.html?m=' + m.id; let body;
    if (multi) body = `<div class="pm__mo">${m.outcomes.slice(0, 3).map(([n, v], i) => `<a class="pm__o" href="${url}&o=${i}"><span>${esc(n)}</span><b>${pctHtml(v)}</b><i style="--p:${(v / 100).toFixed(3)}"></i></a>`).join('')}</div>`;
    else body = `<div class="pm__mid"><div><span class="pm__p">${pctHtml(p)}</span>${m.hist ? delta(M.change(m), ' today') : '<span class="dt">Opening odds</span>'}</div>${m.hist ? sparkSvg(M.histOf(m)) : ''}</div>
      <div class="pm__btns">${pbtn('y', url + '&side=yes', 'Yes', p)}${pbtn('n', url + '&side=no', 'No', 100 - Math.round(p))}</div>`;
    return `<article class="pm" data-id="${m.id}"><a class="pm__lnk" href="${url}" aria-label="${esc(m.q)}"></a>${head(glyph(m), meta(m), m.id)}<h3 class="pm__q">${esc(m.q)}</h3>${body}${foot(M.money(m.vol) + ' volume', multi && m.outcomes.length > 3 ? `${m.outcomes.length} outcomes` : M.days(m.end))}</article>`;
  };

  /* quick round card: the same anatomy, with the live price against the price to beat */
  const fmtPx = (a, v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: a.dp, maximumFractionDigits: a.dp });
  const cdTxt = left => { const h = Math.floor(left / 3600), m = String(Math.floor(left % 3600 / 60)).padStart(2, '0'), s = String(left % 60).padStart(2, '0'); return h ? `${h}:${m}:${s}` : `${m}:${s}`; };
  const roundName = q => q.frame === '1d' ? 'Daily round' : q.frameName.replace(/s$/, '').replace(' min', ' minute') + ' round';
  const qcard = q => { const a = M.asset(q.asset), url = 'market.html?m=' + q.id;
    return `<article class="pm pm--q" data-q="${q.id}"><a class="pm__lnk" href="${url}" aria-label="${a.name} up or down, ${roundName(q)}"></a>
      ${head(glyph(a), `<b>${roundName(q)}</b><span class="pm__cd" data-cd>--:--</span>`, q.id)}<h3 class="pm__q">${a.name} up or down</h3>
      <div class="pm__mid"><div><span class="pm__p pm__p--px" data-now>--</span><span class="dt" data-qs>&nbsp;</span></div>
        <div class="pm__sp pm__sp--q"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__beat" data-qb/><path class="pm__sl" data-ql/></svg><i class="pm__dot" data-qd></i></div></div>
      <div class="pm__btns">${pbtn('y', url + '&side=up', 'Up', null, ' data-up')}${pbtn('n', url + '&side=down', 'Down', null, ' data-dn')}</div>
      ${foot('Price to beat <b data-beat>--</b>', M.money(q.vol, 0) + ' volume')}</article>`; };
  const qtick = (root = document) => { const now = Date.now() / 1000;
    $$('[data-q]', root).forEach(el => { const q = M.quick.find(x => x.id === el.dataset.q); if (!q) return; const a = M.asset(q.asset), rd = M.round(q.secs, now), set = (k, v) => { const e = $(`[data-${k}]`, el); if (e) e.textContent = v; };
      const beat = M.priceAt(a.id, rd.start), cur = M.priceAt(a.id, now), d = (cur - beat) / beat * 100, u = M.lean(q, cur, beat, now);
      set('cd', cdTxt(Math.max(0, Math.ceil(rd.end - now)))); set('now', fmtPx(a, cur)); set('beat', fmtPx(a, beat)); set('up', cents(u)); set('dn', cents(100 - u));
      const qs = $('[data-qs]', el); if (qs) { qs.className = 'dt ' + (d >= 0 ? 'up' : 'dn'); qs.innerHTML = `<i class="tri"></i>${Math.abs(d).toFixed(2)}%<em> this round</em>`; }
      const ql = $('[data-ql]', el);
      if (ql) { // the round so far, drawn across the full round so the line walks toward the close
        const N = 48, pts = Array.from({ length: N + 1 }, (_, i) => { const t = rd.start + (now - rd.start) * i / N; return [t, M.priceAt(a.id, t)]; });
        let mn = Math.min(beat, ...pts.map(x => x[1])), mx = Math.max(beat, ...pts.map(x => x[1])); const pad = (mx - mn) * .18 || beat * .001; mn -= pad; mx += pad;
        const X = t => (t - rd.start) / q.secs * 200, Y = v => 56 - (v - mn) / (mx - mn) * 56, e = pts[N];
        ql.setAttribute('d', 'M' + pts.map(([t, v]) => X(t).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L')); $('[data-qb]', el).setAttribute('d', `M0 ${Y(beat).toFixed(1)} L200 ${Y(beat).toFixed(1)}`);
        const dot = $('[data-qd]', el); dot.style.left = (X(e[0]) / 2).toFixed(2) + '%'; dot.style.top = (Y(e[1]) / 56 * 100).toFixed(2) + '%';
        $('.pm__sp', el).className = 'pm__sp pm__sp--q ' + (d >= 0 ? 'is-up' : 'is-dn');
      } });
  };

  /* ---------- live prices: the five assets behind the quick rounds ---------- */
  const priceStrip = el => { if (!el) return;
    el.innerHTML = M.assets.map(a => `<a class="pxs__i" href="market.html?m=q-${a.id}-1h" data-pa="${a.id}">${glyph(a)}<span class="pxs__n">${a.name}</span><b data-pp>--</b><span class="dt" data-pch>--</span></a>`).join('');
    const tick = () => { const now = Date.now() / 1000; $$('[data-pa]', el).forEach(x => { const a = M.asset(x.dataset.pa), cur = M.priceAt(a.id, now), o = M.priceAt(a.id, now - 86400), d = (cur - o) / o * 100, c = $('[data-pch]', x);
      $('[data-pp]', x).textContent = fmtPx(a, cur); c.innerHTML = `<i class="tri"></i>${Math.abs(d).toFixed(2)}%`; c.className = 'dt ' + (d >= 0 ? 'up' : 'dn'); }); };
    tick(); setInterval(() => { if (!document.hidden) tick(); }, 1000); };

  /* signed-out panel: what you get, shown as an empty preview of the real figures (no imagery) */
  const lock = (title, text, tiles) => `<section class="panel lock"><div class="lock__c"><span class="gl gl--lg" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg></span><h2>${title}</h2><p>${text}</p>${btn('Connect wallet', '', '', 'data-connect')}</div>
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

  const nameAv = n => { const s = n.replace(/^0x/i, '').replace(/[^A-Za-z0-9]/g, ''); return (s.slice(0, 2) || 'MI').toUpperCase(); };
  const ago = mins => mins < 1 ? 'just now' : mins < 60 ? Math.round(mins) + 'm ago' : mins < 1440 ? Math.round(mins / 60) + 'h ago' : Math.round(mins / 1440) + 'd ago';

  return { priceStrip, delta, OC, lock, spark, qcard, qtick, roundName, cdTxt, fmtPx, glyph, pctHtml, axes, esc, ICON, btn, tokChip, bm, card, statusPill, cents, rng, chart, sel, tabs, reveal, nameAv, ago };
})();
