# Gera 15 cenas ilustradas (3 por palavra) em SVG, uma por slide, sem nenhum texto.
import math, pathlib

OUT = pathlib.Path(__file__).parent
W, H = 960, 540

SKIN = ["#ffdbac", "#f1c27d", "#e0ac69", "#c68642", "#8d5524"]

# ---------------------------------------------------------------- pessoa
POSES = {
    "stand":   dict(la=[(-14, -60), (-16, -46)], ra=[(14, -60), (16, -46)], ll=[(-6, -23), (-7, -1)], rl=[(6, -23), (7, -1)]),
    "walk":    dict(la=[(-15, -60), (-12, -47)], ra=[(15, -61), (20, -49)], ll=[(-9, -24), (-14, -1)], rl=[(6, -23), (10, -1)]),
    "wave":    dict(la=[(-14, -60), (-16, -46)], ra=[(20, -82), (22, -98)], ll=[(-6, -23), (-7, -1)], rl=[(6, -23), (7, -1)]),
    "arms_up": dict(la=[(-18, -86), (-20, -102)], ra=[(18, -86), (20, -102)], ll=[(-6, -23), (-8, -1)], rl=[(6, -23), (8, -1)]),
    "jump":    dict(la=[(-18, -86), (-20, -102)], ra=[(18, -86), (20, -102)], ll=[(-10, -26), (-6, -6)], rl=[(10, -26), (6, -6)]),
    "run":     dict(la=[(-18, -64), (-13, -54)], ra=[(17, -66), (24, -76)], ll=[(-14, -28), (-24, -12)], rl=[(8, -22), (12, 0)]),
    "kick":    dict(la=[(-20, -68), (-28, -62)], ra=[(20, -68), (28, -64)], ll=[(-6, -23), (-7, -1)], rl=[(16, -32), (28, -20)]),
    "sit":     dict(la=[(-14, -60), (-10, -50)], ra=[(14, -60), (10, -50)], ll=[(-8, -38), (-9, -17)], rl=[(8, -38), (9, -17)]),
    "sit_up":  dict(la=[(-18, -86), (-20, -102)], ra=[(18, -86), (20, -102)], ll=[(-8, -38), (-9, -17)], rl=[(8, -38), (9, -17)]),
    "sit_read":dict(la=[(-14, -60), (-6, -60)], ra=[(14, -60), (6, -60)], ll=[(-8, -38), (-9, -17)], rl=[(8, -38), (9, -17)]),
    "sit_table":dict(la=[(-15, -58), (-8, -52)], ra=[(15, -58), (12, -50)], ll=[(-8, -38), (-9, -17)], rl=[(8, -38), (9, -17)]),
    "swing":   dict(la=[(-15, -66), (-13, -80)], ra=[(15, -66), (13, -80)], ll=[(-8, -36), (-12, -18)], rl=[(8, -36), (12, -18)]),
    "reach":   dict(la=[(-14, -60), (-16, -46)], ra=[(19, -66), (29, -62)], ll=[(-6, -23), (-7, -1)], rl=[(6, -23), (7, -1)]),
    "bike":    dict(la=[(6, -64), (22, -57)], ra=[(14, -64), (26, -56)], ll=[(10, -30), (10, -8)], rl=[(4, -26), (-1, -2)]),
    "swim":    dict(la=[(-20, -70), (-30, -76)], ra=[(20, -70), (30, -76)], ll=[(-6, -23), (-7, -1)], rl=[(6, -23), (7, -1)]),
    "swim_up": dict(la=[(-14, -60), (-16, -46)], ra=[(19, -84), (21, -100)], ll=[(-6, -23), (-7, -1)], rl=[(6, -23), (7, -1)]),
}

def pts(p):
    return " ".join(f"{x},{y}" for x, y in p)

def person(x, y, s, skin, hair="short", hc="#3b2314", shirt="#e53935", pants="#1e3a8a",
           pose="stand", dress=False, flip=False, shoes="#333", extra="", helmet=None,
           glasses=False, bare_legs=False):
    P = POSES[pose]
    g = [f'<g transform="translate({x},{y}) scale({-s if flip else s},{s})">']
    # cabelo comprido atrás
    if hair == "long":
        g.append(f'<rect x="-15" y="-101" width="30" height="36" rx="12" fill="{hc}"/>')
    if hair == "pony":
        g.append(f'<ellipse cx="16" cy="-90" rx="6" ry="10" fill="{hc}" transform="rotate(-25 16 -90)"/>')
    # pernas
    for side, hip in (("ll", (-5, -45)), ("rl", (5, -45))):
        p = [hip] + P[side]
        if dress or bare_legs:
            if bare_legs and not dress:
                g.append(f'<polyline points="{pts([hip, P[side][0]])}" stroke="{pants}" stroke-width="9" fill="none" stroke-linecap="round"/>')
            g.append(f'<polyline points="{pts(p)}" stroke="{skin}" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
            if bare_legs and not dress:
                g.append(f'<polyline points="{pts([hip, ((hip[0]+P[side][0][0])/2, (hip[1]+P[side][0][1])/2)])}" stroke="{pants}" stroke-width="10" fill="none" stroke-linecap="round"/>')
        else:
            g.append(f'<polyline points="{pts(p)}" stroke="{pants}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
        fx, fy = P[side][1]
        g.append(f'<ellipse cx="{fx + (2 if side == "rl" else -2)}" cy="{fy + 1}" rx="6" ry="3.6" fill="{shoes}"/>')
    # tronco
    g.append(f'<rect x="-11" y="-78" width="22" height="36" rx="7" fill="{shirt}"/>')
    if dress:
        g.append(f'<path d="M-11 -62 L-19 -28 Q0 -24 19 -28 L11 -62 Z" fill="{shirt}"/>')
    # braços
    for side, sh in (("la", (-10, -74)), ("ra", (10, -74))):
        e, h = P[side]
        g.append(f'<line x1="{sh[0]}" y1="{sh[1]}" x2="{e[0]}" y2="{e[1]}" stroke="{shirt}" stroke-width="7.5" stroke-linecap="round"/>')
        g.append(f'<line x1="{e[0]}" y1="{e[1]}" x2="{h[0]}" y2="{h[1]}" stroke="{skin}" stroke-width="6" stroke-linecap="round"/>')
        g.append(f'<circle cx="{h[0]}" cy="{h[1]}" r="3.8" fill="{skin}"/>')
    # cabeça
    g.append(f'<rect x="-3.5" y="-80" width="7" height="6" fill="{skin}"/>')
    g.append(f'<circle cx="0" cy="-89" r="13" fill="{skin}"/>')
    g.append('<circle cx="-4.6" cy="-90" r="1.7" fill="#222"/><circle cx="4.6" cy="-90" r="1.7" fill="#222"/>')
    g.append('<path d="M-4.2 -84.5 Q0 -80.5 4.2 -84.5" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/>')
    g.append('<circle cx="-8" cy="-85.5" r="2.3" fill="#ff8a80" opacity=".45"/><circle cx="8" cy="-85.5" r="2.3" fill="#ff8a80" opacity=".45"/>')
    if glasses:
        g.append('<rect x="-10" y="-93" width="8.5" height="5.5" rx="2" fill="#222"/><rect x="1.5" y="-93" width="8.5" height="5.5" rx="2" fill="#222"/><line x1="-2" y1="-91" x2="2" y2="-91" stroke="#222" stroke-width="1.2"/>')
    if hair in ("short", "long", "pony"):
        g.append(f'<path d="M-13.8 -87 C-15 -106 15 -106 13.8 -87 C10 -95 4 -97 -2 -95 C-7 -94 -11 -92 -13.8 -87 Z" fill="{hc}"/>')
    elif hair == "curly":
        for cx_, cy_ in ((-10, -95), (-4, -100), (3, -101), (10, -96), (12, -89), (-12, -88)):
            g.append(f'<circle cx="{cx_}" cy="{cy_}" r="5.5" fill="{hc}"/>')
    elif hair == "bun":
        g.append(f'<circle cx="0" cy="-104" r="6" fill="{hc}"/>')
        g.append(f'<path d="M-13.8 -87 C-15 -106 15 -106 13.8 -87 C10 -95 4 -97 -2 -95 C-7 -94 -11 -92 -13.8 -87 Z" fill="{hc}"/>')
    if helmet:
        g.append(f'<path d="M-15 -90 C-15 -110 15 -110 15 -90 Z" fill="{helmet}" stroke="#333" stroke-width="1"/>')
        g.append('<line x1="-12" y1="-90" x2="-10" y2="-80" stroke="#333" stroke-width="1"/>')
    g.append(extra)
    g.append("</g>")
    return "".join(g)

def hand(x, y, s, pose, side="ra", flip=False):
    hx, hy = POSES[pose][side][1]
    return (x + (-hx if flip else hx) * s, y + hy * s)

# ---------------------------------------------------------------- cenário
def sky(top="#8fd3ff", bottom="#d9f1ff"):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bottom}"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#sky)"/>')

def sun(x, y, r=40):
    rays = "".join(f'<line x1="{x+ (r+8)*math.cos(math.radians(a)):.1f}" y1="{y+(r+8)*math.sin(math.radians(a)):.1f}" '
                   f'x2="{x+(r+22)*math.cos(math.radians(a)):.1f}" y2="{y+(r+22)*math.sin(math.radians(a)):.1f}" stroke="#ffca28" stroke-width="5" stroke-linecap="round"/>'
                   for a in range(0, 360, 30))
    return rays + f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffd54f" stroke="#ffb300" stroke-width="3"/>'

def cloud(x, y, s=1):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="40" ry="20"/>'
            '<circle cx="-18" cy="-12" r="20"/><circle cx="10" cy="-18" r="24"/><circle cx="32" cy="-4" r="16"/></g>')

def tree(x, y, s=1, c="#43a047"):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-9" y="-70" width="18" height="70" rx="4" fill="#8d5524"/>'
            f'<circle cx="0" cy="-95" r="42" fill="{c}"/><circle cx="-30" cy="-75" r="28" fill="{c}"/><circle cx="30" cy="-75" r="28" fill="{c}"/>'
            '<circle cx="-12" cy="-108" r="16" fill="#66bb6a" opacity=".6"/></g>')

def pine(x, y, s=1):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-6" y="-30" width="12" height="30" fill="#6d4c41"/>'
            '<polygon points="0,-130 -40,-30 40,-30" fill="#2e7d32"/><polygon points="0,-150 -30,-80 30,-80" fill="#388e3c"/></g>')

def bush(x, y, s=1, c="#4caf50"):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="{c}"><circle cx="-22" cy="-14" r="20"/><circle cx="0" cy="-24" r="26"/>'
            '<circle cx="24" cy="-14" r="20"/><rect x="-40" y="-14" width="82" height="14" rx="6"/></g>')

def flower(x, y, c="#e91e63", s=1):
    pet = "".join(f'<circle cx="{6*math.cos(math.radians(a)):.1f}" cy="{-30+6*math.sin(math.radians(a)):.1f}" r="5" fill="{c}"/>' for a in range(0, 360, 72))
    return (f'<g transform="translate({x},{y}) scale({s})"><line x1="0" y1="0" x2="0" y2="-28" stroke="#2e7d32" stroke-width="3"/>'
            f'<ellipse cx="5" cy="-12" rx="6" ry="3" fill="#43a047"/>{pet}<circle cx="0" cy="-30" r="4" fill="#ffeb3b"/></g>')

def house(x, y, s=1, wall="#ffe0b2", roof="#d84315"):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-90" y="-120" width="180" height="120" fill="{wall}" stroke="#8d6e63" stroke-width="3"/>'
            f'<polygon points="-105,-118 0,-195 105,-118" fill="{roof}"/><rect x="-22" y="-70" width="44" height="70" fill="#8d5524"/>'
            '<circle cx="12" cy="-35" r="3" fill="#ffca28"/><rect x="-75" y="-95" width="40" height="36" fill="#bbdefb" stroke="#fff" stroke-width="4"/>'
            '<rect x="35" y="-95" width="40" height="36" fill="#bbdefb" stroke="#fff" stroke-width="4"/></g>')

def fence(y, x0=0, x1=W, c="#fff8e1"):
    s = [f'<rect x="{x0}" y="{y-45}" width="{x1-x0}" height="8" fill="{c}" stroke="#bcaaa4"/>',
         f'<rect x="{x0}" y="{y-22}" width="{x1-x0}" height="8" fill="{c}" stroke="#bcaaa4"/>']
    for x in range(x0 + 10, x1, 36):
        s.append(f'<path d="M{x} {y} v-58 l9 -10 l9 10 v58 z" fill="{c}" stroke="#bcaaa4"/>')
    return "".join(s)

def bicycle(s, color="#e53935", basket=False):
    """Bicicleta nas coordenadas locais do ciclista (usar dentro do mesmo transform)."""
    w = []
    for cx in (-24, 30):
        w.append(f'<circle cx="{cx}" cy="-5" r="17" fill="none" stroke="#333" stroke-width="3.5"/>'
                 f'<circle cx="{cx}" cy="-5" r="13" fill="none" stroke="#bbb" stroke-width="0.8"/>'
                 f'<circle cx="{cx}" cy="-5" r="2.5" fill="#555"/>')
        for a in range(0, 180, 30):
            dx, dy = 13*math.cos(math.radians(a)), 13*math.sin(math.radians(a))
            w.append(f'<line x1="{cx-dx:.1f}" y1="{-5-dy:.1f}" x2="{cx+dx:.1f}" y2="{-5+dy:.1f}" stroke="#bbb" stroke-width="0.7"/>')
    f = (f'<polyline points="-24,-5 4,-5 -2,-40 -24,-5" fill="none" stroke="{color}" stroke-width="4" stroke-linejoin="round"/>'
         f'<polyline points="-2,-40 24,-40 4,-5" fill="none" stroke="{color}" stroke-width="4" stroke-linejoin="round"/>'
         f'<line x1="24" y1="-40" x2="30" y2="-5" stroke="{color}" stroke-width="4"/>'
         f'<line x1="24" y1="-40" x2="24" y2="-56" stroke="#555" stroke-width="3"/><line x1="17" y1="-57" x2="29" y2="-55" stroke="#333" stroke-width="3.5" stroke-linecap="round"/>'
         '<rect x="-10" y="-46" width="16" height="5" rx="2.5" fill="#333"/><line x1="-2" y1="-41" x2="-2" y2="-44" stroke="#555" stroke-width="3"/>'
         '<circle cx="4" cy="-5" r="5" fill="#777"/>')
    b = ""
    if basket:
        b = ('<path d="M28 -54 h20 l-3 16 h-14 z" fill="#c8a165" stroke="#8d6e63" stroke-width="1.5"/>'
             '<circle cx="33" cy="-56" r="4" fill="#e91e63"/><circle cx="40" cy="-57" r="4" fill="#ffeb3b"/><circle cx="45" cy="-55" r="3.5" fill="#ab47bc"/>')
    return "".join(w) + f + b

def rider(x, ground, s, bike_color="#e53935", basket=False, flip=False, **kw):
    y = ground - 22 * s
    inner = bicycle(s, bike_color, basket)
    p = person(x, y, s, pose="bike", flip=flip, **kw)
    # bicicleta por trás das pernas: insere logo após abrir o grupo
    head, rest = p.split(">", 1)
    return head + ">" + inner + rest

def soccer_ball(x, y, r=14):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#222" stroke-width="2"/>'
            f'<polygon points="{x},{y-r*.45} {x+r*.43},{y-r*.14} {x+r*.27},{y+r*.36} {x-r*.27},{y+r*.36} {x-r*.43},{y-r*.14}" fill="#222"/>'
            f'<path d="M{x-r*.95} {y-r*.2} l{r*.3} {r*.1} M{x+r*.95} {y-r*.2} l{-r*.3} {r*.1} M{x} {y+r} l0 {-r*.4} M{x-r*.5} {y-r*.85} l{r*.15} {r*.3} M{x+r*.5} {y-r*.85} l{-r*.15} {r*.3}" stroke="#222" stroke-width="2"/>')

def beach_ball(x, y, r=22):
    cols = ["#e53935", "#fff", "#1e88e5", "#fff", "#fdd835", "#fff"]
    s = []
    for i, c in enumerate(cols):
        a0, a1 = math.radians(i*60 - 90), math.radians((i+1)*60 - 90)
        s.append(f'<path d="M{x} {y} L{x+r*math.cos(a0):.1f} {y+r*math.sin(a0):.1f} A{r} {r} 0 0 1 {x+r*math.cos(a1):.1f} {y+r*math.sin(a1):.1f} Z" fill="{c}"/>')
    s.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#555" stroke-width="2"/><circle cx="{x}" cy="{y}" r="{r*.2}" fill="#fff" stroke="#555"/>')
    return "".join(s)

def ball(x, y, r=14, c="#e53935"):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#8e1b1b" stroke-width="2"/><circle cx="{x-r*.35}" cy="{y-r*.35}" r="{r*.25}" fill="#fff" opacity=".6"/>'

def dog(x, y, s=1, flip=False, c="#c68642"):
    return (f'<g transform="translate({x},{y}) scale({-s if flip else s},{s})">'
            f'<path d="M-40 -42 q-18 -10 -22 -28" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round"/>'
            f'<line x1="-30" y1="-30" x2="-42" y2="-4" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
            f'<line x1="-18" y1="-30" x2="-14" y2="-4" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
            f'<line x1="18" y1="-30" x2="30" y2="-6" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
            f'<line x1="26" y1="-30" x2="42" y2="-12" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
            f'<ellipse cx="0" cy="-40" rx="44" ry="18" fill="{c}"/>'
            f'<circle cx="46" cy="-62" r="18" fill="{c}"/><ellipse cx="62" cy="-56" rx="11" ry="8" fill="{c}"/>'
            '<circle cx="71" cy="-58" r="4" fill="#222"/><circle cx="50" cy="-66" r="2.8" fill="#222"/>'
            '<ellipse cx="38" cy="-70" rx="7" ry="13" fill="#6d4c41" transform="rotate(25 38 -70)"/>'
            '<path d="M58 -50 q4 8 10 4" fill="#ef5350"/></g>')

def bench(x, y, s=1):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-85" y="-80" width="170" height="10" rx="3" fill="#8d5524"/>'
            '<rect x="-85" y="-64" width="170" height="10" rx="3" fill="#8d5524"/><rect x="-90" y="-44" width="180" height="12" rx="3" fill="#a1652f"/>'
            '<rect x="-80" y="-34" width="8" height="34" fill="#424242"/><rect x="72" y="-34" width="8" height="34" fill="#424242"/>'
            '<rect x="-80" y="-80" width="6" height="40" fill="#424242"/><rect x="74" y="-80" width="6" height="40" fill="#424242"/></g>')

def ground(y, c="#7cc95a", c2="#6ab84a"):
    return f'<rect x="0" y="{y}" width="{W}" height="{H-y}" fill="{c}"/><path d="M0 {y} Q240 {y-14} 480 {y} T960 {y} V{y+10} H0Z" fill="{c2}"/>'

def hills(y):
    return (f'<path d="M0 {y} Q160 {y-110} 330 {y-30} Q480 {y-120} 650 {y-40} Q800 {y-100} 960 {y-30} V{y+20} H0Z" fill="#a5d6a7"/>'
            f'<path d="M0 {y+10} Q200 {y-60} 420 {y} Q640 {y-50} 960 {y+5} V{y+40} H0Z" fill="#81c784"/>')

def grass_tufts(n, y0, y1, seed=1):
    import random
    r = random.Random(seed)
    s = []
    for _ in range(n):
        x, y = r.uniform(0, W), r.uniform(y0, y1)
        s.append(f'<path d="M{x:.0f} {y:.0f} l-4 -10 M{x:.0f} {y:.0f} l0 -13 M{x:.0f} {y:.0f} l4 -10" stroke="#4e9a36" stroke-width="2" stroke-linecap="round"/>')
    return "".join(s)

def kite(x, y, c1, c2, s=1):
    return (f'<g transform="translate({x},{y}) scale({s})"><polygon points="0,-40 28,0 0,46 -28,0" fill="{c1}" stroke="#555" stroke-width="2"/>'
            f'<polygon points="0,-40 28,0 0,0" fill="{c2}"/><polygon points="0,0 -28,0 0,46" fill="{c2}"/>'
            '<path d="M0 46 q10 20 -6 36 q-14 16 4 34" stroke="#555" stroke-width="2" fill="none"/>'
            '<path d="M2 66 l8 -4 l-2 9z M-4 88 l-9 -2 l5 8z M2 110 l9 -3 l-3 9z" fill="#ff7043"/></g>')

def umbrella(x, y, h=200, c1="#e53935", c2="#fff"):
    top = y - h
    s = [f'<line x1="{x}" y1="{y}" x2="{x}" y2="{top}" stroke="#795548" stroke-width="6"/>']
    for i in range(6):
        a, b = x - 120 + i*40, x - 120 + (i+1)*40
        s.append(f'<path d="M{x} {top-40} L{a} {top+12} Q{(a+b)/2} {top} {b} {top+12} Z" fill="{c1 if i%2==0 else c2}" stroke="#b71c1c" stroke-width="1.5"/>')
    return "".join(s)

def swimmer(x, wl, s, skin, ring=None, pose="swim", **kw):
    """Pessoa dentro da água: só aparece do peito para cima."""
    y = wl + 58 * s
    out = person(x, y, s, skin, pose=pose, **kw)
    out += f'<rect x="{x-40*s}" y="{wl}" width="{80*s}" height="{100*s}" fill="#4fc3f7"/>'
    if ring:
        out += (f'<ellipse cx="{x}" cy="{wl}" rx="{30*s}" ry="{9*s}" fill="none" stroke="{ring}" stroke-width="{9*s}"/>'
                f'<path d="M{x-30*s} {wl} A{30*s} {9*s} 0 0 0 {x+30*s} {wl}" fill="none" stroke="{ring}" stroke-width="{9*s}"/>')
    out += f'<ellipse cx="{x}" cy="{wl+2}" rx="{34*s}" ry="{6*s}" fill="none" stroke="#e1f5fe" stroke-width="3"/>'
    return out

def ripples(x0, y0, x1, y1, n=14, seed=3):
    import random
    r = random.Random(seed)
    return "".join(f'<path d="M{(x:=r.uniform(x0,x1-40)):.0f} {(y:=r.uniform(y0,y1)):.0f} q10 -6 20 0 t20 0" stroke="#b3e5fc" stroke-width="3" fill="none" stroke-linecap="round"/>' for _ in range(n))

# ---------------------------------------------------------------- cenas
def bicicleta_parque():
    s = [sky(), sun(110, 90), cloud(420, 90), cloud(760, 70, .9), hills(300), ground(330)]
    s += [tree(80, 360, 1.1), tree(880, 350, 1.2), pine(760, 345, .8), tree(250, 345, .8)]
    s.append('<path d="M-20 520 C200 430 420 470 560 420 S860 360 990 380 L990 450 C860 430 700 470 580 500 S260 560 -20 600 Z" fill="#e0d6c8"/>')
    s.append(rider(330, 505, 1.7, "#1e88e5", skin=SKIN[1], hair="pony", hc="#5d4037", shirt="#ec407a", pants="#5c6bc0", helmet="#ffca28"))
    s.append(rider(620, 455, 1.5, "#43a047", skin=SKIN[3], hair="short", hc="#212121", shirt="#ffa726", pants="#37474f", helmet="#e53935"))
    s += [flower(40, 500, "#e91e63"), flower(70, 510, "#ffeb3b"), flower(880, 520, "#ab47bc"), flower(910, 505, "#e91e63"), grass_tufts(25, 340, 540)]
    return "".join(s)

def bicicleta_cidade():
    s = [sky("#90caf9", "#e3f2fd"), cloud(200, 80), cloud(700, 60, 1.1)]
    cols = ["#ffcc80", "#b0bec5", "#ef9a9a", "#a5d6a7", "#ce93d8", "#90a4ae", "#ffe082"]
    x = -10
    for i, c in enumerate(cols):
        w, h = 140, 180 + (i * 47) % 120
        s.append(f'<rect x="{x}" y="{360-h}" width="{w}" height="{h}" fill="{c}" stroke="#78909c" stroke-width="2"/>')
        for wx in range(x + 18, x + w - 20, 36):
            for wy in range(380 - h, 340, 42):
                s.append(f'<rect x="{wx}" y="{wy}" width="20" height="24" fill="#e3f2fd" stroke="#fff" stroke-width="2"/>')
        x += w
    s.append(f'<rect x="0" y="360" width="{W}" height="40" fill="#cfd8dc"/><rect x="0" y="398" width="{W}" height="6" fill="#90a4ae"/>')
    s.append(f'<rect x="0" y="404" width="{W}" height="136" fill="#546e7a"/>')
    s += [f'<rect x="{x}" y="468" width="60" height="8" fill="#fff"/>' for x in range(20, W, 120)]
    s += [tree(140, 395, .7), tree(820, 395, .7)]
    s.append('<g><rect x="600" y="300" width="6" height="96" fill="#455a64"/><rect x="588" y="270" width="30" height="40" rx="6" fill="#263238"/>'
             '<circle cx="603" cy="280" r="5" fill="#e53935"/><circle cx="603" cy="294" r="5" fill="#66bb6a"/></g>')
    s.append(rider(420, 455, 2.1, "#fdd835", skin=SKIN[2], hair="short", hc="#3e2723", shirt="#1e88e5", pants="#263238", helmet="#43a047"))
    s.append(person(780, 392, 1.35, SKIN[4], hair="curly", hc="#1b1b1b", shirt="#8e24aa", pants="#455a64", pose="walk", flip=True))
    return "".join(s)

def bicicleta_campo():
    s = [sky("#ffcc80", "#fff3e0"), sun(820, 120, 50), cloud(300, 90), hills(330), ground(360, "#9ccc65", "#8bc34a")]
    s.append('<path d="M380 360 L580 360 L960 540 L0 540 Z" fill="#d7b98e"/>')
    s.append(fence(400, 0, 300, "#fff3e0"))
    s.append(fence(400, 700, 960, "#fff3e0"))
    s += [tree(100, 330, .9, "#689f38"), tree(870, 330, 1, "#7cb342")]
    s.append(rider(470, 500, 2.0, "#ec407a", basket=True, skin=SKIN[0], hair="long", hc="#f9a825", shirt="#fff176", pants="#8e24aa", dress=True))
    s += [flower(80, 480, "#e91e63"), flower(110, 500, "#ffeb3b"), flower(150, 470, "#ab47bc"), flower(840, 490, "#ff7043"), flower(880, 470, "#e91e63"), grass_tufts(20, 400, 540, 7)]
    s.append('<path d="M640 180 q10 -10 20 0 q10 -10 20 0" stroke="#555" stroke-width="2.5" fill="none"/><path d="M560 150 q8 -8 16 0 q8 -8 16 0" stroke="#555" stroke-width="2.5" fill="none"/>')
    return "".join(s)

def bola_futebol():
    s = [sky(), cloud(150, 80), cloud(600, 60, .8), sun(860, 80, 35)]
    s.append('<rect x="0" y="230" width="960" height="40" fill="#cfd8dc"/>')
    for x in range(0, 960, 24):
        s.append(f'<circle cx="{x+12}" cy="242" r="7" fill="{["#e53935","#1e88e5","#fdd835","#43a047"][x//24%4]}"/>')
    s.append('<rect x="0" y="270" width="960" height="270" fill="#4caf50"/>')
    for i in range(0, 960, 120):
        s.append(f'<rect x="{i}" y="270" width="60" height="270" fill="#43a047"/>')
    s.append('<path d="M0 470 L960 470" stroke="#fff" stroke-width="5"/><path d="M640 270 L640 420 L960 420" stroke="#fff" stroke-width="5" fill="none"/>')
    gx, gy = 700, 400
    s.append(f'<g>')
    for i in range(0, 221, 20):
        s.append(f'<line x1="{gx+i}" y1="{gy-150}" x2="{gx+i}" y2="{gy}" stroke="#fff" stroke-width="1.2" opacity=".8"/>')
    for j in range(0, 151, 20):
        s.append(f'<line x1="{gx}" y1="{gy-j}" x2="{gx+220}" y2="{gy-j}" stroke="#fff" stroke-width="1.2" opacity=".8"/>')
    s.append(f'<path d="M{gx} {gy} V{gy-150} H{gx+220} V{gy}" stroke="#fff" stroke-width="9" fill="none"/></g>')
    s.append(person(810, 400, 1.35, SKIN[3], hair="short", hc="#212121", shirt="#fdd835", pants="#212121", pose="arms_up", bare_legs=True))
    s.append(person(260, 500, 1.9, SKIN[1], hair="short", hc="#6d4c41", shirt="#e53935", pants="#fff", pose="kick", bare_legs=True))
    s.append(soccer_ball(260 + 28*1.9 + 22, 500 - 20*1.9 - 6, 15))
    s.append('<path d="M330 450 l-18 4 M332 438 l-20 -2 M330 462 l-16 10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    s.append(person(480, 470, 1.6, SKIN[4], hair="curly", hc="#111", shirt="#1e88e5", pants="#fff", pose="run", bare_legs=True))
    return "".join(s)

def bola_praia():
    s = [sky("#4fc3f7", "#e1f5fe"), sun(150, 90, 45), cloud(600, 80), cloud(820, 110, .7)]
    s.append('<rect x="0" y="250" width="960" height="120" fill="#039be5"/>')
    s.append('<path d="M0 300 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V370 H0Z" fill="#29b6f6"/>')
    s.append('<path d="M0 360 q40 -18 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V540 H0Z" fill="#ffe0a3"/>')
    s.append('<path d="M640 260 l40 0 l-10 14 l-24 0 z" fill="#fff"/><path d="M660 260 v-36 l16 30 z" fill="#ef5350"/>')
    s.append(umbrella(820, 480, 190, "#ff7043", "#fff"))
    s.append('<rect x="760" y="470" width="130" height="40" rx="6" fill="#4db6ac" transform="rotate(-4 820 490)"/>')
    s.append('<g transform="translate(130,480)"><path d="M-30 0 l10 -34 h40 l10 34 z" fill="#e53935"/><path d="M-22 -34 q22 -26 44 0" stroke="#e53935" stroke-width="5" fill="none"/></g>')
    s.append('<g transform="translate(70,500)"><path d="M0 0 h40 l-8 -26 h-24 z" fill="#ffb300"/></g>')
    s.append(person(300, 500, 1.8, SKIN[2], hair="pony", hc="#4e342e", shirt="#ec407a", pants="#ec407a", pose="arms_up", dress=False, bare_legs=True))
    s.append(person(600, 495, 1.8, SKIN[4], hair="short", hc="#111", shirt="#fdd835", pants="#1e88e5", pose="arms_up", bare_legs=True, flip=True))
    s.append(beach_ball(450, 220, 34))
    s.append('<path d="M405 250 q-20 20 -40 30 M495 250 q20 20 40 30" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" fill="none"/>')
    return "".join(s)

def bola_quintal():
    s = [sky(), cloud(300, 70), cloud(750, 90, .8), sun(880, 70, 32)]
    s.append(house(170, 330, 1.1))
    s.append(f'<rect x="0" y="330" width="{W}" height="210" fill="#7cc95a"/>')
    s.append(fence(345, 300, 960))
    s += [tree(870, 340, 1.0), bush(330, 345, .8), bush(60, 345, .7)]
    s.append(person(330, 500, 2.0, SKIN[1], hair="short", hc="#a1887f", shirt="#26a69a", pants="#3949ab", pose="wave"))
    s.append(ball(560, 210, 20))
    s.append('<path d="M390 290 Q460 190 535 205" stroke="#fff" stroke-width="3" stroke-dasharray="7 9" fill="none"/>')
    s.append(dog(640, 505, 1.5, c="#d7a15f"))
    s += [flower(860, 510, "#e91e63"), flower(890, 500, "#ffeb3b"), flower(920, 515, "#ab47bc"), grass_tufts(25, 360, 540, 4)]
    return "".join(s)

def mulher_jardim():
    s = [sky(), sun(120, 80, 38), cloud(500, 70), cloud(800, 100, .8)]
    s.append(house(800, 340, 1.0, "#fff9c4", "#6d4c41"))
    s.append(f'<rect x="0" y="340" width="{W}" height="200" fill="#7cc95a"/>')
    s.append(fence(355, 0, 660))
    s += [tree(90, 350, 1.0), bush(600, 360, .8)]
    s.append('<path d="M420 470 h420 l20 50 h-460 z" fill="#8d6e63"/>')
    cols = ["#e91e63", "#ffeb3b", "#ab47bc", "#ff7043", "#ec407a", "#7e57c2", "#fdd835", "#e53935"]
    for i, x in enumerate(range(440, 850, 50)):
        s.append(flower(x, 480, cols[i % 8], 1.6))
    can = ('<g transform="translate(30,-60)"><rect x="-6" y="-8" width="20" height="18" rx="3" fill="#43a047"/>'
           '<path d="M14 -4 l16 -10" stroke="#43a047" stroke-width="4"/><circle cx="31" cy="-15" r="3.5" fill="#2e7d32"/>'
           '<path d="M-4 -8 q8 -12 16 0" stroke="#2e7d32" stroke-width="2.5" fill="none"/></g>')
    s.append(person(330, 500, 2.2, SKIN[2], hair="long", hc="#4e342e", shirt="#ff8a65", pants="#5c6bc0", pose="reach", dress=True, extra=can))
    for i in range(7):
        s.append(f'<line x1="{410+i*7}" y1="{368+i*12}" x2="{414+i*7}" y2="{378+i*12}" stroke="#29b6f6" stroke-width="3" stroke-linecap="round"/>')
        s.append(f'<line x1="{426+i*8}" y1="{372+i*12}" x2="{430+i*8}" y2="{382+i*12}" stroke="#29b6f6" stroke-width="3" stroke-linecap="round"/>')
    s.append('<g transform="translate(560,240)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#ffca28"/><path d="M-2 -4 q-12 -14 -18 -2 q8 6 18 2 M2 -4 q12 -14 18 -2 q-8 6 -18 2" fill="#fff" opacity=".9"/></g>')
    return "".join(s)

def mulher_cozinha():
    s = [f'<rect width="{W}" height="{H}" fill="#fff3e0"/>']
    for x in range(0, W, 40):
        for y in range(230, 380, 40):
            s.append(f'<rect x="{x}" y="{y}" width="40" height="40" fill="{"#e1f5fe" if (x//40+y//40)%2 else "#fff"}" stroke="#cfd8dc"/>')
    s.append('<rect x="0" y="30" width="960" height="150" fill="#a1887f"/>')
    for x in range(20, 940, 160):
        s.append(f'<rect x="{x}" y="40" width="140" height="130" rx="6" fill="#bcaaa4" stroke="#8d6e63" stroke-width="3"/><circle cx="{x+120}" cy="{105}" r="5" fill="#6d4c41"/>')
    s.append('<rect x="80" y="200" width="200" height="150" fill="#b3e5fc" stroke="#fff" stroke-width="10"/><line x1="180" y1="200" x2="180" y2="350" stroke="#fff" stroke-width="6"/>'
             '<path d="M90 300 q40 -50 80 0 q40 -40 100 0 v50 h-180z" fill="#81c784"/><circle cx="240" cy="240" r="18" fill="#ffd54f"/>')
    s.append('<rect x="0" y="380" width="960" height="30" fill="#795548"/><rect x="0" y="410" width="960" height="130" fill="#a1887f"/>')
    for x in range(20, 940, 160):
        s.append(f'<rect x="{x}" y="425" width="140" height="105" rx="6" fill="#bcaaa4" stroke="#8d6e63" stroke-width="3"/><rect x="{x+55}" y="440" width="30" height="6" rx="3" fill="#6d4c41"/>')
    # fogão
    s.append('<rect x="560" y="375" width="220" height="165" fill="#eceff1" stroke="#90a4ae" stroke-width="3"/><rect x="580" y="430" width="180" height="90" rx="6" fill="#263238"/>'
             '<rect x="560" y="370" width="220" height="12" fill="#cfd8dc"/>')
    for x in range(590, 770, 40):
        s.append(f'<circle cx="{x}" cy="402" r="7" fill="#90a4ae"/>')
    s.append('<path d="M600 370 v-48 h120 v48 z" fill="#ef5350" stroke="#b71c1c" stroke-width="3"/><rect x="592" y="318" width="136" height="10" rx="4" fill="#c62828"/>'
             '<rect x="570" y="335" width="30" height="8" rx="4" fill="#b71c1c"/><rect x="720" y="335" width="30" height="8" rx="4" fill="#b71c1c"/>')
    for x in (630, 660, 690):
        s.append(f'<path d="M{x} 300 q-12 -18 0 -36 q12 -18 0 -36" stroke="#cfd8dc" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>')
    # frigideira e tábua
    s.append('<ellipse cx="160" cy="378" rx="60" ry="8" fill="#a1887f"/><rect x="100" y="362" width="120" height="16" rx="4" fill="#d7a86e"/>'
             '<circle cx="130" cy="358" r="9" fill="#e53935"/><circle cx="150" cy="356" r="8" fill="#e53935"/><path d="M170 362 l30 -14 l4 8 z" fill="#ff8f00"/>')
    apron = '<path d="M-9 -66 h18 v34 q-9 4 -18 0 z" fill="#fff" opacity=".95"/><path d="M-9 -66 l-3 -10 M9 -66 l3 -10" stroke="#fff" stroke-width="2"/>'
    spoon = '<line x1="29" y1="-62" x2="40" y2="-40" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/>'
    s.append(person(470, 525, 2.3, SKIN[3], hair="bun", hc="#212121", shirt="#7e57c2", pants="#37474f", pose="reach", extra=apron + spoon))
    return "".join(s)

def mulher_parque():
    s = [sky(), cloud(200, 80), cloud(640, 60, 1.1), sun(860, 90, 36), hills(320), ground(340)]
    s += [tree(110, 370, 1.4), tree(830, 360, 1.3), pine(700, 345, .8), tree(320, 345, .7)]
    s.append('<path d="M0 520 C300 470 600 480 960 450 L960 500 C600 520 300 530 0 560 Z" fill="#e0d6c8"/>')
    s.append(bench(480, 470, 1.6))
    book = '<g><rect x="-13" y="-70" width="13" height="17" fill="#1e88e5" stroke="#0d47a1"/><rect x="0" y="-70" width="13" height="17" fill="#42a5f5" stroke="#0d47a1"/></g>'
    s.append(person(470, 470 - 44*1.6 + 45*1.9 - 6, 1.9, SKIN[0], hair="long", hc="#8d6e63", shirt="#26a69a", pants="#5d4037", pose="sit_read", extra=book))
    s.append('<g transform="translate(250,180)"><path d="M0 0 q10 -10 20 0 q10 -10 20 0" stroke="#555" stroke-width="2.5" fill="none"/></g>')
    s.append('<g transform="translate(680,470)"><ellipse cx="0" cy="-12" rx="14" ry="10" fill="#8d6e63"/><circle cx="12" cy="-22" r="7" fill="#8d6e63"/><path d="M18 -22 l7 2 l-7 2z" fill="#ffa000"/><circle cx="14" cy="-24" r="1.5" fill="#222"/></g>')
    s += [flower(60, 500, "#e91e63"), flower(90, 510, "#ffeb3b"), flower(900, 520, "#ab47bc"), grass_tufts(20, 350, 540, 9)]
    return "".join(s)

def piscina_fundo():
    s = [sky(), cloud(200, 70), cloud(700, 90, .9), sun(860, 70, 34)]
    s.append('<rect x="0" y="200" width="960" height="60" fill="#81c784"/>')
    s += [bush(x, 240, .9, "#43a047") for x in range(40, 960, 110)]
    s.append('<rect x="0" y="240" width="960" height="60" fill="#eceff1"/>')
    for x in range(0, 960, 30):
        s.append(f'<rect x="{x}" y="240" width="30" height="60" fill="none" stroke="#cfd8dc"/>')
    s.append('<rect x="0" y="292" width="960" height="12" fill="#26a69a"/>')
    s.append('<rect x="0" y="304" width="960" height="236" fill="#4fc3f7"/>')
    s.append(ripples(0, 330, 960, 530))
    return "".join(s)

def piscina_nadando():
    s = [piscina_fundo()]
    s.append('<g stroke="#b0bec5" stroke-width="6" fill="none"><path d="M120 300 v-80 q0 -20 20 -20"/><path d="M160 300 v-80 q0 -20 20 -20"/></g>'
             '<line x1="120" y1="320" x2="160" y2="320" stroke="#b0bec5" stroke-width="5"/><line x1="120" y1="350" x2="160" y2="350" stroke="#b0bec5" stroke-width="5"/>')
    s.append(swimmer(330, 400, 1.8, SKIN[1], ring="#ff7043", hair="pony", hc="#5d4037", shirt="#ec407a", pose="swim"))
    s.append(swimmer(640, 430, 1.9, SKIN[4], hair="curly", hc="#111", shirt=SKIN[4], pose="swim_up"))
    s.append(beach_ball(480, 470, 26))
    s.append('<ellipse cx="480" cy="494" rx="34" ry="6" fill="none" stroke="#e1f5fe" stroke-width="3"/>')
    s.append('<g transform="translate(820,500)"><ellipse cx="0" cy="0" rx="60" ry="16" fill="#ffeb3b" stroke="#f9a825" stroke-width="3"/><circle cx="40" cy="-22" r="14" fill="#ffeb3b" stroke="#f9a825" stroke-width="3"/><path d="M52 -22 l12 4 l-12 4z" fill="#ff7043"/><circle cx="44" cy="-26" r="2.5" fill="#222"/></g>')
    return "".join(s)

def piscina_pulando():
    s = [piscina_fundo()]
    s.append('<rect x="20" y="230" width="60" height="80" fill="#90a4ae"/><rect x="20" y="222" width="250" height="16" rx="4" fill="#1e88e5"/>')
    s.append(person(470, 350, 1.9, SKIN[2], hair="short", hc="#3e2723", shirt=SKIN[2], pants="#e53935", pose="jump", bare_legs=True))
    s.append('<path d="M300 230 q80 -40 130 -10" stroke="#fff" stroke-width="3" stroke-dasharray="7 9" fill="none"/>')
    for a in range(-80, 81, 20):
        x = 470 + 70*math.sin(math.radians(a))
        y = 480 - 50*math.cos(math.radians(a))
        s.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="9" ry="14" fill="#e1f5fe" transform="rotate({a} {x:.0f} {y:.0f})"/>')
    s.append('<ellipse cx="470" cy="490" rx="110" ry="22" fill="none" stroke="#e1f5fe" stroke-width="5"/><ellipse cx="470" cy="490" rx="160" ry="34" fill="none" stroke="#b3e5fc" stroke-width="4"/>')
    s.append(person(820, 290, 1.4, SKIN[0], hair="long", hc="#f9a825", shirt="#ab47bc", pants="#ab47bc", pose="wave", bare_legs=True))
    return "".join(s)

def piscina_borda():
    s = [sky(), sun(120, 80, 38), cloud(460, 70), cloud(780, 100, .8)]
    s.append('<rect x="0" y="200" width="960" height="60" fill="#81c784"/>')
    s.append('<g transform="translate(860,260)"><rect x="-8" y="-200" width="16" height="200" fill="#8d6e63" transform="rotate(6)"/>'
             '<path d="M10 -200 q-60 -20 -110 20 q50 -40 110 -20 q-30 -50 -90 -60 q60 0 90 60 q20 -60 80 -70 q-50 20 -80 70 q60 -10 110 30 q-60 -30 -110 -30 z" fill="#2e7d32"/></g>')
    s.append('<rect x="0" y="250" width="960" height="140" fill="#eceff1"/>')
    for x in range(0, 960, 40):
        s.append(f'<rect x="{x}" y="250" width="40" height="140" fill="none" stroke="#cfd8dc"/>')
    s.append('<rect x="0" y="382" width="960" height="14" fill="#26a69a"/><rect x="0" y="396" width="960" height="144" fill="#4fc3f7"/>')
    s.append(ripples(0, 420, 960, 530, 10, 8))
    s.append(umbrella(250, 360, 190, "#1e88e5", "#fff"))
    # espreguiçadeira
    s.append('<g><polygon points="300,330 520,330 520,345 300,345" fill="#ffb74d"/><polygon points="300,330 330,330 290,250 262,256" fill="#ffb74d"/>'
             '<line x1="310" y1="345" x2="305" y2="372" stroke="#8d6e63" stroke-width="5"/><line x1="510" y1="345" x2="515" y2="372" stroke="#8d6e63" stroke-width="5"/></g>')
    s.append(person(380, 330 + 45*1.7 - 2, 1.7, SKIN[3], hair="long", hc="#212121", shirt="#e91e63", pants="#e91e63", pose="sit", glasses=True, bare_legs=True))
    s.append('<g transform="translate(560,372)"><rect x="-22" y="-40" width="44" height="40" rx="4" fill="#fff" stroke="#bdbdbd"/>'
             '<path d="M-8 -40 l3 -26 h10 l3 26 z" fill="#ffcc80" opacity=".9"/><line x1="2" y1="-66" x2="8" y2="-82" stroke="#e53935" stroke-width="2.5"/></g>')
    # criança sentada na borda com pés na água
    s.append(person(730, 390 + 45*1.4 - 6, 1.4, SKIN[1], hair="short", hc="#6d4c41", shirt="#fdd835", pants="#1e88e5", pose="sit", bare_legs=True))
    s.append('<rect x="690" y="410" width="80" height="40" fill="#4fc3f7"/><ellipse cx="730" cy="412" rx="40" ry="6" fill="none" stroke="#e1f5fe" stroke-width="3"/>')
    s.append('<rect x="600" y="330" width="80" height="40" rx="6" fill="#ef5350" transform="rotate(-6 640 350)"/>')
    return "".join(s)

def criancas_parquinho():
    s = [sky(), sun(100, 80, 36), cloud(420, 80), cloud(780, 60, .9), ground(330, "#8bc34a", "#7cb342")]
    s.append('<ellipse cx="300" cy="480" rx="240" ry="40" fill="#e6c79c"/><ellipse cx="700" cy="480" rx="220" ry="40" fill="#e6c79c"/>')
    s += [tree(60, 340, 1.0), tree(910, 340, 1.1)]
    # escorregador
    s.append('<g><rect x="140" y="230" width="10" height="250" fill="#1e88e5"/><rect x="190" y="230" width="10" height="250" fill="#1e88e5"/>')
    for y in range(260, 480, 32):
        s.append(f'<rect x="140" y="{y}" width="60" height="7" fill="#1e88e5"/>')
    s.append('<rect x="130" y="222" width="90" height="14" rx="4" fill="#e53935"/>'
             '<path d="M215 225 L395 465 L420 465 L238 225 Z" fill="#fdd835" stroke="#f9a825" stroke-width="3"/></g>')
    s.append(person(300, 330 + 45*1.4 - 4, 1.4, SKIN[2], hair="pony", hc="#4e342e", shirt="#ab47bc", pants="#3949ab", pose="sit_up"))
    # balanço
    s.append('<g stroke="#e53935" stroke-width="10" stroke-linecap="round"><line x1="560" y1="180" x2="520" y2="480"/><line x1="560" y1="180" x2="600" y2="480"/>'
             '<line x1="860" y1="180" x2="820" y2="480"/><line x1="860" y1="180" x2="900" y2="480"/><line x1="560" y1="180" x2="860" y2="180"/></g>')
    s.append('<line x1="682" y1="184" x2="682" y2="380" stroke="#757575" stroke-width="3"/><line x1="738" y1="184" x2="738" y2="380" stroke="#757575" stroke-width="3"/>'
             '<rect x="672" y="378" width="76" height="10" rx="4" fill="#5d4037"/>')
    s.append(person(710, 378 + 45*1.55 - 2, 1.55, SKIN[4], hair="curly", hc="#111", shirt="#ff7043", pants="#00897b", pose="swing"))
    s.append(person(470, 520, 1.5, SKIN[0], hair="short", hc="#f9a825", shirt="#43a047", pants="#1565c0", pose="run"))
    return "".join(s)

def criancas_sala():
    s = [f'<rect width="{W}" height="{H}" fill="#fff8e1"/><rect x="0" y="330" width="960" height="210" fill="#d7ccc8"/>']
    s.append('<rect x="250" y="40" width="460" height="230" rx="6" fill="#2e7d32" stroke="#8d6e63" stroke-width="12"/>')
    s.append('<g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"><circle cx="330" cy="110" r="28"/>'
             '<path d="M330 66 v-12 M330 154 v12 M286 110 h-12 M374 110 h12"/><path d="M450 220 v-70 l50 -40 l50 40 v70 z"/>'
             '<rect x="485" y="180" width="30" height="40"/><path d="M590 230 q30 -60 60 0 M600 180 q20 -10 40 0"/></g>')
    s.append('<rect x="40" y="70" width="160" height="150" fill="#b3e5fc" stroke="#fff" stroke-width="10"/><line x1="120" y1="70" x2="120" y2="220" stroke="#fff" stroke-width="6"/>')
    s.append('<g transform="translate(790,60)"><rect x="0" y="0" width="140" height="200" fill="#a1887f"/>')
    for j, y in enumerate((60, 120, 180)):
        s.append(f'<rect x="0" y="{y}" width="140" height="8" fill="#6d4c41"/>')
        for i in range(5):
            s.append(f'<rect x="{10+i*24}" y="{y-40}" width="18" height="40" fill="{["#e53935","#1e88e5","#fdd835","#43a047","#ab47bc"][(i+j)%5]}"/>')
    s.append('</g>')
    kids = [(260, SKIN[1], "pony", "#5d4037", "#ec407a"), (480, SKIN[4], "curly", "#111", "#1e88e5"), (700, SKIN[2], "short", "#3e2723", "#fdd835")]
    for x, sk, hr, hc, sh in kids:
        s.append(person(x, 430 + 52*2.0, 2.0, sk, hair=hr, hc=hc, shirt=sh, pants="#455a64", pose="sit_table"))
    s.append('<polygon points="120,400 840,400 900,460 60,460" fill="#ffcc80" stroke="#c77700" stroke-width="3"/><rect x="60" y="460" width="840" height="18" fill="#e0a85a"/>'
             '<rect x="90" y="478" width="16" height="62" fill="#8d6e63"/><rect x="854" y="478" width="16" height="62" fill="#8d6e63"/>')
    for x, c in ((260, "#e53935"), (480, "#43a047"), (700, "#1e88e5")):
        s.append(f'<polygon points="{x-45},{438} {x+45},{438} {x+52},{472} {x-52},{472}" fill="#fff" stroke="#bdbdbd"/>'
                 f'<path d="M{x-28} 462 q14 -22 28 0 t28 0" stroke="{c}" stroke-width="4" fill="none"/><circle cx="{x+22}" cy="450" r="7" fill="#fdd835"/>'
                 f'<rect x="{x+56}" y="455" width="30" height="6" rx="2" fill="{c}" transform="rotate(-20 {x+70} 458)"/>')
    return "".join(s)

def criancas_pipa():
    s = [sky("#64b5f6", "#e3f2fd"), cloud(150, 90), cloud(520, 60, .8), cloud(800, 120, .9), hills(340), ground(370, "#9ccc65", "#8bc34a")]
    s += [tree(60, 380, .9), pine(900, 380, .9)]
    k = [(250, 500, 1.9, SKIN[3], "short", "#212121", "#e53935", "wave", False, (380, 110), "#fdd835", "#e53935"),
         (520, 470, 1.6, SKIN[0], "long", "#f9a825", "#7e57c2", "wave", False, (640, 150), "#29b6f6", "#ab47bc"),
         (760, 510, 1.8, SKIN[2], "pony", "#4e342e", "#26a69a", "run", False, (880, 90), "#ff7043", "#43a047")]
    for x, y, sc, sk, hr, hc, sh, pose, fl, kp, c1, c2 in k:
        hx, hy = hand(x, y, sc, pose)
        s.append(f'<path d="M{hx:.0f} {hy:.0f} Q{(hx+kp[0])/2:.0f} {(hy+kp[1])/2+60:.0f} {kp[0]} {kp[1]+40}" stroke="#616161" stroke-width="1.8" fill="none"/>')
        s.append(kite(kp[0], kp[1], c1, c2, .9))
        s.append(person(x, y, sc, sk, hair=hr, hc=hc, shirt=sh, pants="#37474f", pose=pose, dress=(hr == "long")))
    s += [flower(80, 500, "#e91e63"), flower(110, 515, "#ffeb3b"), flower(420, 520, "#ab47bc"), grass_tufts(25, 380, 540, 11)]
    return "".join(s)

CENAS = [bicicleta_parque, bicicleta_cidade, bicicleta_campo,
         bola_futebol, bola_praia, bola_quintal,
         mulher_jardim, mulher_cozinha, mulher_parque,
         piscina_nadando, piscina_pulando, piscina_borda,
         criancas_parquinho, criancas_sala, criancas_pipa]

CSS = """@page { size: 1280px 720px; margin: 0; } * { margin:0; padding:0; }
.slide { width:1280px; height:720px; overflow:hidden; page-break-after: always; background:#fff; }
.slide svg { width:1280px; height:720px; display:block; }"""

def main():
    pages = "".join(f'<section class="slide"><svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">{f()}</svg></section>' for f in CENAS)
    (OUT / "material.html").write_text(f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{pages}</body></html>', encoding="utf-8")

if __name__ == "__main__":
    main()
