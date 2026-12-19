/* Midas: shared data. Markets, leaderboard and figures follow midashand.xyz as captured on 19 Dec 2026.
   Multi-outcome splits beyond the leading outcome, holders, comments and activity are illustrative. */
window.MIDAS = (() => {
  const Y = 2026;
  const stats = { tvl: '$4.58B', volume: '$9.14B', markets: 960, users: '262,731' };

  const markets = window.MIDAS_MARKETS || [
    { id: 'crypto-cap-2-5t', cat: 'Crypto', q: 'Will total crypto market cap hit $2.5 trillion in December 2026?', img: 'img/d-a.webp', pos: '50% 60%',
      vol: 12.73e6, token: 'USDC', pct: 74, d24: 3.1, boosted: true, created: '18 days ago', start: '2026-12-01T15:37:00Z', end: '2026-12-31T23:59:00Z', creator: 'alex24b34', fee: 1,
      rule: 'Total crypto market cap reaches or exceeds $2.5 trillion at any point on or before 2026-12-31 23:59 UTC.',
      source: 'CoinGecko global market cap, cross-checked with CoinMarketCap',
      notes: 'Total crypto market cap sits near $2.1T on Dec 1 after a rough autumn. Can the bulls push it back to $2.5T before year-end? Stake your belief and trade the December rebound.' },
    { id: 'defi-tvl-100b', cat: 'Crypto', q: 'Will total DeFi TVL hit $100B by the end of 2026?', img: 'img/t-vault.webp', pos: '50% 50%',
      vol: 1.72e6, token: 'USDC', pct: 67, d24: 1.4, boosted: true, created: 'about 2 months ago', start: '2026-10-15T12:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'gfworld', fee: 1,
      rule: 'Total value locked across DeFi, as reported by DefiLlama, is at or above $100B at any point between market creation and 2026-12-31 23:59 UTC.',
      source: 'DefiLlama total TVL (excluding liquid staking double counts)',
      notes: 'TVL has climbed back with the majors. This market asks whether DeFi clears the $100B line again before the year closes.' },
    { id: 'ltc-80-dec', cat: 'Crypto', q: 'Will Litecoin (LTC) close above $80 on any UTC day by Dec 31, 2026?', img: 'img/t-ltc.webp', pos: '50% 45%',
      vol: 37.88e3, token: 'zkLTC', pct: 82, d24: -0.8, created: '7 months ago', start: '2026-05-20T00:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'silverstack', fee: 0.5,
      rule: 'Yes if any LTC/USD daily candle closes above $80.00 (UTC close) between market creation and 2026-12-31 23:59 UTC.',
      source: 'Binance LTC/USDT daily close, with Coinbase LTC/USD as backup',
      notes: 'A clean daily-close market: wicks do not count, only the UTC close.' },
    { id: 'haaland-ballon-dor', cat: 'Sports', q: "Will Erling Haaland win the 2026 Ballon d'Or?", img: 'img/t-stadium.webp', pos: '50% 50%',
      vol: 6.61e6, token: 'USDC', pct: 65, d24: 2.2, created: '8 months ago', start: '2026-04-10T09:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'pitchside', fee: 1,
      rule: "Yes if Erling Haaland is officially announced as the winner of the 2026 men's Ballon d'Or by France Football.",
      source: "France Football official announcement",
      notes: 'Goals, trophies and a summer tournament. Is this finally his year?' },
    { id: 'us-nato-withdrawal', cat: 'Political', q: 'Will the US formally initiate withdrawal from NATO in 2026?', img: 'img/t-columns.webp', pos: '50% 40%',
      vol: 303.15e6, token: 'USDC', pct: 69, d24: -1.6, created: '8 months ago', start: '2026-04-02T14:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'statecraft', fee: 1,
      rule: 'Yes if the United States delivers formal notice of denunciation under Article 13 of the North Atlantic Treaty before 2026-12-31 23:59 UTC.',
      source: 'US Department of State and NATO official statements',
      notes: 'Formal notice only. Speeches, threats and votes do not count on their own.' },
    { id: 'ltc-100-2026', cat: 'Crypto', q: 'Will Litecoin hit $100 before the end of 2026?', img: 'img/t-ltc.webp', pos: '50% 70%',
      vol: 64.01e6, token: 'USDC', pct: 92, d24: 3.2, created: '2 months ago', start: '2026-10-12T10:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'lester', fee: 1,
      rule: 'Yes if LTC trades at or above $100.00 on Binance LTC/USDT at any time between market creation and 2026-12-31 23:59 UTC.',
      source: 'Binance LTC/USDT, Coinbase LTC/USD as backup',
      notes: 'The silver to Bitcoin\u2019s gold. Triple digits before the year is out?' },
    { id: 'btc-below-60k', cat: 'Crypto', q: 'Is the BTC low in? Will Bitcoin dip below $60,000 before 2027?', img: 'img/c-a.webp', pos: '50% 50%',
      vol: 4.31e6, token: 'USDC', pct: 58, d24: -2.4, created: '4 months ago', start: '2026-08-18T08:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'cryptojeff', fee: 1,
      rule: 'Yes if BTC trades below $60,000 on Coinbase BTC/USD at any time between market creation and 2026-12-31 23:59 UTC.',
      source: 'Coinbase BTC/USD, Binance BTC/USDT as backup',
      notes: 'One more flush, or was that the bottom?' },
    { id: 'lmarena-top-ai', cat: 'Technology', q: 'Which company will have the #1 AI model on LMArena at end of 2026?', img: 'img/t-chip.webp', pos: '50% 50%',
      vol: 1.84e6, token: 'USDC', type: 'multi', created: '6 months ago', start: '2026-06-20T12:00:00Z', end: '2027-01-05T23:59:00Z', creator: 'vitos104', fee: 1,
      outcomes: [['Anthropic (Claude)', 48], ['Google (Gemini)', 31], ['OpenAI', 15], ['xAI', 4], ['Other', 2]],
      rule: 'Resolves to the organisation whose model holds the #1 overall rank on the LMArena text leaderboard at 2026-12-31 23:59 UTC. Ties resolve to the model released first.',
      source: 'lmarena.ai text leaderboard, archived snapshot',
      notes: 'The leaderboard has changed hands all year. Who holds the crown on New Year\u2019s Eve?' },
    { id: 'altcoin-season', cat: 'Crypto', q: 'Will altcoin season begin in late 2026, Q1 2027, or neither?', img: 'img/b-a.webp', pos: '50% 50%',
      vol: 95.42e3, token: 'USDC', type: 'multi', created: '5 months ago', start: '2026-07-14T12:00:00Z', end: '2027-03-31T23:59:00Z', creator: 'ekko', fee: 1,
      outcomes: [['Q1 2027', 65], ['Neither', 26], ['Late 2026', 9]],
      rule: 'Altcoin season begins when the Blockchain Center Altcoin Season Index reads 75 or higher on any day. Resolves to the period in which that first happens.',
      source: 'Blockchain Center Altcoin Season Index',
      notes: 'The rotation everyone is waiting for. When does it actually start?' },
    { id: 'crude-120-or-55', cat: 'Economy', q: "Crude oil's next move: pumps to $120 or dumps to $55 first by year-end 2026?", img: 'img/t-oil.webp', pos: '50% 50%',
      vol: 503.4e3, token: 'USDC', type: 'multi', created: '6 months ago', start: '2026-06-28T12:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'barrelboy', fee: 1,
      outcomes: [['Pump to $120 first', 44], ['Dump to $55 first', 41], ['Neither by year-end', 15]],
      rule: 'Resolves to whichever level WTI front-month futures touch first between market creation and 2026-12-31 23:59 UTC. If neither, resolves Neither.',
      source: 'NYMEX WTI front-month settlement and intraday high/low',
      notes: 'Supply shock or demand slump. Pick the first door oil walks through.' },
    { id: 'btc-132k-apr', cat: 'Crypto', q: 'Will Bitcoin (BTC) trade \u2265 $132,000 USD at any time before 2027-04-17?', img: 'img/touch-full.webp', pos: '38% 70%',
      vol: 204.77e3, token: 'USDC', pct: 82, d24: 0.9, created: '8 months ago', start: '2026-04-17T12:00:00Z', end: '2027-04-17T12:00:00Z', creator: 'draw', fee: 1,
      rule: 'Yes if BTC trades at or above $132,000 on Coinbase BTC/USD at any time between market creation and 2027-04-17 12:00 UTC.',
      source: 'Coinbase BTC/USD, Binance BTC/USDT as backup',
      notes: 'A one-year window for a new high.' },
    { id: 'gpt-6-2026', cat: 'Technology', q: 'Will OpenAI release GPT-6 before January 1, 2027?', img: 'img/t-chip.webp', pos: '30% 30%',
      vol: 2.53e6, token: 'USDC', pct: 58, d24: -3.5, created: '6 months ago', start: '2026-06-22T12:00:00Z', end: '2026-12-31T23:59:00Z', creator: 'nova02', fee: 1,
      rule: 'Yes if OpenAI makes a model publicly available under the name GPT-6 (API or ChatGPT) before 2027-01-01 00:00 UTC. Announcements without access do not count.',
      source: 'OpenAI official blog and release notes',
      notes: 'Named releases only. A preview behind a waitlist does not count.' },
  ];

  /* quick markets: rolling up-or-down rounds */
  const assets = [
    { id: 'btc', name: 'Bitcoin', sym: 'BTC', price: 94218.4, vol: 0.0009, dp: 2 },
    { id: 'ltc', name: 'Litecoin', sym: 'LTC', price: 96.42, vol: 0.0016, dp: 2 },
    { id: 'gold', name: 'Gold', sym: 'XAU', price: 4381.6, vol: 0.0004, dp: 2 },
    { id: 'silver', name: 'Silver', sym: 'XAG', price: 58.24, vol: 0.0009, dp: 3 },
    { id: 'oil', name: 'Crude oil', sym: 'WTI', price: 71.38, vol: 0.0008, dp: 2 },
  ];
  const frames = [['5m', '5 min', 300], ['15m', '15 min', 900], ['1h', '1 hour', 3600], ['4h', '4 hours', 14400], ['1d', 'Daily', 86400]];
  const quick = [];
  const qv = { btc: [500, 1800, 4200, 9600, 18680], ltc: [500, 900, 1400, 2600, 4230], gold: [500, 700, 1200, 2100, 4410], silver: [500, 600, 900, 1500, 2970], oil: [500, 650, 1100, 2400, 5170] };
  const qup = { btc: [50, 52, 55, 58, 64], ltc: [50, 47, 53, 61, 99], gold: [50, 54, 57, 63, 76], silver: [50, 49, 51, 50, 52], oil: [50, 46, 58, 71, 88] };
  assets.forEach((a, ai) => frames.forEach((f, k) => quick.push({ id: 'q-' + a.id + '-' + f[0], asset: a.id, frame: f[0], frameName: f[1], secs: f[2], off: (ai * 97 + k * 211 + ai * k * 61) % f[2], vol: qv[a.id][k], up: qup[a.id][k] })));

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
    if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B'; if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(2) + 'M'; if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(dp ?? 2) + 'k';
    return s + '$' + a.toFixed(dp ?? 2); };
  const num = (n, dp = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const left = (end, now = Date.now()) => { let s = Math.max(0, Math.floor((new Date(end) - now) / 1000)); const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60; return { d, h, m, s, done: d + h + m + s === 0 }; };
  const leftTxt = end => { const t = left(end); if (t.done) return 'Closed'; return t.d ? `${t.d}d ${String(t.h).padStart(2, '0')}h ${String(t.m).padStart(2, '0')}m` : `${t.h}h ${String(t.m).padStart(2, '0')}m ${String(t.s).padStart(2, '0')}s`; };
  const yesPct = m => m.type === 'multi' ? m.outcomes[0][1] : m.pct;
  const byId = id => markets.find(m => m.id === id);
  const asset = id => assets.find(a => a.id === id);
  const fmtDate = iso => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

  /* deterministic live prices: every page shows the same tick for the same second */
  const priceAt = (id, t) => { const a = asset(id), k = { btc: 1.3, ltc: 2.1, gold: .7, silver: 1.7, oil: 2.9 }[id] || 1, v = a.vol;
    const w = Math.sin(t / 3600 * k + k) * 6 + Math.sin(t / 911 + k * 2) * 3 + Math.sin(t / 233 + k * 3) * 1.6 + Math.sin(t / 61 + k) * .8 + Math.sin(t / 13.7 + k * 5) * .35 + Math.sin(t / 3.1 + k) * .12;
    return a.price * (1 + w * v); };
  const round = (secs, now = Date.now() / 1000, off = 0) => { const s = Math.floor((now - off) / secs) * secs + off; return { start: s, end: s + secs }; };
  /* how the crowd leans in a quick round: follows the move since the open, within reason */
  const lean = (q, cur, beat) => { const a = asset(q.asset), z = ((cur - beat) / beat) / (a.vol * 5); return Math.round(Math.max(6, Math.min(94, q.up + 34 * Math.tanh(z)))); };

  return { priceAt, round, lean, Y, stats, markets, assets, frames, quick, leaderboard, faq, links, money, num, left, leftTxt, yesPct, byId, asset, fmtDate };
})();
