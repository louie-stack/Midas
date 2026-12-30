(() => {
  const { $, $$, S, toast } = Shell; const M = MIDAS;
  const st = { type: 'bin', outs: ['Option A', 'Option B', 'Option C'], fee: 1, seed: 500 };
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const now = new Date(); now.setMinutes(0, 0, 0); $('#fs').value = iso(new Date(now.getTime() + 36e5)); $('#fe').value = iso(new Date(now.getTime() + 30 * 864e5));
  $$('#ftype button').forEach(b => b.addEventListener('click', () => { st.type = b.dataset.v; $$('#ftype button').forEach(x => x.classList.toggle('is-on', x === b)); outs(); upd(); }));
  function outs() { const on = st.type === 'multi'; $('#ocl').hidden = !on; $('#addo').hidden = !on || st.outs.length >= 8;
    $('#ocl').innerHTML = st.outs.map((o, i) => `<div class="ocl__r"><input class="inp" data-o="${i}" value="${UI.esc(o)}" placeholder="Outcome ${i + 1}">${st.outs.length > 2 ? `<button type="button" class="ocl__x" data-x="${i}" aria-label="Remove">\u00d7</button>` : ''}</div>`).join('');
    $$('[data-o]').forEach(i => i.addEventListener('input', () => { st.outs[i.dataset.o] = i.value; upd(); }));
    $$('[data-x]').forEach(b => b.addEventListener('click', () => { st.outs.splice(b.dataset.x, 1); outs(); upd(); })); }
  $('#addo').addEventListener('click', () => { st.outs.push(''); outs(); upd(); $$('[data-o]').pop().focus(); });
  const FEEH = { 0: 'Maximum volume. Good for building a reputation.', 0.5: 'Light touch. Traders barely notice it.', 1: 'Balanced. A good place to start.', 1.5: 'More per trade, for markets with a following.', 2: 'Highest per trade. Best with a captive audience.' };
  $$('#ffee button').forEach(b => b.addEventListener('click', () => { st.fee = +b.dataset.v; $$('#ffee button').forEach(x => x.classList.toggle('is-on', x === b)); $('#ffH').textContent = FEEH[st.fee]; upd(); }));
  const setSeed = v => { st.seed = v; const r = $('#flr'); r.value = Math.min(10000, Math.max(500, v)); r.style.setProperty('--v', ((r.value - 500) / 9500 * 100) + '%'); };
  $('#fl').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^0-9.]/g, ''); setSeed(parseFloat(e.target.value) || 0); upd(); });
  $('#flr').addEventListener('input', e => { $('#fl').value = e.target.value; setSeed(+e.target.value); upd(); });
  ['#fq', '#fc', '#fimg', '#fs', '#fe', '#fsrc', '#fr', '#fn'].forEach(s => $(s).addEventListener('input', upd));
  $$('#chk input').forEach(c => c.addEventListener('change', upd));
  setSeed(500);

  const AUTO = [[/litvm/i, 'litvm'], [/litecoin|\bltc\b/i, 'litecoin'], [/bitcoin|\bbtc\b/i, 'bitcoin'], [/ether|\beth\b/i, 'ethereum'], [/trump/i, 'trump'], [/musk/i, 'musk'], [/spacex|mars|rocket/i, 'starship'], [/openai|gpt|\bai\b/i, 'server'],
    [/\bgold\b/i, 'gold'], [/\boil\b|crude/i, 'oil'], [/s&p|stock|nasdaq/i, 'nyse'], [/nato/i, 'nato'], [/ronaldo/i, 'ronaldo'], [/manchester city|man city/i, 'haaland'], [/manchester united|man united/i, 'manutd'], [/barcelona/i, 'barcelona']];
  const autoPic = q => (AUTO.find(([re]) => re.test(q)) || [])[1];

  function upd() {
    const q = $('#fq').value.trim(), s = new Date($('#fs').value), e = new Date($('#fe').value);
    $('#fqH').textContent = q.length + ' / 120'; $('#fqH').className = 'hint' + (q.length > 12 && /\?$/.test(q) ? ' ok' : '');
    const winOk = e > s && e > Date.now(); $('#feH').textContent = winOk ? `Open for ${Math.round((e - s) / 864e5)} days` : 'The window must end after it starts, and in the future'; $('#feH').className = 'hint ' + (winOk ? 'ok' : 'bad');
    const seedOk = st.seed >= 500; $('#flH').textContent = seedOk ? `Earns ${M.num(Math.floor(st.seed))} MP when it goes live${st.seed >= 1e5 ? ', auto-boosted' : ''}` : 'Minimum seed is $500'; $('#flH').className = 'hint ' + (seedOk ? 'ok' : 'bad');
    const m = { id: 'preview', cat: $('#fc').value, q: q || 'Your question appears here', img: $('#fimg').value || autoPic(q), vol: 0, hist: null, token: 'USDC', end: e.toISOString(), boosted: st.seed >= 1e5,
      ...(st.type === 'multi' ? { type: 'multi', outcomes: st.outs.map((o, i, a) => [o || 'Outcome ' + (i + 1), Math.round(100 / a.length)]) } : { pct: 50 }) };
    $('#pv').innerHTML = UI.card(m).replace(/<a ([^>]*?)href="[^"]*"/g, '<span $1').replace(/<\/a>/g, '</span>').replace(/ data-href="[^"]*"/g, '');
    const rulesN = $$('#chk input:checked').length;
    const checks = [[q.length > 12, 'Write a question'], [st.type === 'bin' || st.outs.filter(o => o.trim()).length >= 2, 'Name at least two outcomes'], [winOk, 'Fix the observation window'], [$('#fsrc').value.trim().length > 4, 'Add a resolution source'], [$('#fr').value.trim().length > 30, 'Write the rules'], [rulesN === 6, 'Tick every rules check'], [seedOk, 'Seed at least $500']];
    const miss = checks.find(c => !c[0]);
    $('#sum').innerHTML = [['Seed liquidity', '$' + M.num(st.seed || 0, 2)], ['Creator fee', st.fee + '% of volume'], ['Points on launch', M.num(Math.floor(st.seed || 0) * (st.seed >= 1e5 ? 2 : 1)) + ' MP'], ['Review', 'Pending, then live']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const w = S.wallet, cat = Catalyst.done(), wk = [0, 6].includes(new Date().getUTCDay());
    let why = '';
    if (!w) $('#launch').innerHTML = UI.btn('Connect wallet', '', '', 'data-connect');
    else { why = !cat ? 'Earn the Catalyst badge to launch' : miss ? miss[1] : wk ? 'Creation reopens Monday 00:00 UTC' : '';
      $('#launch').innerHTML = UI.btn(why ? 'Launch market' : 'Submit for review', '', '', `id="go" ${why ? 'disabled' : ''}`); }
    $('#why').textContent = !w ? 'Market creation needs a wallet and the Catalyst badge.' : why || 'Your market goes to review, then opens to traders within minutes.';
    $('#go') && $('#go').addEventListener('click', () => toast('Market submitted', 'Pending review. You will be notified when it goes live.'));
  }
  const drawCat = () => { Catalyst.render($('#cat')); upd(); };
  drawCat(); Shell.on(drawCat); outs();
})();
