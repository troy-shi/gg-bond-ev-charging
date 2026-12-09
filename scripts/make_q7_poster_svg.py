"""Poster-only copy of docs/final/figures/q7_screening_map.svg with larger text for print.
Same words, same 1000 x 929 frame (so the poster layout around it does not move);
the map is scaled down a little to make room. Usage: python scripts/make_q7_poster_svg.py docs/final/figures/q7_screening_map.svg docs/final/figures/q7_screening_map_poster.svg
Requires reportlab and Arial (macOS path below)."""
import re, sys, html
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont('A', '/System/Library/Fonts/Supplemental/Arial.ttf'))
pdfmetrics.registerFont(TTFont('AB', '/System/Library/Fonts/Supplemental/Arial Bold.ttf'))

src = open(sys.argv[1]).read()
W, H, X0, MAXW = 1000, 929, 18, 964
texts = [html.unescape(re.sub(r'<[^>]+>', '', t)) for t in re.findall(r'<text[^>]*>.*?</text>', src)]
title, crit1, crit2 = texts[0:3]
legend = texts[3:7]
summary, bord1, bord2, notev, screen, source = texts[7:13]
assert title.startswith('Q7 |') and summary.startswith('575 counties') and source.startswith('AFDC')
assert len(texts) == 13
words_before = ' '.join(texts).split()

def wrap(s, size, bold=False):
    font = 'AB' if bold else 'A'
    lines = ['']
    for w in s.split():
        t = (lines[-1] + ' ' + w).strip()
        if pdfmetrics.stringWidth(t, font, size) > MAXW and lines[-1]:
            lines.append(w)
        else:
            lines[-1] = t
    return lines

out = []
def say(y, s, size, fill='#527264', weight=None):
    w = f' font-weight="{weight}"' if weight else ''
    out.append(f'<text x="{X0}" y="{y:.1f}" font-size="{size}" fill="{fill}"{w}>{html.escape(s, quote=False)}</text>')

# Header
say(38, title, 32, '#193c34', 600)
y = 38
crit = crit1 + ' ' + crit2
for line in wrap(crit, 20):
    y += 27; say(y, line, 20)
map_top = y + 14

# Bottom block, laid out first to know how much room the map gets
bottom = []
LEG = 22
leg_rows = 2
by = 0
legend_y0 = by; by += leg_rows * 34 + 10
blocks = [(summary, 22, '#193c34', 600), (bord1 + ' ' + bord2, 20, '#785b28', None),
          (notev, 19, '#527264', None), (screen, 19, '#527264', None), (source, 19, '#527264', None)]
lines_out = []
for s, size, fill, weight in blocks:
    by += 4
    for line in wrap(s, size, weight == 600):
        by += size + 8
        lines_out.append((by, line, size, fill, weight))
block_h = by + 22
block_top = H - block_h
map_h = block_top - 16 - map_top

# Map: reuse the original inner <svg>, only its y/height change (aspect ratio kept, centered)
inner_open = re.findall(r'<svg[^>]*>', src)[1]
start = src.index(inner_open)
end = src.index('</svg>', start) + len('</svg>')
new_open = inner_open.replace('y="96"', f'y="{map_top:.0f}"').replace('height="588"', f'height="{map_h:.0f}"')
assert new_open != inner_open
map_svg = new_open + src[start + len(inner_open):end]

# Legend (2 x 2), swatches from the original groups, scaled
groups = re.findall(r'<g transform="translate\((\d+),(\d+)\)">(.*?)</g>', src[end:])
assert len(groups) == 4
for i, (gx, gy, body) in enumerate(groups):
    sw = re.sub(r'<text.*?</text>', '', body)
    lx = X0 + (i % 2) * 500
    ly = block_top + legend_y0 + (i // 2) * 34
    out.append(f'<g transform="translate({lx},{ly:.1f})"><g transform="scale(1.43)">{sw}</g>'
               f'<text x="30" y="17" font-size="{LEG}" fill="#193c34">{html.escape(legend[i], quote=False)}</text></g>')
for yy, line, size, fill, weight in lines_out:
    say(block_top + yy, line, size, fill, weight)

head = src[:src.index('<text')]  # outer <svg ...><rect background>
svg = head + map_svg + ''.join(out) + '</svg>\n'
open(sys.argv[2], 'w').write(svg)

after = [html.unescape(re.sub(r'<[^>]+>', '', t)) for t in re.findall(r'<text[^>]*>.*?</text>', svg)]
assert ' '.join(after).split() == words_before, 'wording changed'
print(f'map top {map_top:.0f}, map height {map_h:.0f} (was 588), bottom block {block_h:.0f}')
for yy, line, size, *_ in lines_out: print(size, line)
