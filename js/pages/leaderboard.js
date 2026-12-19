(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const st = { by: 'pnl', per: 'epoch' };
  const scale = r => st.per === 'all' ? 1 + (UI.rng(r.name)() * 1.6) : 1;
  const val = (r, k) => k === 'preds' || k === 'refs' ? Math.round(r[k] * (st.per === 'all' ? 1 + UI.rng(r.name + k)() * 3 : 1)) : r[k] * scale(r);
  const fm = (k, v) => k === 'pnl' ? (v >= 0 ? '+' : '') + M.money(v) : k === 'volume' ? M.money(v) : k === 'points' ? M.num(v, 0) : M.num(v);
  const end = () => { const n = new Date(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)).toISOString(); };
  $('#epLeft').setAttribute('data-left', end()); $('#epLeft').textContent = M.leftTxt(end());
  $$('#by .chip').forEach(b => b.addEventListener('click', () => { st.by = b.dataset.v; $$('#by .chip').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  $$('#per button').forEach(b => b.addEventListener('click', () => { st.per = b.dataset.v; $$('#per button').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));
  const LBL = { pnl: 'Profit', volume: 'Volume', refs: 'Referrals', points: 'Points' };
  function draw() {
    const rows = M.leaderboard.map(r => ({ ...r, v: { pnl: val(r, 'pnl'), volume: val(r, 'volume'), preds: val(r, 'preds'), refs: val(r, 'refs'), points: val(r, 'points') } }))
      .sort((a, b) => b.v[st.by] - a.v[st.by] || b.v.pnl - a.v.pnl);
    const top = rows.slice(0, 3), order = [1, 0, 2];
    $('#pod').innerHTML = order.map(i => { const r = top[i]; return `<article class="panel pd pd--${i + 1}" data-rv>
      <span class="pd__rk">${i + 1}</span>
      <div class="pd__who"><span class="av av--lg" data-avn="${UI.esc(r.name)}"></span><div><b>${UI.esc(r.name)}</b><span class="mono">${r.title}</span></div></div>
      <p class="mono lbl" style="margin-bottom:10px">${LBL[st.by]}</p>
      <div class="pd__pnl" style="${st.by === 'pnl' ? '' : 'color:var(--bone)'}">${fm(st.by, r.v[st.by])}</div>
      <dl>${['pnl', 'volume', 'preds', 'points'].filter(k => k !== st.by).slice(0, 4).concat(st.by === 'pnl' ? [] : []).map(k => `<div><dt class="mono">${{ pnl: 'Profit', volume: 'Volume', preds: 'Predictions', points: 'Points', refs: 'Referrals' }[k]}</dt><dd>${fm(k, r.v[k])}</dd></div>`).join('')}</dl>
    </article>`; }).join('');
    $$('[data-avn]').forEach(e => Shell.avatar(e, e.dataset.avn));
    $$('#tb th[data-k]').forEach(th => th.style.color = th.dataset.k === st.by ? 'var(--g1)' : '');
    const body = rows.slice(3).map((r, i) => `<tr><td class="rk">#${i + 4}</td><td><span class="who"><span class="av" data-avn="${UI.esc(r.name)}"></span><span>${UI.esc(r.name)}<span class="lvl">${r.title}</span></span></span></td>
      <td class="num up">${fm('pnl', r.v.pnl)}</td><td class="num">${fm('volume', r.v.volume)}</td><td class="num">${r.v.preds}</td><td class="num">${r.v.refs}</td><td class="num">${fm('points', r.v.points)}</td></tr>`);
    if (S.wallet) body.push(`<tr class="is-me"><td class="rk">#482</td><td><span class="who"><span class="av" data-avn="${S.wallet.addr}"></span><span>You<span class="lvl">${Shell.short(S.wallet.addr)}</span></span></span></td><td class="num up">+$${(S.pos.length * 12.4).toFixed(2)}</td><td class="num">${M.money(S.pos.reduce((a, p) => a + p.cost, 0))}</td><td class="num">${S.pos.length}</td><td class="num">0</td><td class="num">${M.num(Math.floor(S.pos.reduce((a, p) => a + p.cost, 0)))}</td></tr>`);
    $('#tb').dataset.by = st.by; $('#tb tbody').innerHTML = body.join('');
    $$('#tb [data-avn]').forEach(e => Shell.avatar(e, e.dataset.avn));
    $('#you').innerHTML = S.wallet ? 'Your row is highlighted at the bottom' : '<button class="tlink" data-connect>Connect a wallet</button> to see where you rank';
    UI.reveal();
  }
  draw(); Shell.on(draw);
})();
