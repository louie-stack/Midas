"""Assemble the static Midas site.

Each file in src/pages/ starts with a header of <!--key: value--> lines (title, desc, page, scripts, bodyclass)
followed by the page's <main> content. The layout wraps it with the shared head, logo sprite, nav, footer and
dialogs from src/partials/, and writes the finished page to the repo root (which Vercel serves as-is).

    python tools/build.py
"""
import re, pathlib, hashlib, json, html as H

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
P = {f.stem: f.read_text(encoding='utf-8') for f in (SRC / 'partials').glob('*.html')}
P['foot'] = P['foot'].replace('{{litvm}}', P['litvm'])

def ver(path):
    f = ROOT / path
    return hashlib.md5(f.read_bytes()).hexdigest()[:8] if f.exists() else '0'

VENDOR = ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'vendor/lenis.min.js']

def photo_credits():
    """Every market photo, with its author and licence (src/photo-credits.json)."""
    f = SRC / 'photo-credits.json'
    if not f.exists(): return ''
    e = lambda t: H.escape(t, quote=True)
    row = lambda c: (f'<li><img src="img/real/t/{c["name"]}.webp" width="64" height="64" alt="" loading="lazy"><div><b>{e(c["what"])}</b><span>{e(c["by"])}</span></div>'
        + (f'<a href="{e(c["licurl"])}" target="_blank" rel="noopener license">{e(c["lic"])}</a>' if c['licurl'] else f'<span>{e(c["lic"])}</span>')
        + f'<a href="{e(c["page"])}" target="_blank" rel="noopener">Original</a></li>')
    return ''.join(row(c) for c in json.loads(f.read_text(encoding='utf-8')))

def build(src):
    raw = src.read_text(encoding='utf-8')
    meta = dict(re.findall(r'<!--(\w+):\s*(.*?)-->', raw.split('\n\n', 1)[0]))
    body = re.sub(r'\A(?:<!--\w+:.*?-->\s*)+', '', raw)
    body = body.replace('{{litvm}}', P['litvm'].replace('foot__litvm', 'ltc__litvm'))
    body = body.replace('{{photo_credits}}', photo_credits())
    scripts = []
    for s in [x.strip() for x in meta.get('scripts', '').split(',') if x.strip()]:
        scripts += VENDOR if s == 'vendor' else [s]
    scripts = [s for s in ['js/markets.js', 'js/data.js', 'js/shell.js'] if s not in scripts] + scripts if meta.get('page') != 'home' else scripts
    tags = '\n'.join(f'<script src="{s}?v={ver(s)}"></script>' for s in scripts)
    css = ''.join(f'<link rel="stylesheet" href="{c}?v={ver(c)}">\n' for c in ['css/fonts.css', 'css/main.css', 'css/ui.css', 'css/m.css', 'css/v16.css'] + (['css/home.css'] if meta.get('page') == 'home' else []) + ['css/brand.css', 'css/phone.css'])
    title = meta.get('title', 'Midas')
    desc = meta.get('desc', 'Midas is the prediction market on LitVM. Trade on real-world outcomes and get paid for being right.')
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">{'<base href="/">' if src.stem == '404' else ''}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#050404">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://midas-sable.vercel.app/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
{P['favicon']}
{css}</head>
<body data-page="{meta.get('page', '')}" class="{meta.get('bodyclass', '')}">
{P['sprite']}

{P['nav']}

{body.strip()}

{P['foot']}

{P['modals']}

{tags}
</body>
</html>
'''
    out = ROOT / (src.stem + '.html')
    out.write_text(html, encoding='utf-8')
    return out.name, len(html)

if __name__ == '__main__':
    for f in sorted((SRC / 'pages').glob('*.html')):
        print(*build(f))
