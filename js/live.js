/* Midas home: open markets. One market takes the stage, pictured in the film's arena; the rest wait in the list beside it. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stg'), list = $('#stgList'); if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, M = window.MIDAS, HOLD = 7000;
  const byVol = k => [...M.open()].sort((a, b) => b[k] - a[k]), pick = ids => ids.map(M.byId).filter(m => m && M.isLive(m));
  const lists = {
    featured: () => pick(['ltc-over-sol', 'litvm-mainnet', 'mars-2030', 'madrid-city', 'altcoin-season', 'btc-250k-2027', 'trump-impeached', 'eth-3112-may']),
    trending: () => byVol('vol24'),
    closing: () => [...M.open()].filter(m => new Date(m.end) - Date.now() > 36e5).sort((a, b) => new Date(a.end) - new Date(b.end)),
    quick: () => ['q-btc-15m', 'q-ltc-15m', 'q-gold-1h', 'q-btc-1h', 'q-oil-1d', 'q-silver-1h'].map(id => M.quick.find(q => q.id === id)).filter(Boolean),
  };

  /* the picture for each market: its own subject first, then its icon, then its category */
  const OWN = { 'ltc-over-sol': 'ltcsol', 'mars-2030': 'mars', 'spcx-500': 'gold' };
  const BY = { ltc: 'ltc', litvm: 'litvm', btc: 'btc', eth: 'eth', coins: 'alt', trophy: 'football', ball: 'football', column: 'politics', gavel: 'politics', sun: 'sun', robot: 'tech', phone: 'tech', rocket: 'tech', chart: 'gold', cash: 'gold', globe: 'gold', palette: 'culture' };
  const CAT = { Crypto: 'alt', Sports: 'football', Politics: 'politics', Science: 'mars', Technology: 'tech', Economy: 'gold', Culture: 'culture' };
  const pic = x => x.asset ? ({ btc: 'btc', ltc: 'ltc', eth: 'eth', gold: 'gold', silver: 'silver', oil: 'oil' }[x.asset] || 'alt') : OWN[x.id] || (x.cat === 'Culture' ? 'culture' : BY[x.icon]) || CAT[x.cat] || 'alt';
  const small = innerWidth <= 860, src = k => `img/mk/${k}${small ? '-s' : ''}.webp`, ready = {};
  const load = k => ready[k] || (ready[k] = new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => r(i), () => r(i)); i.onerror = () => r(null); i.src = src(k); }));

  const url = x => 'market.html?m=' + x.id, name = x => x.asset ? `${M.asset(x.asset).name} up or down` : x.short || x.q;
  const top = x => x.outcomes.reduce((a, b) => b[1] > a[1] ? b : a);
  const words = x => {
    if (x.asset) return `<div class="stg__w" data-q="${x.id}"><p class="stg__m"><b>${UI.roundName(x)}</b><span data-cd>--:--</span></p>
      <h3 class="stg__q"><a href="${url(x)}">${UI.esc(name(x))}</a></h3><p class="stg__o stg__o--px"><span data-now>--</span><span class="dt" data-qs></span></p>
      <div class="stg__b"><a class="yn yn--y" href="${url(x)}&side=up">Up<b data-up>--</b></a><a class="yn yn--n" href="${url(x)}&side=down">Down<b data-dn>--</b></a></div></div>`;
    const multi = x.type === 'multi', p = M.yesPct(x);
    const body = multi ? `<div class="stg__mo">${x.outcomes.slice(0, 3).map(([n, v], i) => `<a href="${url(x)}&o=${i}"><span>${UI.esc(n)}</span><b>${UI.pctHtml(v)}</b><i style="--p:${(v / 100).toFixed(3)}"></i></a>`).join('')}</div>`
      : `<p class="stg__o"><span>${UI.pctHtml(p)}</span>${x.hist ? UI.delta(M.change(x), ' today') : ''}</p><div class="stg__b"><a class="yn yn--y" href="${url(x)}&side=yes">Yes<b>${UI.cents(p)}</b></a><a class="yn yn--n" href="${url(x)}&side=no">No<b>${100 - Math.round(p)}\u00a2</b></a></div>`;
    return `<div class="stg__w"><p class="stg__m"><b>${UI.esc(x.cat)}</b><span>${M.money(x.vol)} volume</span><span>${M.days(x.end)}</span></p><h3 class="stg__q"><a href="${url(x)}">${UI.esc(x.q)}</a></h3>${body}</div>`;
  };
  const row = (x, i) => { const multi = x.type === 'multi', t = multi && top(x);
    return `<li><button type="button" data-i="${i}"${x.asset ? ` data-q="${x.id}"` : ''}><span class="stl__n">${UI.esc(name(x))}<small>${x.asset ? UI.roundName(x) : multi ? UI.esc(t[0]) : UI.esc(x.cat)}</small></span><span class="stl__p"><b${x.asset ? ' data-up' : ''}>${x.asset ? '--' : UI.pctHtml(multi ? t[1] : M.yesPct(x))}</b>${x.asset ? '<span class="dt">Up</span>' : x.hist && !multi ? UI.delta(M.change(x)) : ''}</span><i class="stl__t"></i></button></li>`; };

  let cur = 'featured', L = [], at = 0, seq = 0, auto = !reduce, inView = false, over = false, spent = 0, last = 0;
  const pics = $('#stgPics'), text = $('#stgText'), tick = () => { if (cur === 'quick') UI.qtick($('#live')); };
  const show = async (i, first) => {
    at = i; spent = 0; const me = ++seq, x = L[i];
    $$('button', list).forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); b.style.setProperty('--t', 0); });
    const im = await load(pic(x)); if (me !== seq) return;                       // a later choice won
    text.innerHTML = words(x); tick();
    if (im) { const n = im.cloneNode(); n.alt = ''; pics.append(n); const old = [...pics.children].slice(0, -1);
      if (reduce || first) old.forEach(o => o.remove()); else gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .9, ease: 'power2.inOut', onComplete: () => old.forEach(o => o.remove()) }); }
    if (!reduce && !first) gsap.fromTo(text.firstElementChild.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .05 });
    load(pic(L[(i + 1) % L.length]));
  };
  const draw = first => { L = lists[cur]().slice(0, 6); list.innerHTML = L.map(row).join(''); const quick = cur === 'quick', more = $('#liveMore'); more.href = quick ? 'quick.html' : 'markets.html'; more.textContent = quick ? 'View all quick markets' : 'View all markets'; show(0, first); tick(); };

  $$('#homeTabs button').forEach(b => b.addEventListener('click', () => { if (b.dataset.t === cur) return; cur = b.dataset.t;
    $$('#homeTabs button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); }); draw(); }));
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; auto = false; if (+b.dataset.i !== at) show(+b.dataset.i); });

  /* it moves on by itself until someone chooses; it waits while they read or the section is off screen */
  const sec = $('#stgWrap');
  sec.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; }); sec.addEventListener('pointerleave', () => { over = false; });
  sec.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) auto = false; });
  let begun = false; new IntersectionObserver(es => es.forEach(e => { inView = e.intersectionRatio > .4; if (e.isIntersecting && !begun) { begun = true; draw(true); } }), { rootMargin: '40% 0px', threshold: [0, .4, .41] }).observe(sec);
  const step = t => { const d = Math.min(1000, t - last); last = t; if (auto && inView && !over && L.length && !document.hidden) { spent += d; const b = list.children[at] && list.children[at].firstElementChild; b && b.style.setProperty('--t', Math.min(1, spent / HOLD)); if (spent >= HOLD) show((at + 1) % L.length); } requestAnimationFrame(step); };
  if (auto) requestAnimationFrame(step);
  setInterval(() => { if (!document.hidden && begun) tick(); }, 1000);
})();
