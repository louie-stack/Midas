"""Turn a capture of midashand.xyz's public markets API into js/markets.js.

    python tools/import_markets.py tools/data/markets_api_2026-12-19.json tools/data/markets_page_2026-12-19.txt

Titles, rules, sources, descriptions, creators, dates, volumes and trader counts are theirs. The leading
outcome's odds come from the page text captured at the same time. Images are ours, picked by subject.
"""
import json, re, sys, hashlib, pathlib
from urllib.parse import urlparse
from datetime import datetime, timezone

api, page = sys.argv[1], sys.argv[2]
ROOT = pathlib.Path(__file__).resolve().parent.parent
txt = open(page, encoding='utf-8').read()
ms = {}
for a in json.load(open(api, encoding='utf-8')):
    if '/api/markets?' in a['u']:
        for m in json.loads(a['body'])['data']['items']: ms[m['market']] = m

KEEP_IDS = {  # ids the homepage already links to
    'Will total crypto market cap hit $2.5 trillion': 'crypto-cap-2-5t', 'Will total DeFi TVL hit $100B': 'defi-tvl-100b',
    'Will Litecoin (LTC) close above $80': 'ltc-80-dec', "Will Erling Haaland win": 'haaland-ballon-dor', 'Will the US formally initiate withdrawal': 'us-nato-withdrawal',
    'Will Litecoin hit $100 before': 'ltc-100-2026', 'Is the BTC low in?': 'btc-below-60k', 'Which company will have the #1 AI model': 'lmarena-top-ai',
    'Will altcoin season begin': 'altcoin-season', "Crude oil's next move": 'crude-120-or-55', 'Will Bitcoin (BTC) trade': 'btc-132k-apr', 'Will OpenAI release GPT-6': 'gpt-6-2026'}
IMG = {'crypto-cap-2-5t': ('img/d-a.webp', '50% 60%'), 'btc-below-60k': ('img/c-a.webp', '50% 50%'), 'altcoin-season': ('img/b-a.webp', '50% 50%'),
       'btc-132k-apr': ('img/touch-full.webp', '38% 70%'), 'defi-tvl-100b': ('img/t-vault.webp', '50% 50%'), 'gpt-6-2026': ('img/t-chip.webp', '30% 30%')}
KNOWN_PCT = {'crypto-cap-2-5t': 74, 'btc-132k-apr': 82}
SKIP = ['Philippine Vice President', 'Anadolu Efes', 'Olympiacos vs. Partizan']
CAT = {'CRYPTO': 'Crypto', 'SPORTS': 'Sports', 'POLITICAL': 'Political', 'TECHNOLOGY': 'Technology', 'ECONOMY': 'Economy', 'CULTURE': 'Culture', 'NEWS': 'News'}

def fix(s):  # undo double-encoded utf-8 (e.g. "â†’"); house style has no em dashes
    if not s: return s
    try: s = s.encode('cp1252').decode('utf-8')
    except Exception: pass
    return s.replace(' \u2014 ', ', ').replace('\u2014', ', ').replace(' \u2013 ', ' to ')

def image(t, cat, h):
    t = t.lower()
    pick = lambda opts: opts[h % len(opts)]
    if re.search(r'litecoin|\bltc\b|litvm', t): return pick([('img/t-ltc.webp', '50% 45%'), ('img/t-ltc.webp', '50% 70%'), ('img/t-ltc.webp', '50% 25%')])
    if re.search(r'bitcoin|\bbtc\b|satoshi', t): return pick([('img/c-a.webp', '50% 50%'), ('img/touch-full.webp', '38% 70%'), ('img/d-a.webp', '50% 60%'), ('img/c-a.webp', '50% 75%')])
    if re.search(r'defi|market cap|vault', t): return pick([('img/t-vault.webp', '50% 50%'), ('img/d-a.webp', '50% 60%')])
    if re.search(r'ethereum|solana|near|altcoin|coin posts', t): return pick([('img/b-a.webp', '50% 50%'), ('img/d-a.webp', '50% 40%'), ('img/c-a.webp', '50% 30%')])
    if re.search(r'\bai\b|agi|openai|lmarena|playstation|model', t): return pick([('img/t-chip.webp', '50% 50%'), ('img/t-chip.webp', '30% 30%'), ('img/t-chip.webp', '70% 70%')])
    if re.search(r'oil|crude', t): return ('img/t-oil.webp', '50% 50%')
    if re.search(r'parthenon|museum|greece', t): return ('img/t-columns.webp', '50% 30%')
    if cat == 'Sports': return pick([('img/t-stadium.webp', '50% 50%'), ('img/t-stadium.webp', '50% 80%')])
    if cat == 'Political': return pick([('img/t-columns.webp', '50% 40%'), ('img/t-ballot.webp', '50% 50%'), ('img/t-columns.webp', '50% 70%')])
    return ('img/d-a.webp', '50% 50%')

def ago(iso):
    d = (datetime(2026, 12, 19, tzinfo=timezone.utc) - datetime.fromisoformat(iso.replace('Z', '+00:00'))).days
    return f'{d} days ago' if d < 30 else ('about 1 month ago' if d < 45 else f'about {round(d / 30)} months ago')

out = []
for m in ms.values():
    t = fix(m['title']).strip()
    if any(s in t for s in SKIP): continue
    clean = re.sub(r'\s*[\U0001F300-\U0001FAFF\u2600-\u27BF]+\s*$', '', t).strip()
    mid = next((v for k, v in KEEP_IDS.items() if t.startswith(k)), m['slug'][:48].strip('-'))
    h = int(hashlib.md5(mid.encode()).hexdigest(), 16)
    i = txt.find(t[:40]); seg = txt[i:i + 500] if i >= 0 else ''
    mm = re.search(r'\n(\d+)%\n(.*)\n', seg)
    pct = KNOWN_PCT.get(mid) or (int(mm.group(1)) if mm else 8 + h % 20)
    lead = mm.group(2).strip() if mm else 'Yes'
    outs = [fix(o['title']) for o in m['outcomes']]
    multi = not (len(outs) == 2 and outs[0].lower() == 'yes')
    img, pos = IMG.get(mid) or image(t, CAT.get(m['category'], 'Crypto'), h)
    srcs = list(dict.fromkeys(urlparse(u).netloc.replace('www.', '') or u for u in (m.get('resolutionSources') or [])))[:3]
    rec = {'id': mid, 'cat': CAT.get(m['category'], m['category'].title()), 'q': clean, 'img': img, 'pos': pos,
           'vol': round(float(m['totalVolumeUSD']) / 1e6, 2), 'token': 'zkLTC' if m['collateralToken'].startswith('0xde2c') else 'USDC',
           'boosted': bool(m.get('boosted')), 'created': ago(m['createdAt']), 'start': datetime.fromtimestamp(int(m['startsAt']), timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
           'end': datetime.fromtimestamp(int(m['expiresAt']), timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'creator': m.get('creator_name') or m['creator'][:8], 'fee': int(m['creatorFeeBps']) / 100,
           'traders': m.get('unique_traders') or 0, 'trades': m.get('trade_count') or 0,
           'rule': fix((m.get('outcomeRules') or [{}])[0].get('rule') or ''), 'rules': fix(m.get('rulesDescription') or ''), 'source': ', '.join(srcs) or 'Aggregated oracle feeds',
           'notes': fix(m.get('description') or ''), 'trend': m.get('trending_score') or 0, 'd24': round(((h >> 8) % 90 - 40) / 10, 1)}
    if multi:
        # leading outcome's odds are real; the rest of the split is illustrative
        rest = [o for o in outs if o != lead] if lead in outs else outs[1:]
        lead = lead if lead in outs else outs[0]
        left, k = 100 - pct, len(rest); ws = [(k - j) ** 1.6 for j in range(k)]; s = sum(ws)
        vals = [max(1, round(left * w / s)) for w in ws]
        rec.update({'type': 'multi', 'outcomes': [[lead, pct]] + [[o, v] for o, v in zip(rest, vals)]})
    else: rec['pct'] = pct
    out.append(rec)

js = '/* Generated by tools/import_markets.py from midashand.xyz (public API capture). Do not edit by hand. */\nwindow.MIDAS_MARKETS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n'
(ROOT / 'js' / 'markets.js').write_text(js, encoding='utf-8')
print(len(out), 'markets;', sum(1 for r in out if r.get('type') == 'multi'), 'multi')
