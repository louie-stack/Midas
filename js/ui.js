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

  /* subject glyph: an asset ticker or a line icon, never a photo */
  const G = {
    chart: '<path d="M4 16.5l4.5-4.5 3.5 3 7-7.5"/><path d="M14.5 7.5H19V12"/>',
    layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5z"/><path d="M4 12.5l8 4.5 8-4.5"/><path d="M4 16.5l8 4.5 8-4.5" opacity=".45"/>',
    trophy: '<path d="M8 4.5h8V9a4 4 0 01-8 0z"/><path d="M8 6.5H5.5a2.5 2.5 0 002.8 3.4M16 6.5h2.5a2.5 2.5 0 01-2.8 3.4"/><path d="M12 13v3.5M9 19.5h6M10 16.5h4"/>',
    landmark: '<path d="M4 9l8-4.5L20 9"/><path d="M6 10v7.5M10 10v7.5M14 10v7.5M18 10v7.5"/><path d="M4 19.5h16"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3"/>',
    drop: '<path d="M12 4s5.5 6 5.5 10a5.5 5.5 0 01-11 0C6.5 10 12 4 12 4z"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.3 3.6 5 3.6 8s-1 5.7-3.6 8c-2.6-2.3-3.6-5-3.6-8s1-5.7 3.6-8z"/>',
    spark: '<path d="M12 4l1.8 6.2L20 12l-6.2 1.8L12 20l-1.8-6.2L4 12l6.2-1.8z"/>',
    ball: '<circle cx="12" cy="12" r="8"/><path d="M12 8.2l3.4 2.5-1.3 4h-4.2l-1.3-4z"/><path d="M12 4v4.2M15.4 10.7l4.2-1.3M14.1 14.7l2.5 3.6M9.9 14.7l-2.5 3.6M8.6 10.7L4.4 9.4"/>',
  };
  const glyph = m => {
    const q = (m.q || '').toLowerCase();
    if (m.icon && G[m.icon]) return `<span class="gl" aria-hidden="true"><svg viewBox="0 0 24 24">${G[m.icon]}</svg></span>`;
    const tick = m.ticker || (/litecoin|\bltc\b|litvm/.test(q) ? 'LTC' : /bitcoin|\bbtc\b|satoshi/.test(q) ? 'BTC' : /ethereum|\beth\b/.test(q) ? 'ETH' : /solana|\bsol\b/.test(q) ? 'SOL' : /\bnear\b/.test(q) ? 'NEAR' : '');
    if (tick) return `<span class="gl gl--t" aria-hidden="true">${tick}</span>`;
    const k = /defi|tvl/.test(q) ? 'layers' : /oil|crude/.test(q) ? 'drop' : /champions league|ballon|football|uefa|vs\./.test(q) ? 'ball'
      : ({ Crypto: 'chart', Sports: 'trophy', Political: 'landmark', Technology: 'chip', Economy: 'chart', Culture: 'spark', News: 'globe' })[m.cat] || 'chart';
    return `<span class="gl" aria-hidden="true"><svg viewBox="0 0 24 24">${G[k]}</svg></span>`;
  };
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
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="pmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2bf74" stop-opacity=".24"/><stop offset="1" stop-color="#e2bf74" stop-opacity="0"/></linearGradient><linearGradient id="pml" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a2e"/><stop offset=".7" stop-color="#e2bf74"/><stop offset="1" stop-color="#f6e3ae"/></linearGradient></defs></svg>');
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
  const sparkSvg = pts => { const sp = spark(pts, 200, 56), ex = parseFloat(sp.end[0]), ey = parseFloat(sp.end[1]);
    return `<div class="pm__sp"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__sa" d="${sp.area}"/><path class="pm__sl" d="${sp.line}"/></svg><i class="pm__dot" style="left:${(ex / 2).toFixed(2)}%;top:${(ey / 56 * 100).toFixed(2)}%"></i></div>`; };
  const pmTop = (gl, cat, extra, end, id) => `<div class="pm__top">${gl}<span class="pm__cat">${cat}</span>${extra || ''}<span class="pm__end">${end}</span>${bm(id)}</div>`;
  const BOOST = '<span class="pm__boost"><svg viewBox="0 0 12 12"><path d="M6 .8l1.3 3.9L11.2 6 7.3 7.3 6 11.2 4.7 7.3.8 6l3.9-1.3z"/></svg>2\u00d7 points</span>';

  const card = (m, o = {}) => {
    pmInit();
    const p = M.yesPct(m), multi = m.type === 'multi', url = 'market.html?m=' + m.id, live = new Date(m.end) > Date.now();
    const top = pmTop(glyph(m), esc(m.cat), m.boosted ? BOOST : '', live ? `<b data-left="${m.end}">${M.leftTxt(m.end)}</b>` : 'Closed', m.id);
    let body, tr;
    if (multi) {
      const os = m.outcomes.slice(0, 3), more = m.outcomes.length - os.length;
      body = `<div class="pm__mo">${os.map(([n, v], i) => `<a class="pm__o${i ? '' : ' is-lead'}" href="${url}&o=${i}"><span class="pm__on">${esc(n)}</span><span class="pm__ob"><i style="--p:${(v / 100).toFixed(3)}"></i></span><span class="pm__op">${pctHtml(v)}</span></a>`).join('')}</div>`;
      tr = trade(m.id, os.map(x => x[0]), os.map(x => x[1]));
      if (more > 0) tr = `<span class="pm__more">+${more} more</span>` + tr;
    } else {
      const up = (m.d24 || 0) >= 0;
      body = `<div class="pm__mid"><div class="pm__k"><span class="pm__p">${pctHtml(p)}</span><span class="pm__ks">${S.set.odds === 'cents' ? 'per Yes share' : 'chance'}${m.d24 ? `<em class="${up ? 'up' : 'dn'}">${up ? '\u25b2' : '\u25bc'} ${Math.abs(m.d24).toFixed(1)}</em>` : ''}</span></div>${sparkSvg(series(m.id + '1W', p, 48))}</div>
        <div class="pm__btns">${pbtn('y', url + '&side=yes', 'Yes', p)}${pbtn('n', url + '&side=no', 'No', 100 - p)}</div>`;
      tr = trade(m.id, ['Yes', 'No'], [p, 100 - p]);
    }
    return `<article class="pm${multi ? ' pm--multi' : ''}" data-id="${m.id}"><a class="pm__lnk" href="${url}" aria-label="${esc(m.q)}"></a>${top}<h3 class="pm__q">${esc(m.q)}</h3>${body}<div class="pm__foot"><span class="pm__vol">${M.money(m.vol)} vol</span>${tr}</div></article>`;
  };

  /* quick round card: same anatomy as a market card, live price against the price to beat */
  const fmtPx = (a, v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: a.dp, maximumFractionDigits: a.dp });
  const qcard = q => { pmInit(); const a = M.asset(q.asset), url = 'market.html?m=' + q.id;
    return `<article class="pm pm--q" data-q="${q.id}"><a class="pm__lnk" href="${url}" aria-label="${a.name} up or down, ${q.frameName}"></a>
      ${pmTop(glyph({ ticker: a.sym }), q.frameName + ' round', '', '<i class="pm__live"></i><b data-cd>--:--</b>', q.id)}
      <h3 class="pm__q">${a.name} up or down<span>A new round every ${q.frameName === 'Daily' ? 'day' : q.frameName}. Beat the opening price to win.</span></h3>
      <div class="pm__mid"><div class="pm__k"><span class="pm__p pm__p--px" data-now>--</span><span class="pm__ks" data-qs>&nbsp;</span></div>
        <div class="pm__sp pm__sp--q"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__sa" data-qa/><path class="pm__beat" data-qb/><path class="pm__sl" data-ql/></svg><i class="pm__dot" data-qd></i></div></div>
      <div class="pm__btns">${pbtn('y', url + '&side=up', 'Up', null, 'Closes higher')}${pbtn('n', url + '&side=down', 'Down', null, 'Closes lower')}</div>
      <div class="pm__foot"><span class="pm__vol">${M.money(q.vol)} vol</span>${trade(q.id, ['Up', 'Down'])}</div>
    </article>`; };
  const qtick = (root = document) => { const now = Date.now() / 1000;
    $$('[data-q]', root).forEach(el => { const q = M.quick.find(x => x.id === el.dataset.q); if (!q) return; const a = M.asset(q.asset), rd = M.round(q.secs, now, q.off);
      const beat = M.priceAt(a.id, rd.start), cur = M.priceAt(a.id, now), left = Math.max(0, Math.ceil(rd.end - now));
      const h = Math.floor(left / 3600), mi = Math.floor(left % 3600 / 60), se = left % 60;
      const cd = $('[data-cd]', el); if (cd) cd.textContent = h ? `${h}h ${String(mi).padStart(2, '0')}m ${String(se).padStart(2, '0')}s` : `${String(mi).padStart(2, '0')}m ${String(se).padStart(2, '0')}s`;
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
    return `<article class="pm pm--f" data-id="${m.id}"><a class="pm__lnk" href="${url}" aria-label="${esc(m.q)}"></a>
      <div class="pm--f__l">
        ${pmTop(glyph(m), esc(m.cat), BOOST, `<b data-left="${m.end}">${M.leftTxt(m.end)}</b>`, m.id)}
        <h3 class="pm__q">${esc(m.q)}</h3>
        <div class="pm__k"><span class="pm__p">${pctHtml(p)}</span><span class="pm__ks">${S.set.odds === 'cents' ? 'per Yes share' : 'chance'}${m.d24 ? `<em class="${up ? 'up' : 'dn'}">${up ? '\u25b2' : '\u25bc'} ${Math.abs(m.d24).toFixed(1)} this week</em>` : ''}</span></div>
        <div class="pm__btns">${pbtn('y', url + '&side=yes', 'Yes', p)}${pbtn('n', url + '&side=no', 'No', 100 - p)}</div>
      </div>
      <div class="pm--f__r">${sparkSvg(series(m.id + '1W', p, 72))}<p class="pm--f__x"><span>7 days ago</span><span>Now</span></p></div>
      <div class="pm__foot"><span class="pm__vol">${M.money(m.vol)} vol</span>${trade(m.id, ['Yes', 'No'], [p, 100 - p])}</div>
    </article>`; };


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
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="chf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2bf74" stop-opacity=".18"/><stop offset="1" stop-color="#e2bf74" stop-opacity="0"/></linearGradient></defs>${g}${o.extra || ''}${paths}</svg>${ax}<i class="ch__hv"></i><div class="ch__tip"></div>`;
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

  return { lock, fcard, spark, qcard, qtick, fmtPx, glyph, pctHtml, axes, tight, esc, ICON, btn, tokChip, bm, card, statusPill, cents, rng, series, chart, sel, tabs, reveal, nameAv, ago };
})();
