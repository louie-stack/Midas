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

  /* standard market card */
  const card = (m, o = {}) => {
    const p = M.yesPct(m), multi = m.type === 'multi', url = 'market.html?m=' + m.id;
    const odds = multi
      ? `<div class="mc__odds"><span class="mc__p">${fmtOdds(p).replace(/[%\u00a2]/, s => '<small>' + s + '</small>')}</span><span class="mc__lead"><b>${esc(m.outcomes[0][0])}</b>leads ${m.outcomes.length} outcomes</span></div>`
      : `<div class="mc__odds"><span class="mc__p">${fmtOdds(p).replace(/[%\u00a2]/, s => '<small>' + s + '</small>')}</span>${m.d24 ? `<span class="mc__lead ${m.d24 >= 0 ? 'up' : 'dn'} mono">${m.d24 >= 0 ? '\u25b2 +' : '\u25bc '}${Math.abs(m.d24).toFixed(1)}%</span>` : ''}</div>`;
    const btns = multi
      ? `<div class="mc__btns mc__btns--one">${btn('Trade ' + m.outcomes.length + ' outcomes', url, 'btn--xs')}</div>`
      : `<div class="mc__btns">${btn('Yes ' + cents(p), url + '&side=yes', 'btn--xs')}${btn('No ' + cents(100 - p), url + '&side=no', 'btn--xs btn--ghost')}</div>`;
    return `<article class="mc ${o.feat ? 'mc--feat' : ''}" data-id="${m.id}">
      <a class="mc__lnk" href="${url}" aria-label="${esc(m.q)}"></a>
      <div class="mc__img"><img src="${m.img}" alt="" loading="lazy" style="object-position:${m.pos || '50% 50%'}"></div>
      <div class="mc__top">${statusPill(m.end)}<span class="pill">${m.cat}</span>${m.boosted ? '<span class="pill pill--gold">2\u00d7 points</span>' : ''}${bm(m.id)}</div>
      <div class="mc__b">
        <div>${o.feat ? '<p class="mono lbl">Boosted market</p>' : ''}<h3 class="mc__q">${esc(m.q)}</h3>
        <p class="mc__meta mono"><span>Vol <b>${M.money(m.vol)}</b></span><span><b>${m.token}</b></span><span>Ends <b data-left="${m.end}">${M.leftTxt(m.end)}</b></span></p></div>
        <div>${odds}<div class="mc__bar"><i style="--p:${(p / 100).toFixed(2)}"></i></div>${btns}</div>
      </div>
    </article>`;
  };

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

  const tight = (root = document) => $$('.ch__big, .tile__n, .pd__pnl, .ph__stat b, .mc__p, .qc__cd, .fc b, .acct__bal dd, .tt__win b', root).forEach(el => {
    if (el.dataset.tight === el.textContent) return; el.innerHTML = el.innerHTML.replace(/([,.])(?=\d)/g, '<span class="pn">$1</span>'); el.dataset.tight = el.textContent; });
  new MutationObserver(() => { cancelAnimationFrame(tight.r); tight.r = requestAnimationFrame(() => tight()); }).observe(document.body, { childList: true, subtree: true, characterData: true });

  return { axes, tight, esc, ICON, btn, tokChip, bm, card, statusPill, cents, rng, series, chart, sel, tabs, reveal, nameAv, ago };
})();
