(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const all = M.markets, esc = UI.esc, byId = id => all.find(m => m.id === id);
  const live = m => new Date(m.end) > Date.now();
  const short = q => q.replace(/^(Will|Is|What|Which|Where|How|The odds of)\s+/i, '').replace(/\?$/, '');
  const pctTxt = v => S.set.odds === 'cents' ? Math.round(v) + '\u00a2' : Math.round(v) + '%';
  UI.pmInit();

  /* ---------- featured carousel ---------- */
  const FEAT = ['us-nato-withdrawal', 'the-odds-of-satoshi-nakamoto-returning-this-year', 'ltc-100-2026', 'which-coin-posts-the-highest-gains-in-q4-2026', 'lmarena-top-ai', 'crypto-cap-2-5t'].map(byId).filter(Boolean);
  const LC = UI.OC;
  const RANGES = [['1D', 48], ['1W', 84], ['1M', 120], ['All', 160]];
  const W = 640, H = 240;
  const fx = { i: 0, rng: 1, amt: 100, side: 0, t: null };

  function chart(m, rk) {
    const [lab, n] = RANGES[rk], multi = m.type === 'multi';
    const lines = multi ? m.outcomes.slice(0, 3).map(([name, v], i) => ({ name, v, c: LC[i], pts: UI.series(m.id + lab + i, v, n) }))
      : [{ name: 'Yes', v: M.yesPct(m), c: (m.d24 || 0) >= 0 ? '#6ee39a' : '#ff7a68', pts: UI.series(m.id + lab, M.yesPct(m), n) }];
    const ac = lines[0].c;
    const X = i => (i / (n - 1) * W).toFixed(1), Y = v => (H - Math.max(0, Math.min(100, v)) / 100 * H).toFixed(1);
    const paths = lines.map((l, k) => { const d = 'M' + l.pts.map((v, i) => X(i) + ' ' + Y(v)).join(' L');
      return (k === 0 ? `<path class="fx__a" d="${d} L${W} ${H} L0 ${H}Z" fill="url(#fxg)"/>` : '') + `<path class="fx__ln" d="${d}" stroke="${l.c}"/>`; }).join('');
    const ends = lines.map(l => ({ ...l, y: +Y(l.pts[n - 1]) / H * 100 }));
    ends.sort((p, q) => q.y - p.y).forEach((e, i, A) => { e.ty = i ? Math.min(e.y, A[i - 1].ty - 19) : e.y; }); const lift = Math.max(0, 22 - Math.min(...ends.map(e => e.ty))); ends.forEach(e => { e.ty = Math.min(100, e.ty + lift); });
    const tags = ends.map(e => `<span class="fx__tag" style="top:${e.ty.toFixed(1)}%;--c:${e.c}"><i></i>${multi ? `<em>${esc(e.name)}</em>` : ''}<b>${pctTxt(e.v)}</b></span>`).join('');
    const dots = lines.map(l => `<i class="fx__dot" style="top:${(+Y(l.pts[n - 1]) / H * 100).toFixed(2)}%;--c:${l.c}"></i>`).join('');
    const now = Date.now(), span = { '1D': 864e5, '1W': 6048e5, '1M': 2592e6, 'All': now - new Date(m.start) }[lab];
    const fmt = t => lab === '1D' ? new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const xs = [0, 1, 2, 3].map(k => `<span>${fmt(now - span + span * k / 3)}</span>`).join('');
    return `<div class="fx__ch"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ac}" stop-opacity=".16"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></linearGradient></defs><g class="fx__grid"><path d="M0 .5H${W}M0 ${H * .25}H${W}M0 ${H * .5}H${W}M0 ${H * .75}H${W}"/></g>${paths}</svg>
      <div class="fx__y"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>${dots}${tags}</div><div class="fx__x">${xs}</div>`;
  }
  const FN = ['delphi', 'hoplite', 'oracle.ltc', 'goldfinger', 'pitchside', 'statecraft', 'silverstack', 'seand', 'cryptojeff', 'gfworld', 'alex24b34', 'lester'];
  const flowRow = (m, k, fresh) => { const r = UI.rng(m.id + 'f' + k + (fresh || '')), p = M.yesPct(m); r(); r(); const y = r() < p / 100, px = Math.round(y ? p : 100 - p) + (r() < .3 ? (r() < .5 ? -1 : 1) : 0);
    return `<p class="fx__fr${fresh ? ' is-new' : ''}"><span><i class="${y ? 'y' : 'n'}"></i>${FN[Math.floor(r() * FN.length)]} <b class="${y ? 'up' : 'dn'}">${y ? 'YES' : 'NO'}</b></span><span>${px}\u00a2</span><span>$${[25, 50, 100, 200, 250, 500, 1000, 2500][Math.floor(r() * 8)].toLocaleString('en-US')}</span><span data-fa="${fresh ? 0 : 4 + k * 9 + Math.floor(r() * 7)}">${fresh ? 0 : 4 + k * 9}s</span></p>`; };
  let flowN = 0;
  setInterval(() => { if (document.hidden) return; const f = $('[data-flow]'); if (!f) return;
    $$('[data-fa]', f).forEach(e => { e.dataset.fa = +e.dataset.fa + 1; e.textContent = e.dataset.fa + 's'; });
    if (Math.random() < .42) { const m = FEAT[fx.i]; $('.fx__fh', f).insertAdjacentHTML('afterend', flowRow(m, 0, ++flowN)); const rows = $$('.fx__fr', f); if (rows.length > 3) rows[rows.length - 1].remove(); } }, 1000);
  const toWin = (amt, p) => amt / Math.max(1, p) * 100;
  function slide(m) {
    const multi = m.type === 'multi', p = M.yesPct(m), url = 'market.html?m=' + m.id, up = (m.d24 || 0) >= 0;
    const meta = `<i class="pm__cd" style="--ac:${(UI.ACC[m.cat] || UI.ACC.Crypto).join(',')}"></i>${esc(m.cat)}${m.boosted ? '<em class="pm__bst">2\u00d7 pts</em>' : ''}${multi ? `<span class="pm__n">${m.outcomes.length} outcomes</span>` : ''}<span class="fx__end">${live(m) ? `Ends in <b data-left="${m.end}">${M.leftTxt(m.end)}</b>` : 'Closed'}</span>`;
    const top = `<div class="fx__top">${UI.glyph(m)}<div class="fx__tt"><span class="pm__meta">${meta}</span><h2 class="fx__q"><a href="${url}">${esc(m.q)}</a></h2></div>${UI.bm(m.id)}</div>`;
    let left;
    if (multi) {
      left = `<div class="fx__os">${m.outcomes.slice(0, 4).map(([n, v], i) => `<a class="fx__o" href="${url}&o=${i}"><i style="--c:${LC[i] || LC[3]}"></i><span class="fx__on">${esc(n)}</span><b>${pctTxt(v)}</b><span class="fx__ob"><span class="fx__yy">Yes ${Math.round(v)}\u00a2</span><span class="fx__nn">No ${100 - Math.round(v)}\u00a2</span></span></a>`).join('')}
        ${m.outcomes.length > 4 ? `<a class="fx__more" href="${url}">+${m.outcomes.length - 4} more outcomes</a>` : ''}</div>`;
    } else {
      left = `<div class="fx__k"><span class="fx__p">${Math.round(p)}<small>${S.set.odds === 'cents' ? '\u00a2' : '%'}</small></span><span class="fx__ks">chance${m.d24 ? `<em class="${up ? 'up' : 'dn'}">${up ? '\u25b2' : '\u25bc'} ${Math.abs(m.d24).toFixed(1)} today</em>` : ''}</span></div>
        <div class="fx__side" role="radiogroup"><button class="fx__b fx__b--y is-on" data-side="0" role="radio" aria-checked="true">Yes<b>${Math.round(p)}\u00a2</b></button><button class="fx__b fx__b--n" data-side="1" role="radio" aria-checked="false">No<b>${100 - Math.round(p)}\u00a2</b></button></div>
        <div class="fx__calc"><div class="fx__amts">${[10, 50, 100, 500].map(a => `<button data-amt="${a}" class="${a === 100 ? 'is-on' : ''}">$${a}</button>`).join('')}</div>
          <p class="fx__win"><span>To win</span><b data-win>$${toWin(100, p).toFixed(2)}</b></p>
          <a class="fx__go" href="${url}&side=yes" data-go>Buy Yes</a></div>
        <div class="fx__flow" data-flow><p class="fx__fh"><span>Order flow</span><span>Price</span><span>Size</span><span>Age</span></p>${Array.from({ length: 3 }, (_, k) => flowRow(m, k)).join('')}</div>`;
    }
    return `<article class="fx__s" data-id="${m.id}">${top}<div class="fx__body"><div class="fx__l">${left}${m.source ? `<p class="fx__src"><b>Resolves on</b>${esc(m.source)}</p>` : ''}</div>
      <div class="fx__r"><div class="fx__rng" role="tablist">${RANGES.map(([l], k) => `<button data-r="${k}" class="${k === fx.rng ? 'is-on' : ''}">${l}</button>`).join('')}</div><div class="fx__cw">${chart(m, fx.rng)}</div></div></div>
      <div class="fx__foot"><span>${M.money(m.vol)} vol</span><span>${(m.traders || 1000 + UI.hsh(m.id) % 9000).toLocaleString('en-US')} traders</span><span>Ends ${M.fmtDate ? M.fmtDate(m.end) : new Date(m.end).toLocaleDateString('en-GB')}</span>${UI.trade(m.id, multi ? m.outcomes.slice(0, 3).map(o => o[0]) : ['Yes', 'No'], multi ? m.outcomes.slice(0, 3).map(o => o[1]) : [p, 100 - p])}</div></article>`;
  }
  const stage = $('#fxStage'), dots = $('#fxDots');
  dots.innerHTML = FEAT.map((m, i) => `<button role="tab" aria-label="${esc(short(m.q))}" data-i="${i}"><i></i></button>`).join('');
  function show(i, dir) {
    fx.i = (i + FEAT.length) % FEAT.length; fx.side = 0; fx.amt = 100;
    const m = FEAT[fx.i]; stage.innerHTML = slide(m);
    const s = $('.fx__s', stage); s.classList.add(dir < 0 ? 'in-l' : 'in-r');
    $$('button', dots).forEach((b, k) => { b.classList.toggle('is-on', k === fx.i); b.setAttribute('aria-selected', k === fx.i); });
    $('#fxPrev span').textContent = short(FEAT[(fx.i - 1 + FEAT.length) % FEAT.length].q);
    $('#fxNext span').textContent = short(FEAT[(fx.i + 1) % FEAT.length].q);
    wire(s, m); restart();
  }
  function calc(s, m) {
    const p = M.yesPct(m), price = fx.side ? 100 - p : p, w = $('[data-win]', s), go = $('[data-go]', s); if (!w) return;
    w.textContent = '$' + toWin(fx.amt, price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    go.textContent = 'Buy ' + (fx.side ? 'No' : 'Yes'); go.href = `market.html?m=${m.id}&side=${fx.side ? 'no' : 'yes'}&amt=${fx.amt}`;
    s.classList.toggle('is-no', !!fx.side);
  }
  function wire(s, m) {
    $$('[data-r]', s).forEach(b => b.addEventListener('click', () => { fx.rng = +b.dataset.r; $$('[data-r]', s).forEach(x => x.classList.toggle('is-on', x === b)); $('.fx__cw', s).innerHTML = chart(m, fx.rng); }));
    $$('[data-side]', s).forEach(b => b.addEventListener('click', () => { fx.side = +b.dataset.side; $$('[data-side]', s).forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); }); calc(s, m); }));
    $$('[data-amt]', s).forEach(b => b.addEventListener('click', () => { fx.amt = +b.dataset.amt; $$('[data-amt]', s).forEach(x => x.classList.toggle('is-on', x === b)); calc(s, m); }));
  }
  const DUR = 9000; let paused = false;
  function restart() { clearTimeout(fx.t); dots.style.setProperty('--dur', DUR + 'ms'); dots.classList.remove('run'); void dots.offsetWidth; if (!paused) { dots.classList.add('run'); fx.t = setTimeout(() => show(fx.i + 1, 1), DUR); } }
  $('#fxPrev').addEventListener('click', () => show(fx.i - 1, -1));
  $('#fxNext').addEventListener('click', () => show(fx.i + 1, 1));
  dots.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i, +b.dataset.i < fx.i ? -1 : 1); });
  const fxEl = $('#fx');
  fxEl.addEventListener('pointerenter', () => { paused = true; clearTimeout(fx.t); dots.classList.remove('run'); });
  fxEl.addEventListener('pointerleave', () => { paused = false; restart(); });
  fxEl.addEventListener('focusin', () => { paused = true; clearTimeout(fx.t); dots.classList.remove('run'); });
  fxEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(fx.i + 1, 1); if (e.key === 'ArrowLeft') show(fx.i - 1, -1); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) paused = true;
  show(0, 1);

  /* ---------- live price strip: the five quick assets, ticking ---------- */
  const pxs = $('#pxs');
  if (pxs) {
    pxs.innerHTML = M.assets.map(a => { const q = M.quick.find(x => x.asset === a.id) || {}; return `<a class="pxs__i" href="${q.id ? 'market.html?m=' + q.id : 'quick.html'}" data-pa="${a.id}">${UI.glyph({ ticker: a.sym })}<span class="pxs__s">${a.sym}</span><b data-pp>--</b><em data-pch>--</em><svg viewBox="0 0 60 18" preserveAspectRatio="none" aria-hidden="true"><path data-psp/></svg></a>`; }).join('') + '<a class="pxs__all" href="quick.html">Quick markets</a>';
    const tickP = () => { const now = Date.now() / 1000;
      $$('[data-pa]', pxs).forEach(el => { const a = M.asset(el.dataset.pa), cur = M.priceAt(a.id, now), o = M.priceAt(a.id, now - 86400), d = (cur - o) / o * 100, up = d >= 0;
        $('[data-pp]', el).textContent = UI.fmtPx(a, cur); const c = $('[data-pch]', el); c.textContent = (up ? '+' : '') + d.toFixed(2) + '%'; c.className = up ? 'up' : 'dn';
        const pts = Array.from({ length: 24 }, (_, i) => { let v = 0; for (let j = 0; j < 9; j++) v += M.priceAt(a.id, now - 86400 + i * 3600 + j * 400); return v / 9; }); pts.push(cur); const mn = Math.min(...pts), mx = Math.max(...pts);
        const p = $('[data-psp]', el); p.setAttribute('d', 'M' + pts.map((v, i) => (i / 24 * 60).toFixed(1) + ' ' + (17 - (v - mn) / (mx - mn || 1) * 16).toFixed(1)).join(' L')); p.setAttribute('class', up ? 'up' : 'dn'); }); };
    tickP(); setInterval(() => { if (!document.hidden) tickP(); }, 1000);
  }

  /* ---------- hot topics ---------- */
  const TOPICS = [['Bitcoin', /bitcoin|\bbtc\b/i], ['Litecoin', /litecoin|\bltc\b|litvm/i], ['NATO', /nato/i], ['AI race', /\bai\b|agi|gpt|lmarena|openai/i], ['Satoshi', /satoshi/i], ['India', /india/i], ['Football', /uefa|ballon|barcelona|haaland/i]];
  const hot = TOPICS.map(([n, re]) => { const ms = all.filter(m => re.test(m.q)); return { n, re, m0: ms.sort((a, b) => b.vol - a.vol)[0], c: ms.length, today: ms.reduce((s, m) => s + m.vol * (.004 + (UI.hsh(m.id + 'd') % 60) / 10000), 0) }; })
    .filter(t => t.c).sort((a, b) => b.today - a.today).slice(0, 6);
  const FLAME = '<svg class="hot__f" viewBox="0 0 12 14" aria-hidden="true"><path d="M6 .8c.4 2.4 3.9 4 3.9 7.6A3.9 3.9 0 0 1 2.1 8.4c0-1.5.8-2.6 1.6-3.3.1 1.2.7 2 1.4 2.3C4.6 5.2 5 2.8 6 .8z"/></svg>';
  $('#hot').innerHTML = hot.map((t, i) => `<li><button data-topic="${t.n}"><span class="hot__n">${String(i + 1).padStart(2, "0")}</span>${t.m0 ? UI.glyph(t.m0) : ""}<span class="hot__t">${t.n}<small>${t.c} market${t.c > 1 ? 's' : ''}</small></span><span class="hot__v">${M.money(t.today)} today</span>${i < 3 ? FLAME : '<i class="hot__sp"></i>'}<svg class="hot__c" viewBox="0 0 10 10"><path d="M3.6 2l3 3-3 3"/></svg></button></li>`).join('');
  $$('#hot [data-topic]').forEach(b => b.addEventListener('click', () => { const t = hot.find(x => x.n === b.dataset.topic); st.topic = t; st.q = ''; $('#q').value = ''; draw(); $('#all').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

  /* ---------- quick round gauge ---------- */
  const qg = $('#qg'), QS = ['q-btc-15m', 'q-ltc-15m', 'q-gold-1h'];
  let qi = 0;
  const gaugeHtml = q => { const a = M.asset(q.asset);
    return `<a class="qg" href="market.html?m=${q.id}" data-qg="${q.id}"><div class="qg__h">${UI.glyph({ ticker: a.sym })}<span><b>${a.name} up or down</b><small>${q.frameName} round</small></span><span class="qg__cd"><i class="pm__live"></i><b data-gcd>--</b></span></div>
      <div class="qg__g"><svg viewBox="0 0 200 112" aria-hidden="true"><path class="qg__tr" d="M16 104a84 84 0 0 1 168 0"/><path class="qg__v" data-garc d="M16 104a84 84 0 0 1 168 0" pathLength="100"/></svg>
        <div class="qg__c"><b data-gup>50%</b><span>chance of Up</span></div></div>
      <div class="qg__px"><span>Now <b data-gnow>--</b></span><span>To beat <b data-gbeat>--</b></span></div>
      <div class="qg__btns"><span class="qg__u">Up <b data-gu>50\u00a2</b></span><span class="qg__d">Down <b data-gd>50\u00a2</b></span></div></a>
      <div class="qg__sw">${QS.map((id, k) => `<button data-qs="${k}" class="${k === qi ? 'is-on' : ''}" aria-label="${M.asset(M.quick.find(x => x.id === id).asset).name}">${M.asset(M.quick.find(x => x.id === id).asset).sym}</button>`).join('')}<a href="quick.html">All quick markets</a></div>`; };
  const drawQ = () => { qg.innerHTML = gaugeHtml(M.quick.find(x => x.id === QS[qi])); $$('[data-qs]', qg).forEach(b => b.addEventListener('click', () => { qi = +b.dataset.qs; drawQ(); tickQ(); })); };
  const tickQ = () => { const el = $('[data-qg]', qg); if (!el) return; const q = M.quick.find(x => x.id === el.dataset.qg), a = M.asset(q.asset), now = Date.now() / 1000, rd = M.round(q.secs, now, q.off);
    const beat = M.priceAt(a.id, rd.start), cur = M.priceAt(a.id, now), u = M.lean(q, cur, beat), left = Math.max(0, Math.ceil(rd.end - now));
    $('[data-gcd]', el).textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    $('[data-gup]', el).textContent = u + '%'; $('[data-garc]', el).style.strokeDasharray = `${u} 100`;
    $('[data-gnow]', el).textContent = UI.fmtPx(a, cur); $('[data-gnow]', el).className = cur >= beat ? 'up' : 'dn'; $('[data-gbeat]', el).textContent = UI.fmtPx(a, beat);
    $('[data-gu]', el).textContent = u + '\u00a2'; $('[data-gd]', el).textContent = (100 - u) + '\u00a2'; };
  drawQ(); tickQ(); setInterval(() => { if (!document.hidden) tickQ(); }, 1000);

  /* ---------- live trades tape ---------- */
  const NAMES = M.leaderboard.map(r => r.name).concat(['alex24b34', 'pitchside', 'silverstack', 'lester', 'statecraft', 'gfworld', 'cryptojeff', 'seand', 'oracle.ltc', 'goldfinger', 'delphi', 'hoplite']);
  const AM = [25, 40, 50, 75, 100, 150, 200, 250, 500, 750, 1000, 2500];
  const r = UI.rng('tape');
  const tradeHtml = () => { const m = all[Math.floor(r() * all.length)], multi = m.type === 'multi', who = NAMES[Math.floor(r() * NAMES.length)];
    let side, px; if (multi) { const o = m.outcomes[Math.floor(r() * Math.min(3, m.outcomes.length))]; side = o[0]; px = o[1]; } else { const y = r() < M.yesPct(m) / 100; side = y ? 'Yes' : 'No'; px = y ? M.yesPct(m) : 100 - M.yesPct(m); }
    const no = side === 'No';
    return `<a class="tpx" href="market.html?m=${m.id}"><span class="av av--xs" data-tav="${esc(who)}"></span><b>${esc(who)}</b><span>bought</span><em class="${no ? 'n' : multi ? 'm' : 'y'}">${esc(side)}</em><span class="tp__a">$${AM[Math.floor(r() * AM.length)].toLocaleString('en-US')}</span><span class="tp__q">${esc(short(m.q))}</span><span class="tp__p">${Math.round(px)}\u00a2</span></a>`; };
  const tape = $('#tape'), row = Array.from({ length: 18 }, tradeHtml).join('');
  tape.innerHTML = row + row;
  $$('[data-tav]', tape).forEach(e => Shell.avatar(e, e.dataset.tav));

  /* trading-now counter drifts like a live room */
  let now = 1284; setInterval(() => { if (document.hidden) return; now = Math.max(1100, Math.min(1500, now + Math.round((Math.random() - .48) * 14))); $('#mxNow').textContent = now.toLocaleString('en-US'); }, 2200);

  /* ---------- biggest movers ---------- */
  const movers = all.filter(m => m.type !== 'multi' && live(m) && m.d24).sort((a, b) => Math.abs(b.d24) - Math.abs(a.d24)).slice(0, 4);
  $('#movers').innerHTML = movers.map(m => { const p = M.yesPct(m), up = m.d24 >= 0, pts = UI.series(m.id + 'mv', p, 40, p - m.d24 * 2.2), sp = UI.spark(pts, 160, 44);
    return `<a class="mvt ${up ? 'is-up' : 'is-dn'}" href="market.html?m=${m.id}"><div class="mvt__h">${UI.glyph(m)}<span>${esc(m.cat)}</span></div><p class="mvt__q">${esc(m.q)}</p>
      <div class="mvt__b"><span class="mvt__p">${pctTxt(p)}</span><span class="mvt__d">${up ? '\u25b2' : '\u25bc'} ${Math.abs(m.d24).toFixed(1)}</span>
      <svg viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true"><path class="mvt__l" d="${sp.line}"/></svg></div></a>`; }).join('');

  /* ---------- boosted ---------- */
  $('#feat').innerHTML = all.filter(m => m.boosted).map(UI.fcard).join('');

  /* ---------- all markets ---------- */
  const cats = ['All', ...new Set(all.map(m => m.cat))];
  const st = { limit: 12, cat: 'All', sort: 'trending', status: 'active', tok: 'all', marks: false, q: '', topic: null };
  $('#cats').innerHTML = cats.map(c => `<button class="chip ${c === 'All' ? 'is-on' : ''}" data-c="${c}">${c}<small>${c === 'All' ? all.length : all.filter(m => m.cat === c).length}</small></button>`).join('');
  $$('#cats .chip').forEach(b => b.addEventListener('click', () => { st.cat = b.dataset.c; st.topic = null; $$('#cats .chip').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));

  const SORTL = { trending: 'Trending', new: 'New', closing: 'Closing soon', d24: 'Biggest movers', vol: 'Total volume' };
  UI.sel($('#sort'), v => { st.sort = v; $('#sortL').textContent = SORTL[v]; draw(); });
  UI.sel($('#filt'), (v, x, g) => { if (g === 'st') st.status = v; if (g === 'tok') st.tok = v; $('#filtL').textContent = (st.status === 'active' ? 'Active' : 'All') + (st.tok !== 'all' ? ' \u00b7 ' + st.tok : ''); draw(); });
  $('#onlyMk').addEventListener('click', e => { e.preventDefault(); st.marks = !st.marks; e.currentTarget.classList.toggle('is-on', st.marks); e.currentTarget.setAttribute('aria-checked', st.marks); draw(); });
  $('#q').addEventListener('input', e => { st.q = e.target.value.trim().toLowerCase(); st.topic = null; draw(); });
  document.addEventListener('marks', () => st.marks && draw(true));
  Shell.on(() => draw(true));

  const trend = m => (m.trend || 0) * 1e8 + m.vol * (m.boosted ? 1.6 : 1) * 1e-3;
  function draw(keep) {
    if (keep !== true) st.limit = 12;
    let L = all.filter(m => (st.cat === 'All' || m.cat === st.cat) && (st.status === 'all' || live(m)) && (st.tok === 'all' || m.token === st.tok)
      && (!st.marks || S.marks.includes(m.id)) && (!st.q || (m.q + ' ' + m.cat).toLowerCase().includes(st.q)) && (!st.topic || st.topic.re.test(m.q)));
    const by = { trending: (a, b) => trend(b) - trend(a), new: (a, b) => new Date(b.start) - new Date(a.start), closing: (a, b) => new Date(a.end) - new Date(b.end), d24: (a, b) => Math.abs(b.d24 || 0) - Math.abs(a.d24 || 0), vol: (a, b) => b.vol - a.vol }[st.sort];
    L = L.sort(by); const total = L.length; L = L.slice(0, st.limit);
    const chip = st.topic ? `<div class="tchip">Topic: <b>${st.topic.n}</b><button id="tclr" aria-label="Clear topic">\u00d7</button></div>` : '';
    $('#grid').innerHTML = chip + (L.length ? L.map(m => UI.card(m)).join('') : `<div class="empty"><b>Nothing here yet</b>${st.marks ? 'Bookmark a market and it will show up here.' : 'Try a different search or category.'}</div>`);
    $('#tclr') && $('#tclr').addEventListener('click', () => { st.topic = null; draw(); });
    $('#more').innerHTML = total > L.length ? `<button class="btn btn--sm btn--ghost" id="loadMore"><span class="btn__fill"></span><span class="btn__t">Show more</span></button><span style="display:block;margin-top:14px">Showing ${L.length} of ${total}</span>` : (L.length ? `Showing all ${total}` : '');
    $('#loadMore') && $('#loadMore').addEventListener('click', () => { st.limit += 12; draw(true); });
  }
  draw();
})();
