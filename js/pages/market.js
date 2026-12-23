(() => {
  const { $, $$, S, LS, fmtOdds, toast } = Shell; const M = MIDAS;
  const qs = new URLSearchParams(location.search);
  const id = qs.get('m') || 'crypto-cap-2-5t';
  const quickQ = M.quick.find(q => q.id === id);
  const m = quickQ ? null : (M.byId(id) || M.markets[0]);
  const esc = UI.esc;
  const r = UI.rng(id);
  const NAMES = M.leaderboard.map(l => l.name).concat(['silverstack', 'pitchside', 'barrelboy', 'ltcmaxi', 'oracle_ix', 'goldfinger', 'stater', 'delphi99', 'pactolus', 'kingm']);
  const pick = () => NAMES[Math.floor(r() * NAMES.length)];

  /* ---------- model ---------- */
  let K; // what the page is about
  if (quickQ) {
    const a = M.asset(quickQ.asset);
    K = { kind: 'quick', id, title: `${a.name} up or down`, sub: quickQ.frameName + ' round', cat: 'Quick', img: { btc: 'img/c-a.webp', ltc: 'img/t-ltc.webp', gold: 'img/t-vault.webp', silver: 'img/d-a.webp', oil: 'img/t-oil.webp' }[a.id],
      token: 'USDC', fee: 0, vol: quickQ.vol, up: quickQ.up, a, secs: quickQ.secs, sides: [['up', 'Up'], ['down', 'Down']] };
    document.title = `${a.name} up or down, ${quickQ.frameName} \u00b7 Midas`;
  } else {
    const multi = m.type === 'multi';
    K = { kind: multi ? 'multi' : 'bin', id: m.id, title: m.q, cat: m.cat, img: m.img, pos: m.pos, token: m.token, fee: m.fee, vol: m.vol, m,
      outs: multi ? m.outcomes.map(o => ({ name: o[0], p: o[1] })) : null, pct: multi ? null : m.pct };
    document.title = m.q + ' \u00b7 Midas';
  }
  const priceOf = side => { // 0..1 share price for a side
    if (K.kind === 'bin') return side === 'yes' ? K.pct / 100 : 1 - K.pct / 100;
    if (K.kind === 'multi') { const o = K.outs.find(o => o.name === side); return o ? o.p / 100 : .5; }
    return side === 'up' ? K.up / 100 : 1 - K.up / 100;
  };

  /* ---------- header ---------- */
  $('#crumb').innerHTML = K.kind === 'quick'
    ? `<a href="markets.html">Markets</a><i>/</i><a href="quick.html">Quick</a><i>/</i><span>${K.a.sym} \u00b7 ${quickQ.frameName}</span>`
    : `<a href="markets.html">Markets</a><i>/</i><span>${K.cat}</span>`;
  const created = K.kind === 'quick' ? 'Rolling round' : m.created;
  const live = K.kind === 'quick' || new Date(m.end) > Date.now();
  $('#mh').innerHTML = `<div class="mh__g">${K.kind === 'quick' ? UI.glyph({ ticker: K.a.sym }) : UI.glyph(m)}</div>
    <div><div class="mh__tags"><span class="st ${live ? '' : 'st--off'}">${K.kind === 'quick' ? 'Live round' : live ? 'Active' : 'Closed'}</span><span class="mc__cat">${K.kind === 'quick' ? quickQ.frameName : K.cat}</span>${m && m.boosted ? '<span class="boost">2\u00d7 points</span>' : ''}</div>
    <h1 class="mh__q">${esc(K.title)}</h1>
    <p class="mh__by">${K.kind === 'quick' ? '<span class="av av--xs av--txt">M</span><b>Midas</b><span>\u00b7 a new round every ' + quickQ.frameName.toLowerCase().replace('daily', 'day') + '</span>' : `<span class="av av--xs" id="crAv"></span><b>${esc(m.creator)}</b><span>\u00b7 created ${created}</span>`}</p></div>
    <div class="mh__act">${UI.bm(K.id)}<button class="bm" id="share" aria-label="Copy link">${UI.ICON.share}</button></div>
    <dl class="kv" id="kv"></dl>`;
  if ($('#crAv')) Shell.avatar($('#crAv'), m.creator);
  $('#share').addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(location.href).catch(() => {}); toast('Link copied', 'Share this market anywhere', 'info'); });

  /* ---------- key figures ---------- */
  const kv = () => {
    if (K.kind === 'quick') { const rd = M.round(K.secs, undefined, quickQ.off);
      $('#kv').innerHTML = `<div><dt class="mono">Round volume</dt><dd>${M.money(K.vol)}</dd></div><div><dt class="mono">Token</dt><dd>USDC</dd></div>
        <div><dt class="mono">Price to beat</dt><dd id="kvBeat">${fmtP(M.priceAt(K.a.id, rd.start))}</dd></div><div><dt class="mono">Live price</dt><dd id="kvNow"></dd></div><div><dt class="mono">Round ends</dt><dd id="kvEnd"></dd></div>`; return; }
    $('#kv').innerHTML = `<div><dt class="mono">Total volume</dt><dd id="kvVol">${M.money(K.vol)}</dd></div><div><dt class="mono">Token</dt><dd>${K.token}</dd></div>
      <div><dt class="mono">Traders</dt><dd>${m.traders ? M.num(m.traders) : '0'}</dd></div><div><dt class="mono">Time left</dt><dd data-left="${m.end}">${M.leftTxt(m.end)}</dd></div>
      <div><dt class="mono">Ends</dt><dd class="sm">${M.fmtDate(m.end)}</dd></div>`;
  };
  const fmtP = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: K.a ? K.a.dp : 2, maximumFractionDigits: K.a ? K.a.dp : 2 });
  kv();

  /* ---------- chart ---------- */
  const COLORS = [...UI.OC, '#9b9285'];
  const TF = K.kind === 'quick' ? [] : [['1h', '1H', 60], ['1d', '1D', 96], ['1w', '1W', 84], ['1m', '1M', 90], ['all', 'All', 140]];
  let tf = '1w';
  const labelsFor = (k, n) => { const now = Date.now(), span = { '1h': 36e5, '1d': 864e5, '1w': 6048e5, '1m': 2592e6, all: now - new Date(m.start) }[k];
    return [0, 1, 2, 3, 4].map(i => { const d = new Date(now - span + span * i / 4);
      return k === '1h' || k === '1d' ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : k === '1w' ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }); };
  const tipFor = k => (i, n) => { const now = Date.now(), span = { '1h': 36e5, '1d': 864e5, '1w': 6048e5, '1m': 2592e6, all: now - new Date(m.start) }[k]; const d = new Date(now - span + span * i / (n - 1));
    return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  const drawChart = () => {
    if (K.kind === 'quick') return drawQuick();
    const n = TF.find(t => t[0] === tf)[2];
    let lines;
    if (K.kind === 'bin') { const pts = UI.series(K.id + tf, K.pct, n); lines = [{ name: 'Yes', color: pts[n - 1] >= pts[0] ? '#6ee39a' : '#ff7a68', fill: true, pts }]; }
    else lines = K.outs.slice(0, 4).map((o, i) => ({ name: o.name, color: COLORS[i], fill: i === 0, pts: UI.series(K.id + tf + i, o.p, n) }));
    UI.chart($('#chSvg'), lines, { labels: labelsFor(tf, n), tipLabel: tipFor(tf), fmt: v => fmtOdds(v) });
    const lead = K.kind === 'bin' ? K.pct : K.outs[0].p, first = lines[0].pts[0], d = lead - first;
    $('#chBig').innerHTML = fmtOdds(lead).replace(/[%\u00a2]/, s => s) + `<small>${K.kind === 'bin' ? 'chance of Yes' : esc(K.outs[0].name)}</small>`;
    $('#chD').innerHTML = `<span class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '\u25b2 +' : '\u25bc '}${Math.abs(d).toFixed(1)} pts</span> <span style="color:var(--dim)">${{ '1h': 'past hour', '1d': 'past day', '1w': 'past week', '1m': 'past month', all: 'since launch' }[tf]}</span>`;
    $('#chLeg').innerHTML = lines.length > 1 ? lines.map(L => `<span style="color:${L.color}"><i></i><em style="font-style:normal;color:var(--mute)">${esc(L.name)} ${fmtOdds(L.pts[L.pts.length - 1])}</em></span>`).join('') : '';
  };
  if (TF.length) { $('#tf').innerHTML = TF.map(t => `<button data-v="${t[0]}" class="${t[0] === tf ? 'is-on' : ''}">${t[1]}</button>`).join('');
    $$('#tf button').forEach(b => b.addEventListener('click', () => { tf = b.dataset.v; $$('#tf button').forEach(x => x.classList.toggle('is-on', x === b)); drawChart(); })); }
  else $('#tf').remove();

  /* quick: live price across the round, against the price to beat */
  function drawQuick() {
    const now = Date.now() / 1000, rd = M.round(K.secs, now, quickQ.off), beat = M.priceAt(K.a.id, rd.start), cur = M.priceAt(K.a.id, now);
    const N = 160, pts = []; const el = now - rd.start, frac = el / K.secs;
    for (let i = 0; i < N; i++) { const t = rd.start + K.secs * i / (N - 1); pts.push(t <= now ? M.priceAt(K.a.id, t) : null); }
    const have = pts.filter(v => v !== null); let lo = Math.min(beat, ...have), hi = Math.max(beat, ...have); const pad = (hi - lo) * .35 || beat * .0008; lo -= pad; hi += pad;
    const n = Math.max(2, have.length);
    const W = 1000, H = 300, PB = 22, PR = Math.round(1000 * (K.a.price > 1000 ? 80 : 58) / ($("#chSvg").clientWidth || 800)), X = i => i / (N - 1) * (W - PR), Yv = v => (1 - (v - lo) / (hi - lo)) * (H - PB);
    const d = have.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yv(v).toFixed(1)).join(' ');
    const ticks = [0, .25, .5, .75, 1].map(k => lo + (hi - lo) * k);
    const up = cur >= beat, col = up ? '#9fc08c' : '#d4907a';
    const lab = [0, .25, .5, .75, 1].map(k => new Date((rd.start + K.secs * k) * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }));
    $('#chSvg').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="chq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".16"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <g class="ch__grid">${ticks.map(t => `<line x1="0" x2="${W - PR}" y1="${Yv(t)}" y2="${Yv(t)}"/>`).join('')}</g>
      <line x1="0" x2="${W - PR}" y1="${Yv(beat)}" y2="${Yv(beat)}" stroke="#f3c960" stroke-dasharray="5 6" vector-effect="non-scaling-stroke" opacity=".8"/>
      <path d="${d} L${X(n - 1)} ${H - PB} L0 ${H - PB}Z" fill="url(#chq)"/><path class="ch__ln" d="${d}" stroke="${col}"/>
      <line x1="${X(n - 1)}" x2="${X(n - 1)}" y1="0" y2="${H - PB}" stroke="rgba(236,226,206,.12)" vector-effect="non-scaling-stroke"/></svg>` + UI.axes(ticks.map(t => [Yv(t) / H, fmtP(t)]), lab, (W - PR) / W);
    const diff = cur - beat;
    $('#chBig').innerHTML = `${fmtP(cur)}<small>${K.a.sym} live</small>`;
    $('#chD').innerHTML = `<span class="${up ? 'up' : 'dn'}">${up ? '\u25b2 +' : '\u25bc '}${fmtP(Math.abs(diff)).slice(1)} (${(diff / beat * 100).toFixed(3)}%)</span> <span style="color:var(--dim)">vs price to beat ${fmtP(beat)}</span>`;
    $('#chLeg').innerHTML = `<span style="color:#f3c960"><i style="background:none;border-top:1.5px dashed"></i><em style="font-style:normal;color:var(--mute)">Price to beat</em></span><span style="color:${col}"><i></i><em style="font-style:normal;color:var(--mute)">${K.a.name}</em></span>`;
    const left = Math.max(0, Math.ceil(rd.end - now)); const mm = Math.floor(left / 3600), mi = Math.floor(left % 3600 / 60), se = left % 60;
    if ($('#kvNow')) { $('#kvNow').innerHTML = `<span class="${up ? 'up' : 'dn'}">${fmtP(cur)}</span>`; $('#kvBeat').textContent = fmtP(beat); $('#kvEnd').textContent = (mm ? mm + 'h ' : '') + String(mi).padStart(2, '0') + 'm ' + String(se).padStart(2, '0') + 's'; }
    // crowd leans with the move
    K.up = M.lean(quickQ, cur, beat);
  }
  drawChart();
  if (K.kind === 'quick') setInterval(() => { if (!document.hidden) { drawQuick(); ticketPrices(); } }, 1000);

  /* ---------- outcomes (multi) ---------- */
  const drawOutcomes = () => {
    if (K.kind !== 'multi') return; $('#oc').hidden = false;
    $('#oc').innerHTML = K.outs.map((o, i) => `<div class="oc__r ${sel.side === o.name ? 'is-sel' : ''}"><div><b>${esc(o.name)}</b><span class="mono">${M.money(K.vol * o.p / 100 * (.8 + r() * .3))} vol</span></div><span class="oc__p">${fmtOdds(o.p)}</span>
      <div class="mc__btns"><button class="yn yn--y" data-pick="${esc(o.name)}" data-mode="buy">Yes <b>${UI.cents(o.p)}</b></button><button class="yn yn--n" data-pick="${esc(o.name)}" data-mode="no">No <b>${UI.cents(100 - o.p)}</b></button></div></div>`).join('');
    $$('#oc [data-pick]').forEach(b => b.addEventListener('click', () => { sel.side = b.dataset.pick; sel.mode = 'buy'; if (b.dataset.mode === 'no') toast('Buying No on one outcome', 'Pick the outcome you think wins, or sell your Yes shares', 'info'); renderTicket(); drawOutcomes(); if (innerWidth < 960) $('#tt').scrollIntoView({ behavior: 'smooth' }); }));
  };

  /* ---------- rules + notes ---------- */
  if (K.kind === 'quick') {
    $('#ru').innerHTML = `<h3>Rules and resolution</h3><div class="ru__res"><span class="mono lbl">Resolves</span><b>Up or Down</b></div>
      <p>Resolves <b style="color:var(--yes);font-weight:500">Up</b> if the ${K.a.name} price at the close of this round is higher than the price to beat, which is the price at the round's open. Otherwise it resolves <b style="color:var(--no);font-weight:500">Down</b>. A new round opens the moment this one closes.</p>
      <dl><div><dt class="mono">Source</dt><dd>Aggregated exchange feeds, verified against independent providers</dd></div><div><dt class="mono">Round length</dt><dd>${quickQ.frameName}</dd></div>
      <div><dt class="mono">Dispute window</dt><dd>2 to 4 hours</dd></div><div><dt class="mono">Payout</dt><dd>$1 per winning share, in USDC</dd></div></dl>`;
    $('#cn').remove();
  } else {
    $('#ru').innerHTML = `<h3>Rules and resolution</h3>
      <div class="ru__res"><span class="mono lbl">Resolves to</span><b>${K.kind === 'bin' ? 'Yes or No' : K.outs.length + ' outcomes'}</b></div>
      <p>${esc(m.rule)}</p>
      <dl><div><dt class="mono">Source</dt><dd>${esc(m.source)}</dd></div><div><dt class="mono">Observation window</dt><dd>${M.fmtDate(m.start)} to ${M.fmtDate(m.end)}</dd></div>
      <div><dt class="mono">Dispute window</dt><dd>24 to 48 hours after resolution</dd></div><div><dt class="mono">Created by</dt><dd>${esc(m.creator || 'Midas')}, ${(m.fee ?? 1).toFixed(2)}% creator fee</dd></div></dl>
      <div class="ru__more">${m.rules ? `<div class="ru__full">${esc(m.rules).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</div>` : ''}<ol><li>Most markets resolve automatically from oracle feeds, with AI assistance.</li><li>Anyone can dispute during the dispute window by posting a bond and evidence. The Judge Team reviews it.</li><li>Correct resolutions earn 100 Midas Points; rejected disputes cost 500.</li><li>Once a market is Closed, the outcome is permanent and winners redeem $1 a share.</li></ol></div>
      <button class="tlink" id="ruMore" style="margin-top:18px">See all rules</button>`;
    $('#ruMore').addEventListener('click', e => { const o = $('#ru').classList.toggle('is-open'); e.target.textContent = o ? 'Show less' : 'See all rules'; });
    $('#cn').innerHTML = `<h3>Creator notes</h3><p>${esc(m.notes)}</p>`;
  }

  /* ---------- trade ticket ---------- */
  const sel = { mode: 'buy', side: K.kind === 'bin' ? (qs.get('side') === 'no' ? 'no' : 'yes') : K.kind === 'multi' ? K.outs[0].name : (qs.get('side') === 'down' ? 'down' : 'up'), amt: '' };
  const sidesList = () => K.kind === 'bin' ? [['yes', 'Yes'], ['no', 'No']] : K.kind === 'multi' ? K.outs.map(o => [o.name, o.name]) : K.sides;
  const held = side => S.pos.filter(p => p.id === K.id && p.side === side).reduce((a, p) => a + p.shares, 0);
  const feeRate = () => (1 + K.fee) / 100;
  function renderTicket() {
    const w = S.wallet, bal = S.bal[K.token] || 0;
    const sides = sidesList();
    $('#tt').innerHTML = `<div class="tt__grab" aria-hidden="true"></div><p class="tt__mq">${esc(K.title)}</p><div class="tt__tabs"><button data-mode="buy" class="${sel.mode === 'buy' ? 'is-on' : ''}">Buy</button><button data-mode="sell" class="${sel.mode === 'sell' ? 'is-on' : ''}">Sell</button></div>
      <div class="tt__in">
        <div class="tt__oc ${K.kind === 'multi' ? 'tt__oc--multi' : ''}">${sides.map(([v, l]) => `<button class="ob ${sel.side === v ? 'is-on' : ''}" data-s="${K.kind === 'multi' ? 'o' : v}" data-v="${esc(v)}">${esc(l)}<span data-px="${esc(v)}">${UI.cents(priceOf(v) * 100)}</span></button>`).join('')}</div>
        <div class="tt__amt"><div class="tt__row"><span class="tt__tok">${UI.tokChip(K.token)}${sel.mode === 'buy' ? K.token : 'Shares'}</span><input class="tt__val" id="amt" inputmode="decimal" placeholder="0" value="${sel.amt}" aria-label="Amount"></div>
          <div class="tt__sub"><span>${sel.mode === 'buy' ? (w ? 'Balance ' + bal.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + K.token : 'Connect to see balance') : 'You hold ' + held(sel.side).toFixed(2)}</span>${w ? '<button id="max">Max</button>' : ''}</div></div>
        <div class="tt__q">${sel.mode === 'buy' ? ['+10', '+50', '+100', '+500'].map(v => `<button data-add="${v.slice(1)}">${v}</button>`).join('') : ['25%', '50%', '75%', '100%'].map(v => `<button data-pc="${parseInt(v)}">${v}</button>`).join('')}</div>
        <dl class="tt__dl" id="ttDl"></dl>
        <div class="tt__win" id="ttWin"></div>
        <div id="ttBtn"></div>
        <p class="tt__note">${K.kind === 'quick' ? 'Rounds settle automatically at the close.' : 'Sell any time before the market resolves.'}</p>
        <div id="ttPos"></div>
      </div>`;
    $$('.tt__tabs button').forEach(b => b.addEventListener('click', () => { sel.mode = b.dataset.mode; sel.amt = ''; renderTicket(); }));
    $$('.ob').forEach(b => b.addEventListener('click', () => { sel.side = b.dataset.v; renderTicket(); drawOutcomes(); }));
    const inp = $('#amt'); inp.addEventListener('input', () => { inp.value = inp.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'); sel.amt = inp.value; calc(); });
    $$('[data-add]').forEach(b => b.addEventListener('click', () => { sel.amt = String((parseFloat(sel.amt) || 0) + +b.dataset.add); inp.value = sel.amt; calc(); }));
    $$('[data-pc]').forEach(b => b.addEventListener('click', () => { sel.amt = (held(sel.side) * b.dataset.pc / 100).toFixed(2); inp.value = sel.amt; calc(); }));
    $('#max') && $('#max').addEventListener('click', () => { sel.amt = sel.mode === 'buy' ? String(Math.floor(bal * 100) / 100) : held(sel.side).toFixed(2); inp.value = sel.amt; calc(); });
    calc();
  }
  function calc() {
    const a = parseFloat(sel.amt) || 0, px = priceOf(sel.side), w = S.wallet, bal = S.bal[K.token] || 0, label = sideLabel(sel.side);
    let rows, win, cta, ok = false, why = '';
    if (sel.mode === 'buy') {
      const fee = a * feeRate(), sh = px > 0 ? (a - fee) / px : 0;
      rows = [['Avg price', UI.cents(px * 100)], ['Shares', sh.toFixed(2)], ['Fees', '$' + fee.toFixed(2) + ' (' + (1 + K.fee).toFixed(1) + '%)'], ['Points earned', Math.floor(a * (m && m.boosted ? 2 : 1)).toLocaleString('en-US') + ' MP']];
      win = `<span>To win</span><b>$${(sh).toFixed(2)}</b>`;
      ok = a >= 1 && a <= bal; why = a > bal ? 'Not enough ' + K.token : a > 0 && a < 1 ? 'Minimum trade is $1' : '';
      cta = `Buy ${label}`;
    } else {
      const h = held(sel.side), proceeds = a * px * (1 - feeRate());
      rows = [['Price', UI.cents(px * 100)], ['You hold', h.toFixed(2) + ' shares'], ['Fees', '$' + (a * px * feeRate()).toFixed(2)]];
      win = `<span>You receive</span><b>$${proceeds.toFixed(2)}</b>`;
      ok = a > 0 && a <= h + 1e-9; why = h === 0 ? 'You hold no ' + label + ' shares' : a > h ? 'More than you hold' : '';
      cta = `Sell ${label}`;
    }
    $('#ttDl').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('#ttWin').innerHTML = win;
    $('#ttBtn').innerHTML = !w ? UI.btn('Connect wallet', '', '', 'data-connect') : UI.btn(why || cta, '', '', `id="go" ${ok ? '' : 'disabled'}`);
    $('#go') && $('#go').addEventListener('click', trade);
    const mine = S.pos.filter(p => p.id === K.id);
    $('#ttPos').innerHTML = mine.length ? `<div class="tt__pos">Your position: ${[...new Set(mine.map(p => p.side))].map(sd => `<b>${held(sd).toFixed(2)} ${esc(sideLabel(sd))}</b>`).join(' \u00b7 ')}</div>` : '';
  }
  const sideLabel = sd => K.kind === 'bin' ? (sd === 'yes' ? 'Yes' : 'No') : K.kind === 'quick' ? (sd === 'up' ? 'Up' : 'Down') : sd;
  function ticketPrices() { $$('[data-px]').forEach(e => { e.textContent = UI.cents(priceOf(e.dataset.px) * 100); }); if (document.activeElement !== $('#amt')) calc(); }
  function trade() {
    const b = $('#go'); b.disabled = true; $('.btn__t', b).innerHTML = '<span class="spin spin--sm"></span>Confirming';
    setTimeout(() => {
      const a = parseFloat(sel.amt), px = priceOf(sel.side), label = sideLabel(sel.side); let pos = S.pos;
      if (sel.mode === 'buy') {
        const sh = (a - a * feeRate()) / px;
        pos.push({ id: K.id, kind: K.kind, side: sel.side, label, shares: sh, cost: a, avg: px, t: Date.now(), q: K.title, img: K.img, token: K.token, end: m ? m.end : null });
        Shell.addBal(K.token, -a); nudge(sel.side, +1);
        { const c = LS.get('cat', null); if (c) { c.vol = (c.vol || 0) + a; LS.set('cat', c); } }
        LS.set('acts', [{ t: Date.now(), type: 'Buy', q: K.title, id: K.id, label, shares: sh, amt: a }, ...S.acts].slice(0, 60));
        toast('Order filled', `${sh.toFixed(2)} ${label} shares \u00b7 avg ${UI.cents(px * 100)}`);
        addAct({ who: 'You', side: sel.side, label, sh, px, me: true });
      } else {
        let left = a; pos = pos.map(p => { if (p.id !== K.id || p.side !== sel.side || left <= 0) return p; const take = Math.min(p.shares, left); left -= take; const k = (p.shares - take) / p.shares; return { ...p, shares: p.shares - take, cost: p.cost * k }; }).filter(p => p.shares > 1e-6);
        const proceeds = a * px * (1 - feeRate()); Shell.addBal(K.token, proceeds); nudge(sel.side, -1);
        LS.set('acts', [{ t: Date.now(), type: 'Sell', q: K.title, id: K.id, label, shares: a, amt: proceeds }, ...S.acts].slice(0, 60));
        toast('Sold', `${a.toFixed(2)} ${label} shares for $${proceeds.toFixed(2)}`);
      }
      LS.set('pos', pos); sel.amt = ''; renderTicket(); Shell.emit();
    }, 900);
  }
  /* trades move the price a touch */
  function nudge(side, dir) {
    if (K.kind === 'bin') { K.pct = Math.max(2, Math.min(98, K.pct + (side === 'yes' ? 1 : -1) * dir * (.4 + r() * .6))); K.pct = Math.round(K.pct * 10) / 10; }
    else if (K.kind === 'multi') { const o = K.outs.find(o => o.name === side); if (o) { o.p = Math.max(1, Math.min(97, o.p + dir * .8)); } const s = K.outs.reduce((a, o) => a + o.p, 0); K.outs.forEach(o => o.p = Math.round(o.p / s * 1000) / 10); }
    drawChart(); drawOutcomes(); ticketPrices();
  }
  Shell.on(renderTicket);
  renderTicket(); drawOutcomes();

  /* ---------- comments / holders / activity ---------- */
  const CM = [
    ['rdhxlzrdyy', 'Letsgo', 18 * 1440, 'yes'],
    [pick(), 'Volume has picked up a lot this week. Holding my side to the close.', 3 * 1440 + 200, 'yes'],
    [pick(), 'Rules are tight, which is why I trust this one. Source is clear.', 2 * 1440, null],
    [pick(), 'The crowd is overpricing this. Took the other side at a discount.', 900, 'no'],
    [pick(), 'Bought the dip. Odds feel too low for how things are trending.', 140, 'yes'],
  ];
  if (K.kind === 'quick') CM.splice(0, CM.length, [pick(), 'Momentum into the close, taking Up.', 6, 'up'], [pick(), 'These rounds are addictive.', 18, null], [pick(), 'Faded the spike, Down it is.', 31, 'down']);
  let comments = CM.map(([n, t, mins, s]) => ({ n, t, mins, s, likes: Math.floor(r() * 24), liked: false }));
  const acts = Array.from({ length: 14 }, (_, i) => { const sd = sidesList()[Math.floor(r() * sidesList().length)][0]; return { who: pick(), side: sd, label: sideLabel(sd), sh: 20 + r() * 1800, px: priceOf(sd), mins: i * (3 + r() * 20) + r() * 3 }; });
  let tab = 'cm';
  const sideCls = sd => 'side side--' + (K.kind === 'multi' ? 'o' : sd);
  function drawSoc() {
    $('#nCm').textContent = comments.length;
    if (tab === 'cm') {
      $('#socP').innerHTML = `<div class="cm-new"><textarea id="cmT" placeholder="${S.wallet ? 'Say what you think, and why' : 'Connect to comment'}" ${S.wallet ? '' : 'readonly data-connect'}></textarea>${UI.btn('Post', '', 'btn--sm', S.wallet ? 'id="cmGo"' : 'data-connect')}</div>` +
        comments.map((c, i) => `<div class="cm"><span class="av av--txt">${UI.nameAv(c.n)}</span><div><div class="cm__h"><b>${esc(c.n)}</b>${c.s ? `<span class="pill ${'pill--' + (c.s === 'yes' || c.s === 'up' ? 'live' : 'closed')}">${sideLabel(c.s)} holder</span>` : ''}<span class="mono">${UI.ago(c.mins)}</span></div><p>${esc(c.t)}</p>
          <div class="cm__a"><button data-like="${i}" class="${c.liked ? 'is-on' : ''}">\u2661 ${c.likes + (c.liked ? 1 : 0)}</button><button data-reply="${i}">Reply</button></div></div></div>`).join('');
      $('#cmGo') && $('#cmGo').addEventListener('click', () => { const v = $('#cmT').value.trim(); if (!v) return; comments.unshift({ n: Shell.short(S.wallet.addr), t: v, mins: 0, s: null, likes: 0 }); drawSoc(); toast('Comment posted'); });
      $$('[data-like]').forEach(b => b.addEventListener('click', () => { const c = comments[b.dataset.like]; c.liked = !c.liked; drawSoc(); }));
      $$('[data-reply]').forEach(b => b.addEventListener('click', () => { if (!S.wallet) return Shell.connect(); const t = $('#cmT'); t.value = '@' + comments[b.dataset.reply].n + ' '; t.focus(); }));
    } else if (tab === 'ho') {
      const sides = sidesList().slice(0, 2);
      $('#socP').innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:28px">` + sides.map(([v, l]) => {
        const rr = UI.rng(K.id + v); const list = Array.from({ length: 6 }, () => [NAMES[Math.floor(rr() * NAMES.length)], 400 + rr() * 90000]).sort((a, b) => b[1] - a[1]);
        return `<div><p class="mono lbl" style="margin-bottom:12px"><span class="${sideCls(v)}">${esc(l)}</span> holders</p><table class="tbl"><thead><tr><th>Trader</th><th>Shares</th></tr></thead><tbody>${list.map(([n, s]) => `<tr><td><span class="who"><span class="av av--xs av--txt" style="width:24px;height:24px;font-size:9px">${UI.nameAv(n)}</span>${esc(n)}</span></td><td class="num">${M.num(s)}</td></tr>`).join('')}</tbody></table></div>`; }).join('') + '</div>';
    } else {
      $('#socP').innerHTML = `<div class="tbl-wrap"><table class="tbl" id="acT"><thead><tr><th>Trader</th><th>Side</th><th>Shares</th><th>Price</th><th>When</th></tr></thead><tbody>${acts.map(rowAct).join('')}</tbody></table></div>`;
    }
  }
  const rowAct = (a, isNew) => `<tr class="${isNew ? 'is-new' : ''}"><td><span class="who"><span class="av av--xs av--txt" style="width:24px;height:24px;font-size:9px">${a.me ? 'YOU' : UI.nameAv(a.who)}</span>${esc(a.who)}</span></td><td><span class="${sideCls(a.side)}">Bought ${esc(a.label)}</span></td><td class="num">${M.num(a.sh, 2)}</td><td class="num">${UI.cents(a.px * 100)}</td><td class="num" style="color:var(--dim)">${UI.ago(a.mins)}</td></tr>`;
  function addAct(a) { a.mins = 0; acts.unshift(a); acts.length = 20; if (tab === 'ac') { const tb = $('#acT tbody'); tb.insertAdjacentHTML('afterbegin', rowAct(a, true)); while (tb.rows.length > 20) tb.deleteRow(-1); } }
  UI.tabs($('#socTabs'), t => { tab = t; drawSoc(); });
  drawSoc(); Shell.on(drawSoc);
  // the market keeps trading while you watch
  setInterval(() => { if (document.hidden) return; const sd = sidesList()[Math.floor(Math.random() * Math.min(2, sidesList().length))][0];
    addAct({ who: pick(), side: sd, label: sideLabel(sd), sh: 10 + Math.random() * 600, px: priceOf(sd) });
    if (K.kind !== 'quick' && Math.random() < .5) { K.vol += 50 + Math.random() * 900; const v = $('#kvVol'); v && (v.textContent = M.money(K.vol)); } }, 6500);

  /* ---------- related ---------- */
  if (K.kind === 'quick') { $('#relT').textContent = 'More quick markets'; $('#rel .tlink').href = 'quick.html'; $('#rel .tlink').textContent = 'All quick markets';
    $('#relG').innerHTML = M.markets.filter(x => x.cat === 'Crypto').slice(0, 3).map(x => UI.card(x)).join(''); $('#relT').textContent = 'Longer-dated markets'; }
  else { const rel = M.markets.filter(x => x.id !== m.id).sort((a, b) => (b.cat === m.cat) - (a.cat === m.cat) || b.vol - a.vol).slice(0, 3); $('#relG').innerHTML = rel.map(x => UI.card(x)).join(''); }

  /* ---------- phone: a sticky buy bar, and the ticket rises as a bottom sheet ---------- */
  if (matchMedia('(max-width: 760px)').matches) {
    document.body.classList.add('has-mbar');
    const tt = $('#tt'), back = document.createElement('div'), bar = document.createElement('div');
    back.className = 'tt-back'; bar.className = 'mbar'; document.body.append(back, bar);
    tt.setAttribute('role', 'dialog'); tt.setAttribute('aria-label', 'Trade');
    const open = side => { if (side) { sel.side = side; sel.mode = 'buy'; renderTicket(); drawOutcomes(); }
      tt.scrollTop = 0; document.body.classList.add('tt-open'); window.__lenis && window.__lenis.stop(); };
    const close = () => { document.body.classList.remove('tt-open'); window.__lenis && window.__lenis.start(); };
    back.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    // pull the sheet down to dismiss it
    let y0 = null;
    tt.addEventListener('touchstart', e => { y0 = tt.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    tt.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) { tt.style.transition = 'none'; tt.style.transform = `translateY(${dy}px)`; } }, { passive: true });
    tt.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; tt.style.transition = ''; tt.style.transform = ''; if (dy > 90) close(); });
    const drawBar = () => { bar.innerHTML = K.kind === 'multi' ? `<button class="is-t" data-o="">Trade ${esc(sel.side)}</button>`
      : sidesList().slice(0, 2).map(([v, l], i) => `<button class="${i ? 'is-n' : 'is-y'}" data-o="${esc(v)}"><span>Buy ${esc(l)}</span><b>${UI.cents(priceOf(v) * 100)}</b></button>`).join(''); };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(b.dataset.o || null); });
    drawBar(); setInterval(() => { if (!document.hidden && !document.body.classList.contains('tt-open')) drawBar(); }, 1500);
    $('#oc').addEventListener('click', e => { if (e.target.closest('[data-pick]')) setTimeout(() => { drawBar(); open(); }, 0); });
  }
  Shell.on(() => { drawChart(); ticketPrices(); });
})();
