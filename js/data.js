/* Midas: shared data. Markets, odds and odds history come from midashand.xyz's public API (js/markets.js, captured
   28 Dec 2026). Leaderboard figures were captured on 19 Dec 2026. Holders and trade activity are illustrative. */
window.MIDAS = (() => {

  const markets = window.MIDAS_MARKETS;

  /* quick markets: rolling up-or-down rounds */
  /* prices as of 28 Dec 2026 (T0); vol is a typical day's move, used for the simulated tick and the round odds */
  const T0 = Date.UTC(2026, 11, 28, 10) / 1000;
  const assets = [
    { id: 'btc', name: 'Bitcoin', sym: 'BTC', icon: 'btc', price: 48265, vol: .022, dp: 2 },
    { id: 'ltc', name: 'Litecoin', sym: 'LTC', icon: 'ltc', price: 40.73, vol: .03, dp: 2 },
    { id: 'gold', name: 'Gold', sym: 'XAU', icon: 'ingot', price: 3616, vol: .009, dp: 2 },
    { id: 'silver', name: 'Silver', sym: 'XAG', icon: 'ingot', price: 41.94, vol: .017, dp: 2 },
    { id: 'oil', name: 'Crude oil', sym: 'WTI', icon: 'drop', price: 81.24, vol: .02, dp: 2 },
  ];
  const frames = [['5m', '5 min', 300], ['15m', '15 min', 900], ['1h', '1 hour', 3600], ['4h', '4 hours', 14400], ['1d', 'Daily', 86400]];
  const quick = [];
  const qv = { btc: [500, 1800, 4200, 9600, 18680], ltc: [500, 900, 1400, 2600, 4230], gold: [500, 700, 1200, 2100, 4410], silver: [500, 600, 900, 1500, 2970], oil: [500, 650, 1100, 2400, 5170] };
  assets.forEach(a => frames.forEach((f, k) => quick.push({ id: 'q-' + a.id + '-' + f[0], asset: a.id, frame: f[0], frameName: f[1], secs: f[2], off: 0, vol: qv[a.id][k]})));

  const leaderboard = [
    ['Art008', 'Expert Predictor', 8.24e6, 11.19e6, 5, 0, 11185389.55],
    ['Didzan', 'Master Predictor', 2.16e6, 13.5e6, 28, 0, 24353643.94],
    ['Tyron', 'Advance Predictor', 1.37e6, 0, 0, 0, 43],
    ['VICO', 'Expert Predictor', 985.74e3, 12.53e6, 12, 0, 12525452.58],
    ['Njada', 'Advance Predictor', 982.58e3, 0, 0, 0, 43],
    ['Mark Rubium', 'Expert Predictor', 931.96e3, 1.96e6, 13, 0, 2610691.73],
    ['Rickie', 'Advance Predictor', 905.12e3, 0, 0, 0, 43],
    ['Zouzou', 'Advance Predictor', 770.94e3, 0, 0, 0, 43],
    ['Cryptojeff', 'Expert Predictor', 745.27e3, 4.0e6, 22, 0, 4210373.36],
    ['Soule', 'Advance Predictor', 660.61e3, 0, 0, 0, 94],
    ['ekko', 'Skilled Predictor', 562.67e3, 745.46e3, 12, 0, 1153894],
    ['Zilia', 'Advance Predictor', 492.43e3, 0, 0, 0, 43],
    ['Boni', 'Advance Predictor', 411.72e3, 0, 0, 0, 94],
    ['Sidney', 'Advance Predictor', 329.22e3, 0, 0, 0, 53],
    ['Cypher', 'Advance Predictor', 322.86e3, 0, 0, 0, 43],
    ['MelurJW', 'Skilled Predictor', 313.93e3, 190.24e3, 24, 0, 308154.05],
    ['Pulmas', 'Advance Predictor', 307.25e3, 0, 0, 0, 1],
    ['vitos104', 'Skilled Predictor', 298.66e3, 671e3, 44, 0, 926988.09],
    ['alex2310', 'Skilled Predictor', 254.74e3, 189.51e3, 18, 0, 269316.18],
    ['nova02', 'Skilled Predictor', 247.18e3, 536.82e3, 37, 0, 620396.42],
  ].map((r, i) => ({ rank: i + 1, name: r[0], title: r[1], pnl: r[2], volume: r[3], preds: r[4], refs: r[5], points: r[6] }));

  const faq = [
    ['What is Midas Prediction Market?', 'Midas is a prediction market built natively on LitVM, the trustless, EVM-compatible Layer-2 for Litecoin. You buy shares in what you believe will happen. If you are right, each share pays $1. If you are wrong, you lose your stake.'],
    ['How do I start trading on Midas?', 'Connect a wallet, add USDC or zkLTC on LitVM, open a market and buy Yes or No. The minimum trade is $1, and you can sell at the live price any time before the market resolves.'],
    ['What is the Midas Catalyst program?', 'Catalyst is the badge that unlocks market creation. Complete four one-time tasks: a 7-day peck-in streak, joining the community, verifying your X account and a trade challenge. Earn it once and create markets forever.'],
    ['How are markets resolved?', 'Most markets resolve automatically from aggregated oracle feeds, with AI assistance. A 24 to 48 hour dispute window follows, with decentralized arbitration as the final word. Once a market is closed, the outcome is permanent.'],
    ['Can I create my own prediction market?', 'Yes. With the Catalyst badge you write the question, define outcomes and rules, seed at least $500 of liquidity and set a creator fee from 0 to 2%. You earn a cut of every trade in your market.'],
  ];

  const docs = 'https://midashand-1.gitbook.io/midaspredict/';
  const links = { docs, wiki: 'https://iq.wiki/wiki/midaspredict', x: 'https://x.com/MidasHandxyz', tg: 'https://t.me/midashandxyz' };

  /* helpers */
  const money = (n, dp) => { const a = Math.abs(n), s = n < 0 ? '-' : '';
    if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B'; if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + 'M'; if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(dp ?? (a >= 1e5 ? 0 : 1)) + 'K';
    return s + '$' + a.toFixed(dp ?? 2); };
  const num = (n, dp = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const left = (end, now = Date.now()) => { let s = Math.max(0, Math.floor((new Date(end) - now) / 1000)); const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60; return { d, h, m, s, done: d + h + m + s === 0 }; };
  const leftTxt = end => { const t = left(end); if (t.done) return 'Closed'; return t.d ? `${t.d}d ${String(t.h).padStart(2, '0')}h ${String(t.m).padStart(2, '0')}m` : `${t.h}h ${String(t.m).padStart(2, '0')}m ${String(t.s).padStart(2, '0')}s`; };
  const yesPct = m => m.type === 'multi' ? m.outcomes[0][1] : m.pct;
  const byId = id => markets.find(m => m.id === id);
  const asset = id => assets.find(a => a.id === id);
  const fmtDate = iso => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

  /* simulated live prices. Layers of smooth noise, each slower layer moving further, which is how a real price wanders.
     Deterministic, so every page shows the same tick for the same second, and equal to the real price at T0. */
  const hash = n => { let h = n | 0; h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; };
  const LAYERS = Array.from({ length: 13 }, (_, i) => { const p = 4 * Math.pow(2.31, i); return [p, Math.sqrt(p / 86400) * .62]; });
  const drift = (seed, t) => LAYERS.reduce((sum, [p, a], k) => { const x = t / p, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f), q = seed * 7919 + k * 104729; return sum + a * (hash(i + q) * (1 - s) + hash(i + 1 + q) * s); }, 0);
  const SEED = { btc: 11, ltc: 23, gold: 37, silver: 41, oil: 59 }, base = {};
  const priceAt = (id, t) => { const a = asset(id), k = SEED[id]; if (!(id in base)) base[id] = drift(k, T0); return a.price * Math.exp(a.vol * (drift(k, t) - base[id])); };
  const round = (secs, now = Date.now() / 1000) => { const s = Math.floor(now / secs) * secs; return { start: s, end: s + secs }; };
  /* fair odds that a round closes Up: how far the price has moved, against how far it can still move before the close */
  const cdf = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const lean = (q, cur, beat, now = Date.now() / 1000) => { const a = asset(q.asset), left = Math.max(2, round(q.secs, now).end - now); return Math.round(Math.max(3, Math.min(97, 100 * cdf(Math.log(cur / beat) / (a.vol * Math.sqrt(left / 86400)))))); };

  /* one odds history per market; every chart, sparkline and change figure reads from here */
  const histOf = (m, range = '1W', i = 0) => m.type === 'multi' ? m.hist[range][i] : m.hist[range];
  const change = (m, range = '1D', i = 0) => { const h = histOf(m, range, i); return Math.round((h[h.length - 1] - h[0]) * 10) / 10; };
  const isLive = m => new Date(m.end) > Date.now();
  const open = () => markets.filter(isLive);
  const days = end => { const t = left(end); return t.done ? 'Closed' : t.d >= 60 ? 'Ends ' + new Date(end).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : t.d > 1 ? t.d + ' days left' : t.d === 1 ? '1 day left' : t.h ? t.h + 'h ' + t.m + 'm left' : t.m + 'm left'; };

  return { priceAt, round, lean, histOf, change, isLive, open, days, markets, assets, frames, quick, leaderboard, faq, links, money, num, left, leftTxt, yesPct, byId, asset, fmtDate };
})();
