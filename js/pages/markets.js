(() => {
  const { $, $$, S } = Shell; const M = MIDAS;
  const all = M.markets;
  $('#feat').innerHTML = all.filter(m => m.boosted).map(m => UI.card(m, { feat: true })).join('');

  const cats = ['All', ...new Set(all.map(m => m.cat))];
  const st = { cat: 'All', sort: 'trending', status: 'active', tok: 'all', marks: false, q: '' };
  $('#cats').innerHTML = cats.map(c => `<button class="chip ${c === 'All' ? 'is-on' : ''}" data-c="${c}">${c}<small>${c === 'All' ? all.length : all.filter(m => m.cat === c).length}</small></button>`).join('');
  $$('#cats .chip').forEach(b => b.addEventListener('click', () => { st.cat = b.dataset.c; $$('#cats .chip').forEach(x => x.classList.toggle('is-on', x === b)); draw(); }));

  const SORTL = { trending: 'Trending', new: 'New', closing: 'Closing soon', d24: 'Biggest movers', vol: 'Total volume' };
  UI.sel($('#sort'), v => { st.sort = v; $('#sortL').textContent = SORTL[v]; draw(); });
  UI.sel($('#filt'), (v, x, g) => { if (g === 'st') st.status = v; if (g === 'tok') st.tok = v; $('#filtL').textContent = (st.status === 'active' ? 'Active' : 'All') + (st.tok !== 'all' ? ' \u00b7 ' + st.tok : ''); draw(); });
  $('#onlyMk').addEventListener('click', e => { e.preventDefault(); st.marks = !st.marks; e.currentTarget.classList.toggle('is-on', st.marks); e.currentTarget.setAttribute('aria-checked', st.marks); draw(); });
  $('#q').addEventListener('input', e => { st.q = e.target.value.trim().toLowerCase(); draw(); });
  document.addEventListener('marks', () => st.marks && draw());
  Shell.on(draw);

  const trend = m => m.vol * (1 + Math.abs(m.d24 || 2) / 4) * (m.boosted ? 1.6 : 1);
  function draw() {
    let L = all.filter(m => (st.cat === 'All' || m.cat === st.cat) && (st.status === 'all' || new Date(m.end) > Date.now()) && (st.tok === 'all' || m.token === st.tok)
      && (!st.marks || S.marks.includes(m.id)) && (!st.q || (m.q + ' ' + m.cat).toLowerCase().includes(st.q)));
    const by = { trending: (a, b) => trend(b) - trend(a), new: (a, b) => new Date(b.start) - new Date(a.start), closing: (a, b) => new Date(a.end) - new Date(b.end), d24: (a, b) => Math.abs(b.d24 || 0) - Math.abs(a.d24 || 0), vol: (a, b) => b.vol - a.vol }[st.sort];
    L = L.sort(by);
    $('#grid').innerHTML = L.length ? L.map(m => UI.card(m)).join('') : `<div class="empty"><b>Nothing here yet</b>${st.marks ? 'Bookmark a market and it will show up here.' : 'Try a different search or category.'}</div>`;
    $('#shown').textContent = L.length + ' shown';
    $('#more').textContent = L.length ? `Showing ${L.length} of ${M.stats.markets} markets` : '';
  }
  draw();
})();
