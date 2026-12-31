"""The Midas logo: the word alone, in the hero typeface (Clash Display), outlined from the font file. Writes
src/partials/sprite.html (#wm wordmark, #mk the single M used where a square is needed), img/favicon.svg, img/logo-midas.svg.
  python tools/wordmark.py"""
import pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
R = pathlib.Path(__file__).resolve().parent.parent
F = TTFont(R.parent / 'LitVM Tesseract Midas Branding/fonts-retired/ClashDisplay-600.woff2'); G = F.getGlyphSet(); C = F.getBestCmap(); U = F['head'].unitsPerEm
def outline(word, track):
    x, parts, box = 0, [], [1e9, 1e9, -1e9, -1e9]
    for ch in word:
        n = C[ord(ch)]; bp = BoundsPen(G); G[n].draw(bp); b = bp.bounds
        dx = x - b[0]                                            # optical: space by ink edge, not by side bearing
        p = SVGPathPen(G, lambda v: f'{v:.0f}'); G[n].draw(TransformPen(p, (1, 0, 0, -1, dx, 0))); parts.append(p.getCommands())
        box = [min(box[0], b[0] + dx), min(box[1], -b[3]), max(box[2], b[2] + dx), max(box[3], -b[1])]
        x = b[2] + dx + track[ch] * U
    return ''.join(parts), box
# ink-to-ink gaps: straight/straight pairs need more air than the open sides of A and S
WORD, B = outline('MIDAS', {'M': .075, 'I': .075, 'D': .018, 'A': .022, 'S': 0})
M, BM = outline('M', {'M': 0})
vb = lambda b: f'{b[0]:.0f} {b[1]:.0f} {b[2] - b[0]:.0f} {b[3] - b[1]:.0f}'
AU = '<linearGradient id="{0}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".38" stop-color="#f3c960"/><stop offset=".62" stop-color="#b48424"/><stop offset=".82" stop-color="#ffdf85"/><stop offset="1" stop-color="#d9a534"/></linearGradient>'
if __name__ == '__main__':
    side = (BM[2] - BM[0]) * 1.0; cx, cy = (BM[0] + BM[2]) / 2, (BM[1] + BM[3]) / 2
    (R / 'src/partials/sprite.html').write_text(
        f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{AU.format("mkau")}</defs>'
        f'<symbol id="wm" viewBox="{vb(B)}"><path fill="currentColor" d="{WORD}"/></symbol>'
        f'<symbol id="mk" viewBox="{cx - side / 2:.0f} {cy - side / 2:.0f} {side:.0f} {side:.0f}"><path fill="url(#mkau)" d="{M}"/></symbol></svg>', encoding='utf-8')
    k = 40 / (BM[2] - BM[0])
    (R / 'img/favicon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>{AU.format("g")}</defs><rect width="64" height="64" rx="15" fill="#070606"/>'
        f'<path fill="url(#g)" transform="translate(32 32) scale({k:.5f}) translate({-cx:.1f} {-cy:.1f})" d="{M}"/></svg>', encoding='utf-8')
    (R / 'img/logo-midas.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb(B)}"><path fill="#efe8da" d="{WORD}"/></svg>', encoding='utf-8')
    print('ratio', round((B[2] - B[0]) / (B[3] - B[1]), 4))
