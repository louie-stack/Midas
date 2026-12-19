/* Midas home: live markets board (tabs over the real markets, photo-free cards) */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!$('#homeGrid')) return;
  /* ---------- markets: tabs over real markets ---------- */
  const M = window.MIDAS, grid = $('#homeGrid');
  const lists = {
    trending: () => [...M.markets].sort((a, b) => (b.trend || 0) - (a.trend || 0) || b.vol - a.vol),
    boosted: () => M.markets.filter(m => m.boosted).concat([...M.markets].filter(m => !m.boosted).sort((a, b) => b.vol - a.vol)),
    closing: () => M.markets.filter(m => new Date(m.end) > Date.now()).sort((a, b) => new Date(a.end) - new Date(b.end)),
    quick: () => ['q-btc-15m', 'q-ltc-15m', 'q-gold-1d', 'q-btc-1h', 'q-oil-1d', 'q-silver-15m'].map(id => M.quick.find(q => q.id === id)).filter(Boolean),
  };
  let cur = 'trending';
  const draw = () => {
    const quick = cur === 'quick', L = lists[cur]().slice(0, innerWidth <= 860 ? 4 : 6);
    grid.innerHTML = L.map(x => quick ? UI.qcard(x) : UI.card(x)).join('');
    if (quick) UI.qtick(grid);
    const more = $('.hx__more .btn'); more.href = quick ? 'quick.html' : 'markets.html'; $('.btn__t', more).textContent = quick ? 'View all quick markets' : 'View all 960 markets';
    if (!reduce) gsap.fromTo(grid.children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .04 });
  };
  $$('#homeTabs button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.t === cur) return; cur = b.dataset.t;
    $$('#homeTabs button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); }); draw();
  }));
  draw(); setInterval(() => { if (!document.hidden && cur === 'quick') UI.qtick(grid); }, 1000);
  UI.priceStrip($('#homePx'));
  /* terminal line: block height climbs every ~2.5s like LitVM, UTC clock ticks */
  const term = $('#term'); let blk = 1319231 + Math.floor((Date.now() / 1000 - 1766160000) / 2.5) % 100000;
  const tickT = () => { if (!term) return; const d = new Date(); $('[data-utc]', term).textContent = d.toISOString().slice(11, 19); };
  tickT(); setInterval(() => { if (document.hidden) return; tickT(); if (Math.random() < .4) { blk++; $('[data-blk]', term).textContent = blk.toLocaleString('en-US'); } }, 1000);

  if (!reduce && window.gsap && window.ScrollTrigger) gsap.from('.live .hx__more', { autoAlpha: 0, y: 22, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.live', start: 'top 82%' } });
})();
