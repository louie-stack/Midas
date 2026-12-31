(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const all = M.markets, esc = UI.esc, live = M.isLive;
  const pct = v => S.set.odds === 'cents' ? Math.round(v) + '\u00a2' : Math.round(v) + '%';

  /* ---------- featured: one market at a time ---------- */
  const FEAT = ['ltc-100-2027', 'litvm-mainnet', 'parthenon-marbles', 'altcoin-season', 'man-city-title', 'btc-250k-2027'].map(M.byId).filter(m => m && live(m));
  const RANGES = ['1D', '1W', '1M', 'All'], W = 640, H = 240;
  const fx = { i: 0, rng: 2, t: null };

  function chart(m, lab) {
    const multi = m.type === 'multi', lines = (multi ? m.outcomes.slice(0, 3) : [['Yes', m.pct]]).map(([name, v], i) => ({ name, v, c: UI.OC[i], pts: M.histOf(m, lab, i) }));
    const n = lines[0].pts.length, vals = lines.flatMap(l => l.pts);
    const mn = Math.min(...vals), mx = Math.max(...vals), st4 = [10, 20, 25].find(k => Math.floor(mn / k) * k + k * 4 >= mx) || 25;   // four even steps on round numbers
    const lo = Math.max(0, Math.min(100 - st4 * 4, Math.floor(mn / st4) * st4)), hi = lo + st4 * 4;
    const X = i => (i / (n - 1) * W).toFixed(1), Y = v => (H - (v - lo) / (hi - lo) * H).toFixed(1), at = v => +Y(v) / H * 100;
    const ticks = [0, .25, .5, .75, 1].map(k => hi - (hi - lo) * k);
    const paths = lines.map((l, k) => { const d = 'M' + l.pts.map((v, i) => X(i) + ' ' + Y(v)).join(' L'); return (k === 0 && !multi ? `<path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#fxg)"/>` : '') + `<path class="fx__ln" d="${d}" stroke="${l.c}"/>`; }).join('');
    const end = Date.now(), span = { '1D': 864e5, '1W': 6048e5, '1M': 2592e6, All: end - new Date(m.first) }[lab];
    const fmt = t => lab === '1D' ? new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return `<div class="fx__ch"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lines[0].c}" stop-opacity=".16"/><stop offset="1" stop-color="${lines[0].c}" stop-opacity="0"/></linearGradient></defs><path class="fx__grid" d="${[0, .25, .5, .75, 1].map(k => `M0 ${H * k}H${W}`).join('')}"/>${paths}</svg>
      <div class="fx__y">${ticks.map(t => `<span>${Math.round(t)}%</span>`).join('')}</div>${lines.map(l => `<i class="fx__dot" style="top:${at(l.v).toFixed(2)}%;--c:${l.c}"></i>`).join('')}</div>
      <div class="fx__x">${[0, 1, 2, 3].map(k => `<span>${fmt(end - span + span * k / 3)}</span>`).join('')}</div>`;
  }
  function slide(m) {
    const multi = m.type === 'multi', p = M.yesPct(m), url = 'market.html?m=' + m.id;
    const left = multi
      ? `<div class="fx__os">${m.outcomes.slice(0, 3).map(([n, v], i) => `<a class="fx__o" href="${url}&o=${i}"><i style="--c:${UI.OC[i]}"></i><span>${esc(n)}</span><b>${pct(v)}</b></a>`).join('')}</div>`
      : `<div class="fx__k"><span class="fx__p">${UI.pctHtml(p)}</span><div><span>chance</span>${UI.delta(M.change(m), ' today')}</div></div>
        <div class="fx__side"><a class="yn yn--y" href="${url}&side=yes">Yes<b>${UI.cents(p)}</b></a><a class="yn yn--n" href="${url}&side=no">No<b>${100 - Math.round(p)}\u00a2</b></a></div>`;
    const facts = `<dl class="fx__fa"><div><dt>Volume</dt><dd>${M.money(m.vol)}</dd></div><div><dt>Traders</dt><dd>${m.traders.toLocaleString('en-US')}</dd></div></dl>`;
    return `<article class="fx__s" data-id="${m.id}">
      <header class="fx__top">${UI.thumb(m)}<div><p class="pm__meta"><b>${esc(m.cat)}</b><span>${M.days(m.end)}</span></p><h2 class="fx__q"><a href="${url}">${esc(m.q)}</a></h2></div>${UI.bm(m.id)}</header>
      <div class="fx__body"><div class="fx__l"><a class="fx__im" href="${url}" tabindex="-1" aria-hidden="true"><img src="img/real/${UI.pic(m)}.webp" width="960" height="600" alt=""></a>${left}${facts}</div><div class="fx__r"><div class="seg" data-rngs>${RANGES.map((l, k) => `<button data-r="${k}" class="${k === fx.rng ? 'is-on' : ''}">${l}</button>`).join('')}</div><div class="fx__cw">${chart(m, RANGES[fx.rng])}</div></div></div></article>`;
  }
  const stage = $('#fxStage'), dots = $('#fxDots');
  dots.innerHTML = FEAT.map((m, i) => `<button role="tab" aria-label="${esc(m.short)}" data-i="${i}"><i></i></button>`).join('');
  function show(i, dir) {
    fx.i = (i + FEAT.length) % FEAT.length; 
    const m = FEAT[fx.i]; stage.innerHTML = slide(m); $('#fxFacts').textContent = `${fx.i + 1} of ${FEAT.length}`;
    const s = $('.fx__s', stage); if (dir) s.classList.add('is-in');
    $$('button', dots).forEach((b, k) => { b.classList.toggle('is-on', k === fx.i); b.setAttribute('aria-selected', k === fx.i); });
    wire(s, m); restart();
  }
  function wire(s, m) {
    $$('[data-r]', s).forEach(b => b.addEventListener('click', () => { fx.rng = +b.dataset.r; $$('[data-r]', s).forEach(x => x.classList.toggle('is-on', x === b)); $('.fx__cw', s).innerHTML = chart(m, RANGES[fx.rng]); }));
  }
  const DUR = 9000, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let paused = still;
  function restart() { clearTimeout(fx.t); dots.style.setProperty('--dur', DUR + 'ms'); dots.classList.remove('run'); void dots.offsetWidth; if (!paused) { dots.classList.add('run'); fx.t = setTimeout(() => show(fx.i + 1, 1), DUR); } }
  $('#fxPrev').addEventListener('click', () => show(fx.i - 1, -1));
  $('#fxNext').addEventListener('click', () => show(fx.i + 1, 1));
  // swipe between featured markets on touch screens
  { let sx = null, sy = 0; stage.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(fx.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true }); }
  dots.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i, 1); });
  const fxEl = $('#fx'), hold = on => { paused = on || still; on ? (clearTimeout(fx.t), dots.classList.remove('run')) : restart(); };
  fxEl.addEventListener('pointerenter', () => hold(true)); fxEl.addEventListener('pointerleave', () => hold(fxEl.contains(document.activeElement)));
  fxEl.addEventListener('focusin', () => hold(true)); fxEl.addEventListener('focusout', e => { if (!fxEl.contains(e.relatedTarget)) hold(false); });
  fxEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(fx.i + 1, 1); if (e.key === 'ArrowLeft') show(fx.i - 1, -1); });
  show(0, 0);

  /* ---------- moving today: the biggest real changes in the last 24 hours ---------- */
  $('#movers').innerHTML = all.filter(m => live(m) && m.type !== 'multi').sort((a, b) => Math.abs(M.change(b)) - Math.abs(M.change(a))).slice(0, 4)
    .map(m => `<li><a href="market.html?m=${m.id}">${UI.thumb(m)}<span>${esc(m.short)}</span><b>${pct(m.pct)}</b>${UI.delta(M.change(m))}</a></li>`).join('');

  /* ---------- quick round ---------- */
  const qg = $('#qg'), QS = ['q-btc-15m', 'q-ltc-15m', 'q-gold-15m']; let qi = 1;
  const drawQ = () => { const q = M.quick.find(x => x.id === QS[qi]);
    qg.innerHTML = `<header class="rl__h"><h2 class="rl__t">Quick round</h2><div class="seg">${QS.map((id, k) => `<button data-qs="${k}" class="${k === qi ? 'is-on' : ''}">${M.asset(M.quick.find(x => x.id === id).asset).sym.replace('XAU', 'Gold')}</button>`).join('')}</div></header>${UI.qcard(q)}`;
    $$('[data-qs]', qg).forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => { qi = +b.dataset.qs; drawQ(); })); UI.qtick(qg); };
  drawQ(); setInterval(() => { if (!document.hidden) UI.qtick(qg); }, 1000);

  /* ---------- all markets ---------- */
  const inCat = Cats.has, first = new URLSearchParams(location.search);
  const st = { limit: 16, cat: [...Cats.list, 'Quick'].includes(first.get('c')) ? first.get('c') : 'All', when: 'any', sort: 'trending', status: 'active', tok: 'all', marks: false, q: '' };
  // choosing a category leaves only its markets on the page, and the address remembers it
  const SUB = { All: n => `<b>${n}</b> open now. Pick a side, or sell any time.`, Quick: () => 'Call the next move. A new round opens the moment one closes.' };
  const view = () => document.body.classList.toggle('is-cat', st.cat !== 'All' || !!st.q || st.when !== 'any');
  const setCat = (c, quick) => { st.cat = c; const q = c === 'Quick', n = c === 'All' ? M.open().length : Cats.count(c); view(); Cats.set(c, quick);
    $('.mx__h h1').textContent = c === 'All' ? 'Markets' : q ? 'Quick rounds' : c; $('#mSub').innerHTML = (SUB[c] || SUB.All)(n); Quick.show(q); $('#all').hidden = q; if (!q) draw(); };
  Cats.onPick(c => { if (c === 'Quick' && st.q) st.q = $('#q').value = ''; setCat(c); history.replaceState(null, '', Cats.url(c)); const t = $('.mx__c'), y = t.getBoundingClientRect().top + scrollY - 1; if (scrollY > y) scrollTo(0, y + 2); });
  Cats.start(() => $('.mx__c').getBoundingClientRect().top + scrollY);
  const find = () => { scrollTo({ top: Math.max(0, $('.mx__c').getBoundingClientRect().top + scrollY - 110) }); $('#q').focus({ preventScroll: true }); };
  $$('[data-find]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); find(); })); if (first.has('find')) setTimeout(find, 60);

  const SORTL = { trending: 'Trending', new: 'New', closing: 'Closing soon', d24: 'Biggest movers', vol: 'Total volume' };
  UI.sel($('#sort'), v => { st.sort = v; $('#sortL').textContent = SORTL[v]; draw(); });
  const WHEN = { any: 'Any time', hour: 'Within an hour', day: 'Within a day', month: 'Within a month', year: 'Within a year' }, SECS = { hour: 3600, day: 86400, month: 2678400, year: 31536000 };
  UI.sel($('#when'), v => { st.when = v; $('#whenL').textContent = WHEN[v]; $('#when').classList.toggle('is-set', v !== 'any'); view(); draw(); });
  setInterval(() => { if (!document.hidden && $('#grid .pm--q')) UI.qtick($('#grid')); }, 1000);
  UI.sel($('#filt'), (v, x, g) => { if (g === 'st') st.status = v; if (g === 'tok') st.tok = v; $('#filtL').textContent = (st.status === 'active' ? 'Active' : 'All') + (st.tok !== 'all' ? ' \u00b7 ' + st.tok : ''); draw(); });
  $('#onlyMk').addEventListener('click', e => { e.preventDefault(); st.marks = !st.marks; e.currentTarget.classList.toggle('is-on', st.marks); e.currentTarget.setAttribute('aria-checked', st.marks); draw(); });
  $('#q').addEventListener('input', e => { st.q = e.target.value.trim().toLowerCase(); if (st.cat === 'Quick') { setCat('All'); history.replaceState(null, '', Cats.url('All')); } view(); draw(); });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });   // puts the phone's keyboard away
  document.addEventListener('marks', () => st.marks && draw(true));
  Shell.on(() => draw(true));

  const trend = m => m.vol24;   // most traded in the last 24 hours
  // quick rounds that close in the chosen time join the categories they belong to
  const QCAT = { btc: ['Crypto'], ltc: ['Crypto', 'Litecoin'], gold: ['Economy'], silver: ['Economy'], oil: ['Economy'] };
  const rounds = () => !['hour', 'day'].includes(st.when) || st.tok === 'zkLTC' ? [] : M.quick.filter(q => q.secs <= SECS[st.when] && (st.cat === 'All' || QCAT[q.asset].includes(st.cat)) && (!st.marks || S.marks.includes(q.id)) && (!st.q || M.asset(q.asset).name.toLowerCase().includes(st.q))).sort((x, y) => x.secs - y.secs);
  function draw(keep) {
    if (keep !== true) st.limit = 16;
    let L = all.filter(m => inCat(m, st.cat) && (st.status === 'all' || live(m)) && (st.when === 'any' || (live(m) && new Date(m.end) - Date.now() < SECS[st.when] * 1000)) && (st.tok === 'all' || m.token === st.tok)
      && (!st.marks || S.marks.includes(m.id)) && (!st.q || (m.q + ' ' + m.cat).toLowerCase().includes(st.q)));
    const by = { trending: (a, b) => trend(b) - trend(a), new: (a, b) => new Date(b.start) - new Date(a.start), closing: (a, b) => new Date(a.end) - new Date(b.end), d24: (a, b) => Math.abs(M.change(b)) - Math.abs(M.change(a)), vol: (a, b) => b.vol - a.vol }[st.sort];
    L = [...L.sort(by), ...rounds()]; const total = L.length; L = L.slice(0, st.limit);
    $('#allT').innerHTML = `${st.q ? 'Results' : st.cat === 'All' ? 'All markets' : 'Markets'}<small>${total}</small>`;
    $('#grid').innerHTML = (L.length ? L.map(m => m.frame ? UI.qcard(m) : UI.card(m)).join('') : `<div class="empty"><b>Nothing here yet</b>${st.marks ? 'Bookmark a market and it will show up here.' : 'Try a different search, time or category.'}</div>`);
    UI.qtick($('#grid'));
    $('#more').innerHTML = total > L.length ? `<button class="btn btn--sm btn--ghost" id="loadMore"><span class="btn__fill"></span><span class="btn__t">Show more</span></button><span>${L.length} of ${total}</span>` : '';
    $('#loadMore') && $('#loadMore').addEventListener('click', () => { st.limit += 16; draw(true); });
  }
  setCat(st.cat, true);
})();
