"""Turn a capture of midashand.xyz's public API into js/markets.js.

    python tools/import_markets.py <branding folder>/data/midashand_2026-12-28.json 2026-12-28T10:00:00Z

Everything is theirs: titles, rules, sources, descriptions, creators, dates, volumes, trader counts, odds and the
odds history behind every chart. Nothing is made up here. LIST below picks the markets the site shows and gives
each a fixed id; a market that is not in LIST is left out. Order matters: it is the order used for featured rows.
"""
import json, re, sys, pathlib
from bisect import bisect_right
from urllib.parse import urlparse
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
src, cap = sys.argv[1], datetime.fromisoformat(sys.argv[2].replace('Z', '+00:00'))
DATA = json.load(open(src, encoding='utf-8'))

# title starts with : id, category, icon (see UI.G), short name for charts and tickers
LIST = [
    ('Will Litecoin (LTC) trade above $100 by October', 'ltc-100-2027', 'Crypto', 'ltc', 'Litecoin above $100 by October 2027'),
    ('Will LitVM mainnet launch before', 'litvm-mainnet', 'Crypto', 'litvm', 'LitVM mainnet before 14 February'),
    ('Will LTC be worth more than SOL', 'ltc-over-sol', 'Crypto', 'ltc', 'LTC worth more than SOL by end of 2027'),
    ('Will the British Museum return', 'parthenon-marbles', 'Culture', 'column', 'Parthenon Marbles return to Greece'),
    ('Will Manchester City finish top', 'man-city-title', 'Sports', 'trophy', 'Man City win the 2026-27 league'),
    ('Will SpaceX land humans on Mars', 'mars-2030', 'Science', 'rocket', 'SpaceX puts humans on Mars by 2030'),
    ('How far will Barcelona go', 'barcelona-ucl', 'Sports', 'trophy', 'Barcelona in the Champions League'),
    ('Will Bitcoin reach $250,000 before the end of 2027', 'btc-250k-2027', 'Crypto', 'btc', 'Bitcoin hits $250,000 by end of 2027'),
    ('Will Litecoin outperform Bitcoin in Q1', 'ltc-vs-btc-q1', 'Crypto', 'ltc', 'Litecoin beats Bitcoin in Q1'),
    ('Will altcoin season begin', 'altcoin-season', 'Crypto', 'coins', 'When altcoin season begins'),
    ('Will the Democratic-led Congress enact', 'ukraine-aid', 'Politics', 'column', 'New US military aid to Ukraine by 2028'),
    ('Will Trump be impeached', 'trump-impeached', 'Politics', 'gavel', 'Trump impeached a third time by 2028'),
    ('Will Democrats launch a congressional investigation', 'musk-investigation', 'Politics', 'gavel', 'Congress investigates Musk by 2028'),
    ('Will Manchester United reach', 'man-utd-ucl', 'Sports', 'ball', 'Man United reach the UCL knockouts'),
    ('Will 2026 be the hottest year', 'hottest-year-2026', 'Science', 'sun', '2026 is the hottest year on record'),
    ('Will Ether (ETH) reach or exceed', 'eth-3112-may', 'Crypto', 'eth', 'Ether reaches $3,112 by May'),
    ('Will Bitcoin (BTC) trade \u2265 $132,000', 'btc-132k-apr', 'Crypto', 'btc', 'Bitcoin hits $132,000 by April'),
    ("Will Bitcoin's 21M supply cap", 'btc-21m-cap', 'Crypto', 'btc', 'Bitcoin keeps its 21M cap'),
    ('Will OpenAI release an LLM described', 'openai-vs-opus', 'Technology', 'robot', 'OpenAI model rivals Claude Opus 4.7'),
    ("Will a living artist's work", 'living-artist-100m', 'Culture', 'palette', 'Living artist sells above $100M'),
    ('Will the S&P 500 close at or above 10,000', 'sp500-10k', 'Economy', 'chart', 'S&P 500 above 10,000 by April 2029'),
    ("Will the Trump administration actually pay", 'us-dividend', 'Economy', 'cash', 'US pays a cash dividend by mid 2027'),
    ('Will Cristiano Ronaldo be Real', 'ronaldo-madrid', 'Sports', 'ball', 'Ronaldo still top scorer in 2029'),
    ('Will any YC-backed company', 'yc-unicorn', 'Technology', 'rocket', 'YC 2026 company hits $1B by 2029'),
    ("Will Vietnam's GDP growth", 'vietnam-gdp', 'Economy', 'globe', 'Vietnam GDP grows above 7%'),
    ('Real Madrid vs Manchester City - Winner', 'madrid-city', 'Sports', 'ball', 'Real Madrid v Manchester City'),
    ('Which company will have the #1 AI model', 'lmarena-top-ai', 'Technology', 'robot', 'Top AI model at the end of 2026'),
    ('Will SpaceX (SPCX) close', 'spcx-500', 'Economy', 'chart', 'SpaceX closes above $500 in 2026'),
    ('Will Bitcoin hit $55,000 by', 'btc-55k-dec', 'Crypto', 'btc', 'Bitcoin hits $55,000 this year'),
    ("What will Bitcoin's low be", 'btc-low-2026', 'Crypto', 'btc', "Bitcoin's low for the rest of 2026"),
    ('Will total crypto market cap hit $2.5', 'crypto-cap-2-5t', 'Crypto', 'coins', 'Crypto market cap hits $2.5T'),
    ('Will Litecoin hit $100 before', 'ltc-100-2026', 'Crypto', 'ltc', 'Litecoin hits $100 in 2026'),
    ('Will the US formally initiate', 'us-nato-withdrawal', 'Politics', 'column', 'US starts leaving NATO in 2026'),
    ('Will OpenAI release GPT-6', 'gpt-6-2026', 'Technology', 'robot', 'GPT-6 before 2027'),
    ("Will Apple's foldable iPhone", 'foldable-iphone', 'Technology', 'phone', 'Foldable iPhone ships in 2026'),
]
SPANS = {'1D': (86400, 49), '1W': (7 * 86400, 57), '1M': (30 * 86400, 61), 'All': (None, 81)}

def fix(s):  # undo double-encoded utf-8; house style has no long dashes
    if not s: return s
    try: s = s.encode('cp1252').decode('utf-8')
    except Exception: pass
    return re.sub(r'\s*\u2014\s*', ', ', s).replace(' \u2013 ', ' to ').strip()

ts = lambda iso: datetime.fromisoformat(iso.replace('Z', '+00:00')).timestamp()
def ago(iso):
    d = (cap - datetime.fromisoformat(iso.replace('Z', '+00:00'))).days
    return f'{d} days ago' if d < 30 else 'about 1 month ago' if d < 45 else f'about {round(d / 30.4)} months ago' if d < 345 else 'about 1 year ago'

def share(prices):  # their raw prices carry the spread; the odds are each price's share of the total, in percent
    v = [float(p) for p in prices]; s = sum(v) or 1
    return [100 * x / s for x in v]

def history(d, n):
    """One merged odds history per outcome, then read off at even steps for each range, holding the last trade."""
    pts = {}
    for r in ('1Y', '1M', '1W', '1D'):
        for at, p in d[r]: pts[ts(at)] = share(p)
    T = sorted(pts); end = max(cap.timestamp(), T[-1]); out = {}
    for name, (span, k) in SPANS.items():
        a = end - span if span else T[0]
        a = max(a, T[0]) if span is None else a
        rows = [pts[T[max(0, bisect_right(T, a + (end - a) * i / (k - 1)) - 1)]] for i in range(k)]
        out[name] = [[round(row[j], 1) for row in rows] for j in range(n)]
    return out, T[0]

recs, used = [], set()
for start, mid, cat, icon, short in LIST:
    d = next((d for k, d in DATA.items() if fix(d['detail']['title']).startswith(start)), None)
    if not d: sys.exit('not in the capture: ' + start)
    m = d['detail']; used.add(m['market'])
    q = re.sub(r'\s*[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]+\s*$', '', fix(m['title'])).lstrip('\u2022 ').strip()
    outs = [fix(o['title']) for o in m['outcomes']]; h, first = history(d, len(outs)); now = [x[-1] for x in h['1D']]
    srcs = list(dict.fromkeys(urlparse(u).netloc.replace('www.', '') or u for u in (m.get('resolutionSources') or [])))[:3]
    iso = lambda t: datetime.fromtimestamp(int(t), timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    rec = {'id': mid, 'cat': cat, 'icon': icon, 'q': q, 'short': short, 'vol': round(float(m['totalVolumeUSD']) / 1e6, 2),
           'vol24': round(float(m['volume_24h'] or 0) / 1e6, 2), 'token': 'zkLTC' if m['collateralToken'].startswith('0xde2c') else 'USDC',
           'boosted': bool(m.get('boosted')), 'created': ago(m['createdAt']), 'start': iso(m['startsAt']), 'end': iso(m['expiresAt']),
           'first': iso(first), 'creator': m.get('creator_name') or m['market'][:8], 'fee': int(m['creatorFeeBps']) / 100, 'traders': m.get('unique_traders') or 0,
           'rule': fix((m.get('outcomeRules') or [{}])[0].get('rule') or ''), 'rules': fix(m.get('rulesDescription') or ''),
           'source': ', '.join(srcs) or 'Aggregated oracle feeds', 'notes': re.sub(r'\s*[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]+', '', fix(m.get('description') or ''))}
    if len(outs) == 2 and outs[0].lower() in ('yes', 'unchanged'):
        rec.update(pct=now[0], hist={k: v[0] for k, v in h.items()})
    else:
        order = sorted(range(len(outs)), key=lambda j: -now[j])       # strongest first; histories kept for the four that get drawn
        rec.update(type='multi', outcomes=[[outs[j], now[j]] for j in order], hist={k: [v[j] for j in order[:4]] for k, v in h.items()})
    recs.append(rec)

js = f'/* Generated by tools/import_markets.py from midashand.xyz (public API, captured {cap:%d %b %Y}). Do not edit by hand. */\nwindow.MIDAS_MARKETS = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in recs) + '\n];\n'
(ROOT / 'js' / 'markets.js').write_text(js, encoding='utf-8')
print(len(recs), 'markets,', len(js) // 1024, 'KB')
for r in recs:
    a = r['hist']['1D'] if 'pct' in r else r['hist']['1D'][0]; w = r['hist']['1W'] if 'pct' in r else r['hist']['1W'][0]
    print(f"{r['id']:22}{a[-1]:6} 24h {a[-1]-a[0]:+.1f} 7d {w[-1]-w[0]:+.1f}  {r['end'][:10]} {r['q'][:70]}")
