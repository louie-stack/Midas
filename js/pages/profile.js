(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  let tab = 'pos';
  const markPx = p => { if (p.kind === 'quick') return p.avg; const m = M.byId(p.id); if (!m) return p.avg;
    if (m.type === 'multi') { const o = m.outcomes.find(o => o[0] === p.side); return o ? o[1] / 100 : p.avg; } return p.side === 'yes' ? m.pct / 100 : 1 - m.pct / 100; };
  function draw() {
    const w = S.wallet;
    if (!w) { $('#pf').innerHTML = `<header class="ph"><div><h1 class="ph__t">Portfolio</h1><p class="ph__s">Your positions, your history and your progress toward the Catalyst badge, in one place.</p></div></header>
      ${UI.lock('Connect your wallet to view your portfolio', 'Positions, profit and loss, activity and rewards appear here once you connect.', [['Portfolio value', '$--'], ['Cash', '$--'], ['Open profit and loss', '--'], ['Volume', '$--']])}
      <section class="pf__more"><div class="sec-t"><h2>Busiest today</h2><a class="tlink" href="markets.html">All markets</a></div><div class="grid">${M.open().sort((a, b) => b.vol24 - a.vol24).slice(0, 4).map(UI.card).join('')}</div></section>`; return; }
    const pos = S.pos, cash = S.bal.USDC || 0;
    const val = pos.reduce((a, p) => a + p.shares * markPx(p), 0), cost = pos.reduce((a, p) => a + p.cost, 0), pnl = val - cost, vol = cost + Catalyst.get().vol;
    $('#pf').innerHTML = `<header class="ph"><div class="pf"><span class="av av--xl" data-av></span><div><h1>${Shell.short(w.addr)}</h1><span class="mono">Advance Predictor \u00b7 ${w.name} \u00b7 LitVM testnet</span></div></div>
      <div class="ph__r" style="gap:8px">${UI.btn('Faucet USDC', '', 'btn--sm btn--ghost', 'data-faucet="USDC"')}${UI.btn('Copy address', '', 'btn--sm btn--ghost', 'data-copy')}</div></header>
      <div class="dash">
        <section class="panel stats c12"><div class="tile"><p class="tile__l mono"><span>Portfolio value</span></p><div class="tile__n">$${(val + cash).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div><p class="tile__d">Positions plus cash</p></div>
        <div class="tile"><p class="tile__l mono"><span>Cash</span><span>USDC</span></p><div class="tile__n">$${cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div><p class="tile__d">${(S.bal.zkLTC || 0).toFixed(4)} zkLTC</p></div>
        <div class="tile"><p class="tile__l mono"><span>Open profit and loss</span></p><div class="tile__n ${pnl >= 0 ? 'up' : 'dn'}">${pnl >= 0 ? '+' : '\u2212'}$${Math.abs(pnl).toFixed(2)}</div><p class="tile__d">${cost ? ((pnl / cost) * 100).toFixed(1) + '% on ' + M.money(cost) + ' staked' : 'No open positions'}</p></div>
        <div class="tile"><p class="tile__l mono"><span>Volume</span></p><div class="tile__n">${M.money(vol)}</div><p class="tile__d">${pos.length} open position${pos.length === 1 ? '' : 's'}</p></div></section>
        <section class="panel c8" style="align-self:start">
          <div class="tabs" id="tabs"><button class="tab ${tab === 'pos' ? 'is-on' : ''}" data-t="pos">Positions<small>${pos.length}</small></button><button class="tab ${tab === 'act' ? 'is-on' : ''}" data-t="act">Activity</button><button class="tab ${tab === 'mk' ? 'is-on' : ''}" data-t="mk">Created markets</button></div>
          <div class="tp" id="tp"></div>
        </section>
        <section class="panel tile c4" style="align-self:start" id="cat"></section>
      </div>`;
    Shell.avatar($('[data-av]'), w.addr);
    UI.tabs($('#tabs'), t => { tab = t; panel(); });
    Catalyst.render($('#cat'), { link: true }); panel();
  }
  function panel() {
    const pos = S.pos;
    if (tab === 'pos') {
      $('#tp').innerHTML = pos.length ? `<div class="tbl-wrap"><table class="tbl tbl--pos"><thead><tr><th>Market</th><th>Side</th><th>Shares</th><th>Avg</th><th>Now</th><th>Value</th></tr></thead><tbody>${pos.map(p => { const now = markPx(p), v = p.shares * now, g = v - p.cost;
        return `<tr><td><span class="pos__q">${UI.thumb(M.byId(p.id) || { q: p.q })}<a href="market.html?m=${p.id}">${UI.esc(p.q)}</a></span></td><td><span class="side side--${p.kind === 'multi' ? 'o' : p.side}">${UI.esc(p.label)}</span></td><td class="num">${M.num(p.shares, 2)}</td><td class="num">${UI.cents(p.avg * 100)}</td><td class="num">${UI.cents(now * 100)}</td>
          <td class="num">$${v.toFixed(2)}<span class="lvl ${g >= 0 ? 'up' : 'dn'}">${g >= 0 ? '+' : '\u2212'}$${Math.abs(g).toFixed(2)}</span></td></tr>`; }).join('')}</tbody></table></div>`
        : `<div class="empty"><b>No open positions</b>Pick a side on any market and it shows up here.<p style="margin-top:20px">${UI.btn('Browse markets', 'markets.html', 'btn--sm')}</p></div>`;
    } else if (tab === 'act') {
      const a = S.acts;
      $('#tp').innerHTML = a.length ? `<div class="tbl-wrap"><table class="tbl tbl--act"><thead><tr><th>When</th><th>Action</th><th>Market</th><th>Amount</th></tr></thead><tbody>${a.map(x => `<tr><td class="num" style="color:var(--dim)">${new Date(x.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td><td>${x.type} <span class="side side--${/yes|up/i.test(x.label) ? 'yes' : /no|down/i.test(x.label) ? 'no' : 'o'}">${UI.esc(x.label)}</span></td><td style="white-space:normal;min-width:220px"><a href="market.html?m=${x.id}">${UI.esc(x.q)}</a></td><td class="num">$${x.amt.toFixed(2)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><b>Nothing yet</b>Your trades and claims will appear here.</div>';
    } else {
      $('#tp').innerHTML = `<div class="empty"><b>No markets yet</b>${Catalyst.done() ? 'You hold the Catalyst badge. Launch your first market.' : 'Earn the Catalyst badge to launch your own markets and take a fee on every trade.'}<p style="margin-top:20px">${UI.btn('Create a market', 'create.html', 'btn--sm')}</p></div>`;
    }
  }
  draw(); Shell.on(draw);
})();
