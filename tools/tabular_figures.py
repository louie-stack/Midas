"""Make equal-width digits the default in Geist, so prices never jitter and columns line up.
CSS `font:` shorthands silently reset font-variant-numeric; baking it into the file cannot be undone by a stylesheet.
Usage: python tools/tabular_figures.py in.woff2 out.woff2   (Geist is OFL with no reserved font name)"""
import sys
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1]); g = f['GSUB'].table
idx = {i for r in g.FeatureList.FeatureRecord if r.FeatureTag == 'tnum' for i in r.Feature.LookupListIndex}
m = {}
for i in idx:
    for st in g.LookupList.Lookup[i].SubTable: m.update(getattr(getattr(st, 'ExtSubTable', st), 'mapping', {}))
for t in f['cmap'].tables:
    for code in range(0x30, 0x3A): t.cmap[code] = m.get(t.cmap.get(code), t.cmap.get(code)) if code in t.cmap else None
    t.cmap = {k: v for k, v in t.cmap.items() if v}
c = f.getBestCmap(); w = [f['hmtx'][c[o]][0] for o in range(0x30, 0x3A)]; assert len(set(w)) == 1, w
# decimal points and commas get room of their own, and no kerning pulls the digits over them
for o in (0x2E, 0x2C):
    n = c[o]; gl = f['glyf'][n]; aw, lsb = f['hmtx'][n]; add = 270 - aw
    if add > 0: gl.coordinates.translate((add // 2, 0)); gl.recalcBounds(f['glyf']); f['hmtx'][n] = (270, lsb + add // 2)
for r in f['GPOS'].table.FeatureList.FeatureRecord:
    if r.FeatureTag == 'kern': r.Feature.LookupListIndex = []; r.Feature.LookupCount = 0
f.flavor = 'woff2'; f.save(sys.argv[2]); print('digit width', w[0], 'point width', f['hmtx'][c[0x2E]][0])
