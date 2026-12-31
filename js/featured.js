/* Midas home: the markets. The pinned category bar works as tabs: each one fills the bento with its own featured markets,
   and the grid below with more of them. */
(() => {
  const { $, $$ } = Shell, M = MIDAS, sec = $('#markets'), box = $('#bento'), grid = $('#moreG'); if (!box) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, esc = UI.esc, vol = L => [...L].sort((a, b) => b.vol24 - a.vol24), uniq = L => [...new Set(L)];

  /* the opening view is arranged by hand; a market that has closed is replaced by the busiest open one that fits */
  const FRONT = { lead: 'ltc-100-2027', tall: 'madrid-city', a: 'trump-impeached', b: 'mars-2030', wide: 'parthenon-marbles' };
  /* what leads each category, in order; everything else follows by volume */
  const FIRST = { Litecoin: ['ltc-100-2027', 'litvm-mainnet', 'ltc-over-sol'], Crypto: ['btc-250k-2027', 'altcoin-season', 'eth-3112-may'], Sports: ['ronaldo-madrid', 'madrid-city', 'man-city-title', 'man-utd-ucl'], Politics: ['trump-impeached', 'ukraine-aid', 'musk-investigation', 'us-nato-withdrawal'],
    Economy: ['sp500-10k', 'us-dividend', 'vietnam-gdp', 'spcx-500'], Technology: ['openai-vs-opus', 'lmarena-top-ai', 'yc-unicorn', 'foldable-iphone'], Science: ['mars-2030', 'hottest-year-2026'], Culture: ['parthenon-marbles', 'living-artist-100m'] };
  const LIVE = { Featured: 'q-ltc-15m', Litecoin: 'q-ltc-15m', Crypto: 'q-btc-15m' };

  const FOCUS = { artist: 4, musk: 12, altman: 14, trump: 16, ronaldo: 14, haaland: 14, manutd: 14, ethereum: 56 };     // where the faces are
  const DUO = { altcoins: '#627eeb', ltcsol: '#345e9d' };

  /* ---------- pieces ---------- */
  const url = m => 'market.html?m=' + m.id, img = m => `<div class="bt__im${DUO[UI.pic(m)] ? ` bt__im--duo" style="--a:${DUO[UI.pic(m)]}` : ''}"><img src="img/real/${UI.pic(m)}.webp" width="960" height="600" alt=""${FOCUS[UI.pic(m)] ? ` style="object-position:50% ${FOCUS[UI.pic(m)]}%"` : ''}></div>`;
  const tagOf = m => /litecoin|\bltc\b|litvm/i.test(m.q) ? 'Litecoin' : m.cat;
  const meta = m => `<p class="bt__m"><b>${tagOf(m)}</b><span>${M.days(m.end)}</span></p>`, link = m => `<a class="bt__a" href="${url(m)}" aria-label="${esc(m.q)}"></a>`, q = m => `<h3 class="bt__q">${esc(m.q).replace(/ - /g, "\u00a0- ")}</h3>`;
  const odds = (m, tail = ' today') => `<div class="bt__o"><b>${UI.pctHtml(M.yesPct(m))}</b>${UI.delta(M.change(m), tail)}</div>`;
  const yn = m => { const p = M.yesPct(m); return `<div class="bt__yn"><a class="yn yn--y" href="${url(m)}&side=yes">Yes<b>${UI.cents(p)}</b></a><a class="yn yn--n" href="${url(m)}&side=no">No<b>${100 - Math.round(p)}\u00a2</b></a></div>`; };
  const tile = (cls, m, inner) => `<article class="bt ${cls}">${link(m)}${inner}</article>`;

  // a month of odds, with its own scale
  function chart(m) {
    const h = M.histOf(m, '1M'), W = 600, H = 200; let lo = Math.min(...h), hi = Math.max(...h); const step = hi - lo > 30 ? 20 : hi - lo > 12 ? 10 : 5; lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.min(100, Math.max(lo + step * 2, Math.ceil(hi / step) * step));
    const Y = v => H - (v - lo) / (hi - lo) * H, d = 'M' + h.map((v, i) => (i / (h.length - 1) * W).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L'), T = []; for (let v = hi; v >= lo; v -= step) T.push(v);
    const day = k => new Date(Date.now() - k * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return `<div class="bt__ch"><div class="bt__pl"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g-${m.id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2b368" stop-opacity=".26"/><stop offset="1" stop-color="#d9b067" stop-opacity="0"/></linearGradient><linearGradient id="l-${m.id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop stop-color="#a8752f"/><stop offset=".55" stop-color="#dfae5e"/><stop offset="1" stop-color="#ffedc2"/></linearGradient></defs>
      <path class="bt__gr" d="${T.map(v => `M0 ${Y(v)}H${W}`).join('')}"/><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#g-${m.id})"/><path class="bt__ln" style="stroke:url(#l-${m.id})" d="${d}" pathLength="1"/></svg><i class="bt__dt" style="top:${(Y(h[h.length - 1]) / H * 100).toFixed(2)}%"></i>${T.map(v => `<span style="top:${(Y(v) / H * 100).toFixed(1)}%">${v}%</span>`).join('')}</div>
      <p class="bt__x"><span>${day(30)}</span><span>${day(15)}</span><span>Today</span></p></div>`;
  }
  const lead = m => tile('bt--lead', m, `${img(m)}<div class="bt__b">${meta(m)}${q(m)}<div class="bt__2"><div class="bt__l">${odds(m)}${yn(m)}<p class="bt__v">${M.money(m.vol)} volume<span>${m.traders.toLocaleString('en-US')} traders</span></p></div>${chart(m)}</div></div>`);
  const tall = m => tile('bt--tall', m, `${img(m)}<div class="bt__b">${meta(m)}${q(m)}${m.type === 'multi'
    ? `<div class="bt__mo">${m.outcomes.map((o, k) => [...o, k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v, k]) => `<a href="${url(m)}&o=${k}"><span>${esc(n)}</span><b>${UI.pctHtml(v)}</b><i style="--p:${(v / 100).toFixed(3)}"></i></a>`).join('')}</div>`
    : `<div class="bt__sp">${UI.sparkSvg(M.histOf(m, '1M'))}</div>${odds(m)}${yn(m)}`}</div>`);
  const small = m => tile('bt--small', m, `${img(m)}<div class="bt__b">${q(m)}<div class="bt__r">${odds(m, '')}${yn(m)}</div></div>`);
  const wide = m => tile('bt--wide', m, `${img(m)}<div class="bt__b">${meta(m)}${q(m)}<div class="bt__sp">${UI.sparkSvg(M.histOf(m, '1M'))}</div><div class="bt__r">${odds(m)}${yn(m)}</div></div>`);
  const live = id => { const x = M.quick.find(k => k.id === id), a = M.asset(x.asset), u = 'market.html?m=' + id;
    return `<article class="bt bt--live" data-q="${id}"><a class="bt__a" href="${u}" aria-label="${a.name} up or down, 15 minute round"></a><header>${UI.thumb(a)}<div><h3>${a.name} up or down</h3><p>15 minute round</p></div><span class="bt__cd"><i></i><b data-cd></b></span></header>
      <div class="pm__sp pm__sp--q"><svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><path class="pm__beat" data-qb/><path class="pm__sl" data-ql/></svg><i class="pm__dot" data-qd></i></div>
      <div class="bt__r"><div class="bt__o"><b class="bt__px" data-now></b><span data-qs></span></div><div class="bt__yn"><a class="yn yn--y" href="${u}&side=up">Up<b data-up></b></a><a class="yn yn--n" href="${u}&side=down">Down<b data-dn></b></a></div></div></article>`; };
  const moving = not => M.open().filter(m => m.type !== 'multi' && !not.includes(m)).sort((a, b) => Math.abs(M.change(b)) - Math.abs(M.change(a))).slice(0, 4);
  const movers = L => `<article class="bt bt--mv"><h3>Moving today</h3><ol>${L.map(m => `<li><a href="${url(m)}">${UI.thumb(m)}<span>${esc(m.short)}</span>${UI.delta(M.change(m))}</a></li>`).join('')}</ol></article>`;

  /* ---------- what goes where ---------- */
  function plan(c) {
    if (c === 'All') { const used = [], take = (id, f = () => true) => { const w = M.byId(id), m = w && M.isLive(w) ? w : vol(M.open()).find(x => !used.includes(x) && f(x)); used.push(m); return m; }, bin = m => m.type !== 'multi';
      const L = take(FRONT.lead, bin), T = take(FRONT.tall), A = take(FRONT.a, bin), B = take(FRONT.b, bin), W = take(FRONT.wide, bin), mv = moving(used), n = {};
      const rest = vol(M.open()).filter(m => !used.includes(m) && !mv.includes(m)).filter(m => (n[tagOf(m)] = (n[tagOf(m)] || 0) + 1) <= 2).slice(0, 8);
      return [lead(L) + tall(T) + small(A) + live(LIVE.Featured) + small(B) + movers(mv) + wide(W), rest, 'More markets']; }
    const own = M.open().filter(m => Cats.has(m, c)), L = uniq([...(FIRST[c] || []).map(M.byId).filter(m => m && own.includes(m)), ...vol(own)]), pull = f => { const i = L.findIndex(f); return i < 0 ? null : L.splice(i, 1)[0]; };
    const a = pull(m => m.type !== 'multi'); let html = '';
    if (!a) html = L.splice(0, 4).map(tall).join('');
    else if (L.length < 3) html = lead(a) + (L.length === 1 && L[0].type !== 'multi' ? lead(L.shift()) : L.splice(0, 2).map(tall).join(''));
    else html = lead(a) + tall(pull(m => m.type === 'multi') || L.shift()) + small(pull(m => m.type !== 'multi')) + (LIVE[c] ? live(LIVE[c]) : (x => x ? small(x) : '')(pull(m => m.type !== 'multi')));
    const n = L.length > 4 ? 8 : 4, near = c === 'Litecoin' ? 'Crypto' : null, others = vol(M.open()).filter(m => !Cats.has(m, c)), fill = [...others.filter(m => near && m.cat === near), ...others.filter(m => !near || m.cat !== near)];
    const list = uniq([...L, ...fill]).slice(0, n); return [html, list, L.length >= n ? `More ${c.toLowerCase()} markets` : L.length ? 'More markets' : 'Also busy today'];
  }
  // the photos of a category are fetched before it is shown: on pointing at its tab, or quietly once the section is reached
  const got = {}, ready = c => got[c] = got[c] || Promise.all([...plan(c)[0].matchAll(/src="(img\/real\/[^"]+)"/g)].map(([, u]) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
  $$('[data-cats]').forEach(n => n.addEventListener('pointerover', e => { const a = e.target.closest('[data-c]'); if (a && a.dataset.c !== 'Quick') ready(a.dataset.c); }));
  const ahead = async () => { if (navigator.connection && navigator.connection.saveData) return; for (const c of Cats.list) await ready(c); };
  const NAME = c => c === 'All' ? 'Featured markets' : c;
  let cur = 'All', job = 0;
  function fill(c, first) {
    const [html, list, t] = plan(c); box.innerHTML = html; box.scrollLeft = 0; box.dataset.c = c; grid.innerHTML = list.map(UI.card).join(''); $('#moreT').textContent = t; $('#mkH').textContent = NAME(c);
    const all = $('#mkAll'); all.href = Cats.url(c); $('span', all).textContent = c === 'All' ? `View all ${M.open().length} markets` : `See all ${c} markets`; $('#moreA').href = all.href; $('#moreA span').textContent = $('span', all).textContent;
    UI.qtick(box); if (!first) { $$('.bt, .pm', sec).forEach((e, i) => e.style.setProperty('--i', Math.min(i, 9))); sec.classList.remove('is-out'); sec.classList.add('is-in'); clearTimeout(job); job = setTimeout(() => sec.classList.remove('is-in'), 1100); }
  }
  fill('All', true);
  setInterval(() => { if (!document.hidden) UI.qtick(box); }, 1000);

  Cats.onPick(c => { if (c === 'Quick') return false;
    const y = sec.getBoundingClientRect().top + scrollY - (Shell.phone() ? 28 : 0); if (Math.abs(y - scrollY) > 8) window.__lenis ? window.__lenis.scrollTo(y, { duration: .9 }) : scrollTo(0, y);
    Cats.set(c); if (c === cur) return true; cur = c; if (calm) { fill(c, true); return true; }
    sec.classList.add('is-out'); Promise.all([new Promise(r => setTimeout(r, 200)), Promise.race([ready(c), new Promise(r => setTimeout(r, 900))])]).then(() => cur === c && fill(c)); return true; });

  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(ahead, 600); } }).observe(sec);

  // the bar marks a category only while the markets are on screen
  new IntersectionObserver(([e]) => Cats.set(e.isIntersecting ? cur : null), { rootMargin: '-45% 0px -45% 0px' }).observe(sec);

  if (!calm) { sec.classList.add('is-wait'); new IntersectionObserver((E, o) => E.forEach(e => { if (e.isIntersecting) { sec.classList.remove('is-wait'); o.disconnect(); } }), { rootMargin: '0px 0px -25% 0px' }).observe(box); }
})();
