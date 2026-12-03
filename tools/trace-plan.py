"""Trace the walls and straight lines around the west wall of the BW plan
(assets/promo-bw/plan.webp) into vectors, for the scroll story's 1:10 detail.

    /usr/bin/python3 tools/trace-plan.py      (system Python: it has PIL)

Writes work/build-workspace/story-trace.js: window.BWTrace = { walls, lines, fx },
in plan px (the promo's 2328 x 1608 coordinates; the image is 1800 wide).
Walls are the plan's grey-filled bands (fill ~132, outlined in near-black);
lines are thin dark horizontal and vertical runs outside them. Arcs, fixtures,
diagonals and the plan's light grey lines can't be traced that way: they're
measured once, below (FX_*), and the story draws them at about 1:50 only."""
import math
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets', 'promo-bw', 'plan.webp')
OUT = os.path.join(HERE, '..', 'work', 'build-workspace', 'story-trace.js')
PLAN_W = 2328
CX, CY, R = 1012.5, 650, 720          # the area the story draws as vectors (the callout itself is 360: story-scene.js CALLOUT_R)

im = Image.open(SRC).convert('L')
W, H = im.size
S = W / PLAN_W                        # image px per plan px
px = im.load()
x0, x1 = max(0, int((CX - R) * S)), min(W, int((CX + R) * S) + 1)
y0, y1 = max(0, int((CY - R) * S)), min(H, int((CY + R) * S) + 1)


def fill(x, y): return 105 <= px[x, y] <= 160
def ink(x, y): return px[x, y] < 120


def runs(pred, horizontal, minlen):
    """runs of pred along rows (horizontal) or columns, as (line, a, b)"""
    out = []
    outer = range(y0, y1) if horizontal else range(x0, x1)
    for o in outer:
        a = None
        inner = range(x0, x1) if horizontal else range(y0, y1)
        for i in inner:
            on = pred(i, o) if horizontal else pred(o, i)
            if on and a is None: a = i
            if not on and a is not None:
                if i - a >= minlen: out.append((o, a, i))
                a = None
        if a is not None and inner[-1] + 1 - a >= minlen: out.append((o, a, inner[-1] + 1))
    return out


def merge(rs):
    """stack runs with the same extent (within 1 px) on consecutive lines into rectangles"""
    rects, open_ = [], {}
    for o, a, b in sorted(rs):
        hit = None
        for k, r in open_.items():
            if r['end'] == o and abs(r['a'] - a) <= 1 and abs(r['b'] - b) <= 1: hit = k; break
        if hit is None:
            open_[(o, a, b)] = {'start': o, 'end': o + 1, 'a': a, 'b': b}
        else:
            open_[hit]['end'] = o + 1
        for k in [k for k, r in open_.items() if r['end'] < o]:
            rects.append(open_.pop(k))
    rects.extend(open_.values())
    return rects


# walls: grey fill, grown by the outline on each side
walls = []
for r in merge(runs(fill, True, 5)):
    if r['end'] - r['start'] < 4: continue
    walls.append((r['a'] - 2, r['start'] - 2, r['b'] - r['a'] + 4, r['end'] - r['start'] + 4))
# drop walls inside other walls
walls = [w for w in walls if not any(o is not w and o[0] <= w[0] and o[1] <= w[1] and o[0] + o[2] >= w[0] + w[2] and o[1] + o[3] >= w[1] + w[3] for o in walls)]


def in_wall(x, y):
    return any(w[0] - 1 <= x <= w[0] + w[2] + 1 and w[1] - 1 <= y <= w[1] + w[3] + 1 for w in walls)


lines = []
for o, a, b in runs(lambda x, y: ink(x, y) and not in_wall(x, y), True, 10):
    lines.append((a, o + .5, b, o + .5))
for o, a, b in runs(lambda x, y: ink(x, y) and not in_wall(x, y), False, 10):
    lines.append((o + .5, a, o + .5, b))


# thick runs come out as several parallel lines a pixel apart: keep one
def dedupe(ls):
    ls = sorted(ls)
    out = []
    for l in ls:
        if out and l[0] == l[2] and out[-1][0] == out[-1][2] and abs(l[0] - out[-1][0]) <= 1.01 and abs(l[1] - out[-1][1]) <= 2 and abs(l[3] - out[-1][3]) <= 2: continue
        if out and l[1] == l[3] and out[-1][1] == out[-1][3] and abs(l[1] - out[-1][1]) <= 1.01 and abs(l[0] - out[-1][0]) <= 2 and abs(l[2] - out[-1][2]) <= 2: continue
        out.append(l)
    return out


lines = dedupe([l for l in lines if l[0] == l[2]]) + dedupe(sorted([l for l in lines if l[1] == l[3]], key=lambda l: (l[1], l[0])))


def P(v): return round(v / S * 2) / 2   # image px -> plan px, to the half


# Fixtures: what the straight-line trace can't see, for the 1:50 view. Arcs,
# circles and diagonals, and the light grey lines (~150, above ink()'s cut),
# measured off plan.webp by circle and line fits, in plan px. Angles in
# degrees, canvas-style (y down: 90 points down the sheet).
FX_LINES = [   # solid, the drawing's linework weight
    (992.5, 307.8, 992.5, 605.3), (992.5, 627.3, 992.5, 711.3), (992.5, 719.1, 992.5, 923.4),   # the stalls' back line
    (1095.5, 589, 1390.3, 589), (1095.5, 645.4, 1396.8, 645.4),                               # benches along the corridor wall
    (1312.7, 402.3, 1385.2, 402.3), (1312.7, 829, 1418.8, 829),                               # counter edges
    (1091, 886.5, 1283, 886.5),                                                               # the lower bench's front
    (803, 1107, 803, 1163.5), (935, 1107, 935, 1163.5),                                       # the deck doors' leaves
    (1312, 337, 1349, 337), (1349, 365, 1312, 365), (1312, 866, 1346, 866), (1346, 895, 1312, 895),   # WC bowls' sides
]
FX_ARCS = [    # cx, cy, r, from, to
    (803, 1107, 56.5, 0, 90), (935, 1107, 56.5, 90, 180),   # the double door to the deck
    (1357, 1105, 64, 90, 180),                              # the door south of the stair
    (1349, 351, 14, -90, 90), (1346, 880.5, 14.5, -90, 90),  # WC bowls' fronts
]
FX_CIRCLES = [(1034.1, 326.4, 7), (1010.6, 470.4, 7), (1010.5, 563.7, 7), (1010.5, 668.7, 7), (1010.5, 762.2, 7), (1034.3, 905.9, 7),   # shower heads
              (1347.6, 430.4, 16), (1347.6, 802.2, 16)]   # basins
FX_OVALS = [(1338, 350, 5, 7.5), (1338, 879.5, 5, 7.5)]   # WC seats
FX_DOTS = [(1347.7, 424.7, 3), (1347.6, 807.4, 3)]         # basins' wastes
# stall doors: hinged on the jamb at x 1074, 46 long, drawn 28 degrees open,
# closing up (hinge at the stall's foot) or down (hinge at its head)
for hy, up in [(414.5, True), (507.5, True), (524, False), (707, True), (722, False), (815, False)]:
    shut = -90 if up else 90
    leaf = shut - 28 if up else shut + 28
    a = math.radians(leaf)
    FX_LINES.append((1074, hy, round(1074 + 46 * math.cos(a), 1), round(hy + 46 * math.sin(a), 1)))
    FX_ARCS.append((1074, hy, 46, min(leaf, shut), max(leaf, shut)))
# the spiral stair: two handrail lines and the inner string, 82-332 degrees,
# and a tread every 30 degrees from the centre post
SPIRAL = (1255.5, 1014.6)
for r in (38.5, 68.5, 72.5): FX_ARCS.append((SPIRAL[0], SPIRAL[1], r, 82, 332))
for n in range(9):
    a = math.radians(87.5 + 30 * n)
    FX_LINES.append((SPIRAL[0], SPIRAL[1], round(SPIRAL[0] + 68.5 * math.cos(a), 1), round(SPIRAL[1] + 68.5 * math.sin(a), 1)))
# the two slatted benches: a diagonal in every bay between the dividers
BAYS = [1090, 1123, 1155, 1187, 1220, 1251, 1283]
for i in range(6):
    FX_LINES.append((BAYS[i] + .5, 306, BAYS[i + 1] - 4.8, 339.5))
    FX_LINES.append((BAYS[i] + 2.5, 924, BAYS[i + 1] - 2, 890))
FX_LIGHT = [(474.7, 1115.5 + 7.75 * n, 959.7, 1115.5 + 7.75 * n) for n in range(19)]   # deck boards, in the plan's light grey
FX_DASH = [(CX - R, 321.4, 963.5, 321.4),                                                # an overhead line
           (992, 942, 1029.5, 942), (992, 990, 1029.5, 990), (992, 1038.5, 1029.5, 1038.5), (992, 1085.5, 1029.5, 1085.5),
           (992, 942, 992, 1085.5), (1029.5, 942, 1029.5, 1085.5)]                       # lockers
FX_DASH_CIRCLES = [(1130.3, 983.4, 31)]


def N(v): return ('%.4f' % v).rstrip('0').rstrip('.') if isinstance(v, float) else str(v)
def arr(rows): return '[' + ','.join('[' + ','.join(N(v) for v in r) + ']' for r in rows) + ']'
def rad(rows): return [r[:3] + (round(math.radians(r[3]), 4), round(math.radians(r[4]), 4)) for r in rows]


fx = ('{ lines: %s,\n    light: %s,\n    arcs: %s,\n    circles: %s, ovals: %s, dots: %s,\n    dash: %s, dashCircles: %s }'
      % (arr(FX_LINES), arr(FX_LIGHT), arr(rad(FX_ARCS)), arr(FX_CIRCLES), arr(FX_OVALS), arr(FX_DOTS), arr(FX_DASH), arr(FX_DASH_CIRCLES)))

wl = ['[%s,%s,%s,%s]' % (P(w[0]), P(w[1]), P(w[2]), P(w[3])) for w in walls]
ll = ['[%s,%s,%s,%s]' % (P(l[0]), P(l[1]), P(l[2]), P(l[3])) for l in lines]
with open(OUT, 'w') as f:
    f.write('/* Generated by tools/trace-plan.py from assets/promo-bw/plan.webp: the walls\n'
            '   (x, y, w, h) and straight lines (x0, y0, x1, y1) around the west wall, in plan px,\n'
            '   and the fixtures measured off it for the 1:50 view (fx; arcs in radians).\n'
            '   Do not edit; rerun the script. */\n')
    f.write('window.BWTrace = { c: [%s, %s, %s],\n  walls: [%s],\n  lines: [%s],\n  fx: %s };\n' % (CX, CY, R, ','.join(wl), ','.join(ll), fx))
print('walls', len(walls), 'lines', len(lines), 'fixtures', len(FX_LINES) + len(FX_LIGHT) + len(FX_ARCS) + len(FX_CIRCLES) + len(FX_OVALS) + len(FX_DOTS) + len(FX_DASH) + len(FX_DASH_CIRCLES), '->', os.path.relpath(OUT))


# --- the whole plan, for the sheets' small drawings: story-plan.js ----------
# The same walls and straight lines over the whole of plan.webp (the in-wall
# test as a mask, so the whole image traces in seconds), plus the fixtures
# above. The scene draws Site T1's sheets from it: the plan as traced, its
# ceiling plan, and elevations, sections and details taken from its walls.
OUT_PLAN = os.path.join(HERE, '..', 'work', 'build-workspace', 'story-plan.js')
x0, y0, x1, y1 = 0, 0, W, H
walls = []
for r in merge(runs(fill, True, 5)):
    if r['end'] - r['start'] < 4: continue
    walls.append((r['a'] - 2, r['start'] - 2, r['b'] - r['a'] + 4, r['end'] - r['start'] + 4))
walls = [w for w in walls if not any(o is not w and o[0] <= w[0] and o[1] <= w[1] and o[0] + o[2] >= w[0] + w[2] and o[1] + o[3] >= w[1] + w[3] for o in walls)]
mask = bytearray(W * H)
for w in walls:
    for yy in range(max(0, w[1] - 1), min(H, w[1] + w[3] + 2)):
        mask[yy * W + max(0, w[0] - 1): yy * W + min(W, w[0] + w[2] + 2)] = b'\x01' * (min(W, w[0] + w[2] + 2) - max(0, w[0] - 1))
free = lambda x, y: ink(x, y) and not mask[y * W + x]
lines = [(a, o + .5, b, o + .5) for o, a, b in runs(free, True, 10)] + [(o + .5, a, o + .5, b) for o, a, b in runs(free, False, 10)]
lines = dedupe([l for l in lines if l[0] == l[2]]) + dedupe(sorted([l for l in lines if l[1] == l[3]], key=lambda l: (l[1], l[0])))
# the hedge's leaves (top right) trace as a scatter of short strokes: leave them out
HEDGE = (2180, 0, 2328, 560)
lines = [l for l in lines if not (HEDGE[0] <= P(l[0]) <= HEDGE[2] and HEDGE[1] <= P(l[1]) <= HEDGE[3] and abs(P(l[2]) - P(l[0])) + abs(P(l[3]) - P(l[1])) < 40)]
wl = ['[%s,%s,%s,%s]' % (P(w[0]), P(w[1]), P(w[2]), P(w[3])) for w in walls]
ll = ['[%s,%s,%s,%s]' % (P(l[0]), P(l[1]), P(l[2]), P(l[3])) for l in lines]
with open(OUT_PLAN, 'w') as f:
    f.write('/* Generated by tools/trace-plan.py from assets/promo-bw/plan.webp: the whole Level 1\n'
            '   plan as walls (x, y, w, h) and straight lines (x0, y0, x1, y1), in plan px\n'
            '   (2328 x 1608), for the sheets\' small drawings. Do not edit; rerun the script. */\n')
    f.write('window.BWPlan = { w: %s, h: 1608,\n  walls: [%s],\n  lines: [%s] };\n' % (PLAN_W, ','.join(wl), ','.join(ll)))
print('whole plan: walls', len(walls), 'lines', len(lines), '->', os.path.relpath(OUT_PLAN))
