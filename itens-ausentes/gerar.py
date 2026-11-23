# Gera o material "O que está faltando?" (HTML com desenhos em SVG) para conversão em PDF.
import math, pathlib

OUT = pathlib.Path(__file__).parent

# ---------------- GELADEIRA ----------------
def geladeira(falta):
    s = []
    s.append('<ellipse cx="300" cy="420" rx="150" ry="10" fill="#000" opacity=".12"/>')
    # pés
    s.append('<rect x="218" y="404" width="22" height="16" rx="4" fill="#5a6b7a"/>')
    s.append('<rect x="360" y="404" width="22" height="16" rx="4" fill="#5a6b7a"/>')
    # corpo
    s.append('<rect x="200" y="30" width="200" height="380" rx="18" fill="#cfd9e2" stroke="#4a5866" stroke-width="5"/>')
    # porta do congelador
    s.append('<rect x="209" y="39" width="182" height="110" rx="10" fill="#eef3f7" stroke="#4a5866" stroke-width="3"/>')
    if falta != "puxador":
        s.append('<rect x="364" y="66" width="12" height="56" rx="6" fill="#7d8c99" stroke="#4a5866" stroke-width="2"/>')

    def interior(com_prateleira_meio=True):
        r = []
        r.append('<rect x="209" y="157" width="182" height="245" rx="8" fill="#e3f4ff" stroke="#4a5866" stroke-width="3"/>')
        r.append('<rect x="214" y="160" width="172" height="8" fill="#fff9c4" opacity=".9"/>')  # luz
        # prateleiras
        for y in (215, 275, 335):
            if y == 275 and not com_prateleira_meio:
                # apenas os suportes, sem a prateleira
                r.append('<rect x="211" y="271" width="10" height="7" rx="2" fill="#7d8c99"/>')
                r.append('<rect x="379" y="271" width="10" height="7" rx="2" fill="#7d8c99"/>')
                continue
            r.append(f'<rect x="211" y="{y}" width="178" height="7" rx="2" fill="#b8dcf0" stroke="#5a8aa6" stroke-width="2"/>')
        # compartimento 1 (apoia em 215)
        r.append('<rect x="225" y="178" width="22" height="37" rx="4" fill="#ffffff" stroke="#555" stroke-width="2"/>'
                 '<rect x="225" y="192" width="22" height="10" fill="#4fa3e0"/>')  # leite
        r.append('<circle cx="275" cy="201" r="13" fill="#e53935" stroke="#9b1f1c" stroke-width="2"/>'
                 '<path d="M275 188 q4 -8 10 -6" stroke="#2e7d32" stroke-width="3" fill="none"/>')  # maçã
        r.append('<path d="M310 215 l40 0 l-6 -20 l-28 0 z" fill="#ffd54f" stroke="#b28704" stroke-width="2"/>')  # queijo
        if com_prateleira_meio:
            # compartimento 2 (apoia em 275)
            r.append('<rect x="235" y="236" width="14" height="39" rx="5" fill="#66bb6a" stroke="#2e7d32" stroke-width="2"/>'
                     '<rect x="238" y="229" width="8" height="8" fill="#2e7d32"/>')  # garrafa
            r.append('<rect x="275" y="255" width="50" height="20" rx="4" fill="#ffcc80" stroke="#c77700" stroke-width="2"/>')  # pote
            r.append('<circle cx="350" cy="263" r="11" fill="#ff9800" stroke="#c66900" stroke-width="2"/>')  # laranja
        # compartimento 3 (apoia em 335)
        r.append('<ellipse cx="250" cy="327" rx="22" ry="8" fill="#fff" stroke="#999" stroke-width="2"/>'
                 '<ellipse cx="243" cy="322" rx="7" ry="5" fill="#fff8e1" stroke="#c9a227" stroke-width="1.5"/>'
                 '<ellipse cx="257" cy="322" rx="7" ry="5" fill="#fff8e1" stroke="#c9a227" stroke-width="1.5"/>')  # ovos
        r.append('<rect x="300" y="300" width="20" height="35" rx="6" fill="#ab47bc" stroke="#6a1b9a" stroke-width="2"/>')  # suco
        r.append('<rect x="335" y="312" width="35" height="23" rx="4" fill="#fff" stroke="#888" stroke-width="2"/>')
        # gaveta de legumes
        r.append('<rect x="216" y="350" width="168" height="46" rx="6" fill="#c8e6c9" stroke="#2e7d32" stroke-width="2.5" opacity=".95"/>')
        r.append('<circle cx="245" cy="372" r="11" fill="#ef5350"/><circle cx="268" cy="375" r="10" fill="#ef5350"/>'
                 '<path d="M300 385 l35 -20 l6 8 z" fill="#ff8f00"/><circle cx="360" cy="372" r="13" fill="#7cb342"/>')
        return "".join(r)

    if falta == "porta":
        s.append(interior(True))
        # dobradiças sem porta
        s.append('<rect x="201" y="170" width="9" height="16" rx="2" fill="#7d8c99"/>')
        s.append('<rect x="201" y="374" width="9" height="16" rx="2" fill="#7d8c99"/>')
    elif falta == "prateleira":
        s.append(interior(False))
        # porta aberta para a direita
        s.append('<polygon points="398,157 478,140 478,420 398,402" fill="#eef3f7" stroke="#4a5866" stroke-width="3"/>')
        for y in (205, 270, 335):
            s.append(f'<polygon points="404,{y} 472,{y-12} 472,{y+2} 404,{y+14}" fill="#b8dcf0" stroke="#5a8aa6" stroke-width="2"/>')
        s.append('<rect x="415" y="182" width="10" height="24" rx="3" fill="#ef9a9a"/><rect x="440" y="176" width="10" height="26" rx="3" fill="#90caf9"/>')
    else:
        s.append('<rect x="209" y="157" width="182" height="245" rx="10" fill="#eef3f7" stroke="#4a5866" stroke-width="3"/>')
        s.append('<rect x="364" y="180" width="12" height="90" rx="6" fill="#7d8c99" stroke="#4a5866" stroke-width="2"/>')
    return "".join(s)

# ---------------- CADEIRA ----------------
def cadeira(falta):
    W, D, L = "#c8874a", "#8d5524", "#a86b35"
    s = ['<ellipse cx="300" cy="415" rx="170" ry="12" fill="#000" opacity=".12"/>']
    # pernas traseiras / montantes do encosto (atrás do assento)
    top = 95 if falta != "encosto" else 236
    for x in (222, 364):
        s.append(f'<rect x="{x}" y="{top}" width="14" height="{385-top}" rx="4" fill="{L}" stroke="{D}" stroke-width="3"/>')
    if falta != "encosto":
        s.append(f'<rect x="210" y="78" width="180" height="38" rx="10" fill="{W}" stroke="{D}" stroke-width="3"/>')
        s.append(f'<rect x="230" y="145" width="140" height="16" rx="5" fill="{W}" stroke="{D}" stroke-width="3"/>')
        s.append(f'<rect x="230" y="185" width="140" height="16" rx="5" fill="{W}" stroke="{D}" stroke-width="3"/>')
    # pernas da frente
    pernas = [(186, True), (400, falta != "perna")]
    for x, mostra in pernas:
        if mostra:
            s.append(f'<rect x="{x}" y="298" width="16" height="114" rx="4" fill="{W}" stroke="{D}" stroke-width="3"/>')
    if falta != "assento":
        s.append(f'<polygon points="215,238 385,238 425,290 175,290" fill="#e0a468" stroke="{D}" stroke-width="3" stroke-linejoin="round"/>')
        s.append(f'<rect x="175" y="290" width="250" height="16" rx="3" fill="{W}" stroke="{D}" stroke-width="3"/>')
    return "".join(s)

# ---------------- TECLADO ----------------
def teclado(falta):
    s = ['<ellipse cx="300" cy="345" rx="250" ry="12" fill="#000" opacity=".12"/>']
    s.append('<rect x="40" y="105" width="520" height="230" rx="18" fill="#c3cad3" stroke="#56606b" stroke-width="4"/>')
    def tecla(x, y, w, txt, ausente=False, fs=20):
        if ausente:
            return (f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="6" fill="#3a4048"/>'
                    f'<rect x="{x+6}" y="{y+8}" width="{w-12}" height="22" rx="3" fill="#24282e"/>'
                    f'<circle cx="{x+w/2}" cy="{y+19}" r="4" fill="#555c66"/>')
        return (f'<rect x="{x}" y="{y+3}" width="{w}" height="38" rx="6" fill="#8e98a4"/>'
                f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="6" fill="#fbfcfd" stroke="#7a8592" stroke-width="2"/>'
                f'<text x="{x+w/2}" y="{y+26}" font-size="{fs}" text-anchor="middle" font-weight="700" fill="#2d333a">{txt}</text>')
    y = 122
    for i, c in enumerate("QWERTYUIOP"):
        s.append(tecla(60 + i*44, y, 38, c, ausente=(falta == "letra" and c == "R")))
    s.append(tecla(500, y, 50, "⌫"))
    y = 170
    for i, c in enumerate("ASDFGHJKL"):
        s.append(tecla(72 + i*44, y, 38, c))
    s.append(tecla(468, y, 82, "Enter", ausente=(falta == "enter"), fs=16))
    y = 218
    s.append(tecla(60, y, 56, "⇧"))
    for i, c in enumerate("ZXCVBNM,."):
        s.append(tecla(122 + i*44, y, 38, c))
    s.append(tecla(518, y, 32, "?", fs=16))
    y = 266
    s.append(tecla(60, y, 56, "Ctrl", fs=15))
    s.append(tecla(122, y, 50, "Alt", fs=15))
    s.append(tecla(178, y, 248, "", ausente=(falta == "espaco")))
    s.append(tecla(432, y, 50, "Alt", fs=15))
    s.append(tecla(488, y, 62, "Ctrl", fs=15))
    return "".join(s)

# ---------------- RELÓGIO ----------------
def relogio(falta_num):
    cx, cy = 300, 220
    s = ['<ellipse cx="300" cy="420" rx="140" ry="10" fill="#000" opacity=".12"/>']
    s.append(f'<circle cx="{cx}" cy="{cy}" r="190" fill="#ef5350" stroke="#b71c1c" stroke-width="5"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="170" fill="#fffdf5" stroke="#b71c1c" stroke-width="3"/>')
    for m in range(60):
        a = math.radians(m*6)
        r1 = 158 if m % 5 else 150
        x1, y1 = cx + r1*math.sin(a), cy - r1*math.cos(a)
        x2, y2 = cx + 166*math.sin(a), cy - 166*math.cos(a)
        s.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#444" stroke-width="{4 if m%5==0 else 1.5}"/>')
    for n in range(1, 13):
        if n == falta_num:
            continue
        a = math.radians(n*30)
        x, y = cx + 124*math.sin(a), cy - 124*math.cos(a)
        s.append(f'<text x="{x:.1f}" y="{y+13:.1f}" font-size="38" font-weight="800" text-anchor="middle" fill="#1e2a38">{n}</text>')
    # ponteiros (10:10)
    def ponteiro(ang, comp, larg, cor):
        a = math.radians(ang)
        return f'<line x1="{cx}" y1="{cy}" x2="{cx+comp*math.sin(a):.1f}" y2="{cy-comp*math.cos(a):.1f}" stroke="{cor}" stroke-width="{larg}" stroke-linecap="round"/>'
    s.append(ponteiro(305, 75, 11, "#1e2a38"))
    s.append(ponteiro(60, 110, 7, "#1e2a38"))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="10" fill="#b71c1c"/>')
    return "".join(s)

# ---------------- ÁRVORE ----------------
GALHOS = {
    "esq_baixo": ((292, 320), (130, 262), (112, 252), 42),
    "dir_baixo": ((308, 305), (470, 250), (488, 240), 42),
    "esq_alto":  ((294, 255), (180, 140), (165, 122), 40),
    "dir_alto":  ((306, 245), (420, 130), (435, 112), 40),
    "topo":      ((300, 215), (300, 75),  (300, 58),  40),
}
def arvore(falta):
    s = ['<ellipse cx="300" cy="420" rx="200" ry="14" fill="#7cb342" opacity=".55"/>']
    s.append('<path d="M270 425 Q285 330 290 200 L310 200 Q315 330 330 425 Z" fill="#8d5524" stroke="#5d3714" stroke-width="3"/>')
    for nome, (a, b, _, _) in GALHOS.items():
        if nome == falta:
            continue
        s.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#5d3714" stroke-width="20" stroke-linecap="round"/>')
        s.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#8d5524" stroke-width="14" stroke-linecap="round"/>')
    for nome, (_, _, c, r) in GALHOS.items():
        x, y = c
        for dx, dy, rr in ((0, 0, r), (-r*.6, r*.25, r*.7), (r*.6, r*.25, r*.7), (0, -r*.45, r*.7)):
            s.append(f'<circle cx="{x+dx:.1f}" cy="{y+dy:.1f}" r="{rr:.1f}" fill="#43a047" stroke="#2e7d32" stroke-width="3"/>')
        for dx, dy, rr in ((-r*.3, -r*.2, r*.45), (r*.3, r*.1, r*.4)):
            s.append(f'<circle cx="{x+dx:.1f}" cy="{y+dy:.1f}" r="{rr:.1f}" fill="#66bb6a"/>')
        s.append(f'<circle cx="{x+r*.35:.1f}" cy="{y-r*.3:.1f}" r="7" fill="#e53935"/>')
    return "".join(s)

# ---------------- MONTAGEM ----------------
ITENS = [
    ("Geladeira", "#4fa3e0", [(geladeira("puxador"), "o puxador da porta de cima (congelador)"),
                              (geladeira("porta"), "a porta de baixo"),
                              (geladeira("prateleira"), "uma prateleira (a do meio)")]),
    ("Cadeira", "#ef8f3a", [(cadeira("perna"), "uma perna da frente"),
                            (cadeira("encosto"), "o encosto"),
                            (cadeira("assento"), "o assento")]),
    ("Teclado", "#7e57c2", [(teclado("letra"), "a tecla da letra R"),
                            (teclado("espaco"), "a barra de espaço"),
                            (teclado("enter"), "a tecla Enter")]),
    ("Relógio", "#e53935", [(relogio(3), "o número 3"),
                            (relogio(8), "o número 8"),
                            (relogio(11), "o número 11")]),
    ("Árvore", "#43a047", [(arvore("esq_baixo"), "o galho de baixo, à esquerda"),
                           (arvore("dir_alto"), "o galho de cima, à direita"),
                           (arvore("topo"), "o galho do topo")]),
]

CSS = """
@page { size: 1280px 720px; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'DejaVu Sans', 'Liberation Sans', sans-serif; background: #fff; }
.slide { width: 1280px; height: 720px; position: relative; overflow: hidden; page-break-after: always;
         background: #fff8ec; display: flex; flex-direction: column; align-items: center; }
.top { width: 100%; height: 96px; display: flex; align-items: center; justify-content: space-between; padding: 0 48px; color: #fff; }
.top h1 { font-size: 46px; font-weight: 800; letter-spacing: .5px; }
.tag { background: rgba(255,255,255,.25); border-radius: 40px; padding: 10px 26px; font-size: 26px; font-weight: 700; }
.card { margin-top: 22px; width: 860px; height: 500px; background: #fff; border-radius: 28px; border: 5px solid; display:flex; align-items:center; justify-content:center; }
.card svg { width: 760px; height: 470px; }
.ans { position: absolute; bottom: 26px; right: 48px; font-size: 22px; color: #6b5a44; }
.dots { position: absolute; bottom: 30px; left: 48px; display: flex; gap: 10px; }
.dots span { width: 18px; height: 18px; border-radius: 50%; border: 3px solid; }
.cover { justify-content: center; text-align: center; gap: 24px; background: linear-gradient(135deg,#fff3d6,#e3f2fd); }
.cover h1 { font-size: 78px; color: #2d3a4a; }
.cover p { font-size: 30px; color: #4a5866; max-width: 900px; line-height: 1.4; }
.chips { display:flex; gap: 16px; margin-top: 16px; }
.chips span { color:#fff; font-weight:700; font-size: 24px; padding: 10px 22px; border-radius: 30px; }
.gab { background: #f4f6f8; padding: 28px 60px; align-items: stretch; }
.gab h1 { font-size: 38px; color:#2d3a4a; margin-bottom: 14px; }
.gab table { width: 100%; border-collapse: collapse; font-size: 19px; }
.gab td { padding: 5px 14px; border-bottom: 1px solid #d5dbe1; color:#2d3a4a; }
.gab td.n { width: 110px; white-space: nowrap; font-weight: 700; color:#6b7785; }
.gab td.i { width: 200px; font-weight: 700; }
"""

def main():
    pages = []
    chips = "".join(f'<span style="background:{c}">{n}</span>' for n, c, _ in ITENS)
    pages.append(f'<section class="slide cover"><h1>O que está faltando?</h1>'
                 f'<p>Observe cada imagem com atenção e descubra a parte que está faltando no objeto.</p>'
                 f'<div class="chips">{chips}</div></section>')
    gab, n = [], 1
    for nome, cor, imgs in ITENS:
        for i, (svg, resp) in enumerate(imgs):
            n += 1
            dots = "".join(f'<span style="border-color:{cor};background:{cor if j==i else "transparent"}"></span>' for j in range(3))
            pages.append(
                f'<section class="slide"><div class="top" style="background:{cor}"><h1>O que está faltando?</h1>'
                f'<div class="tag">{nome} • {i+1}/3</div></div>'
                f'<div class="card" style="border-color:{cor}"><svg viewBox="0 0 600 440" xmlns="http://www.w3.org/2000/svg">{svg}</svg></div>'
                f'<div class="dots">{dots}</div>'
                f'<div class="ans">Resposta: ______________________</div></section>')
            gab.append(f'<tr><td class="n">Slide {n}</td><td class="i">{nome} {i+1}</td><td>Falta {resp}</td></tr>')
    pages.append('<section class="slide gab"><h1>Gabarito (para o adulto)</h1><table>' + "".join(gab) + '</table></section>')
    html = f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
    (OUT / "material.html").write_text(html, encoding="utf-8")

if __name__ == "__main__":
    main()
