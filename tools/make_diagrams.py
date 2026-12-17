"""
Write the site's diagrams as theme-aware SVG (colours come from the site's CSS classes):

    python tools/make_diagrams.py
"""

from __future__ import annotations

import math
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "docs" / "assets" / "diagrams"

# %% drawing primitives


def defs(prefix: str) -> str:
    return f"""<defs>
<marker id="{prefix}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="arrowhead"/></marker>
</defs>"""


def text(x, y, content, size=13, anchor="start", css="", weight="normal", family=""):
    css_attribute = f' class="{css}"' if css else ""
    font = f' font-family="{family}"' if family else ""
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}"{css_attribute}{font}>{content}</text>'


def box(x, y, width, height, css="box", radius=10, style=""):
    style_attribute = f' style="{style}"' if style else ""
    return f'<rect class="{css}" x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}"{style_attribute}/>'


def line(prefix, a, b, arrow=True, css="edge", style="", gap_start=0.0, gap_end=0.0):
    (x1, y1), (x2, y2) = a, b
    length = math.hypot(x2 - x1, y2 - y1) or 1
    ux, uy = (x2 - x1) / length, (y2 - y1) / length
    sx, sy, ex, ey = x1 + ux * gap_start, y1 + uy * gap_start, x2 - ux * gap_end, y2 - uy * gap_end
    marker = f' marker-end="url(#{prefix}-arrow)"' if arrow else ""
    style_attribute = f' style="{style}"' if style else ""
    return f'<path class="{css}"{style_attribute} d="M{sx:.1f} {sy:.1f} L{ex:.1f} {ey:.1f}"{marker}/>'


def unit(x, y, symbol, radius=20, css="box-accent"):
    return f'<circle class="{css}" cx="{x}" cy="{y}" r="{radius}"/>' + text(x, y + 7, symbol, 20, "middle", weight="700")


def leaf_box(x, y, label, width=96, css="box"):
    return box(x - width / 2, y - 16, width, 32, css, 8) + text(x, y + 5, label, 12.5, "middle", family="JetBrains Mono, monospace")


def svg(width, height, label, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-label="{label}">\n' + "\n".join(body) + "\n</svg>\n"


# %% a circuit and its units


def circuit_example() -> str:
    p = "units"
    body = [defs(p)]
    root, mix = (330, 50), (200, 150)
    leaves = [(120, 260, "N(0, 1)"), (280, 260, "N(2, 1)"), (460, 160, "N(1, 2)")]
    body.append(line(p, root, mix, gap_start=22, gap_end=22))
    body.append(line(p, root, (leaves[2][0], leaves[2][1]), gap_start=22, gap_end=18))
    body.append(line(p, mix, (leaves[0][0], leaves[0][1]), gap_start=22, gap_end=18))
    body.append(line(p, mix, (leaves[1][0], leaves[1][1]), gap_start=22, gap_end=18))
    body.append(unit(*root, "×"))
    body.append(unit(*mix, "+"))
    for x, y, label in leaves:
        body.append(leaf_box(x, y, label))
    body.append(text(140, 205, "0.3", 13, css="muted"))
    body.append(text(250, 205, "0.7", 13, css="muted"))
    body.append(text(118, 296, "over x", 12, "middle", css="muted"))
    body.append(text(280, 296, "over x", 12, "middle", css="muted"))
    body.append(text(460, 196, "over y", 12, "middle", css="muted"))
    body.append(text(362, 46, "product: x and y independent", 12.5, css="muted"))
    body.append(text(232, 146, "sum: a mixture", 12.5, css="muted"))
    legend_x = 600
    body.append(text(legend_x, 60, "Three kinds of unit", 15, weight="800"))
    rows = [("+", "sum", "a weighted mixture of its children; weights sum to 1"), ("×", "product", "independent parts, multiplied"), ("N", "leaf", "a simple distribution over one variable")]
    for index, (symbol, name, meaning) in enumerate(rows):
        y = 100 + index * 62
        if symbol == "N":
            body.append(box(legend_x, y - 16, 40, 32, "box", 8) + text(legend_x + 20, y + 5, "N", 13, "middle", family="JetBrains Mono, monospace"))
        else:
            body.append(unit(legend_x + 20, y, symbol, 17))
        body.append(text(legend_x + 54, y - 2, name, 14, weight="700"))
        body.append(text(legend_x + 54, y + 17, meaning, 12, css="muted"))
    body.append(text(600, 290, "p(x, y) = [0.3·N(x; 0, 1) + 0.7·N(x; 2, 1)] · N(y; 1, 2)", 13, family="JetBrains Mono, monospace", css="accent-text"))
    return svg(1000, 310, "A probabilistic circuit: a product of a Gaussian mixture over x and a Gaussian over y", body)


# %% the three properties


def properties() -> str:
    p = "props"
    body = [defs(p)]
    panels = [
        ("Smoothness", "a sum's children cover the same variables", ("x", "x"), ("x", "y"), "+", "marginals, conditionals, moments"),
        ("Decomposability", "a product's children share no variable", ("x", "y"), ("x", "x"), "×", "marginals, conditionals, moments"),
        ("Determinism", "a sum's children never overlap in support", ("x < 0", "x ≥ 0"), ("x ∈ ℝ", "x ∈ ℝ"), "+", "the mode (most likely value)"),
    ]
    for index, (title, rule, good, bad, symbol, enables) in enumerate(panels):
        ox = 10 + index * 330
        body.append(box(ox, 10, 310, 300, "box", 14))
        body.append(text(ox + 16, 38, title, 16, weight="800"))
        body.append(text(ox + 16, 58, rule, 12, css="muted"))
        for column, (labels, mark, color) in enumerate([(good, "✓", "var(--series-3)"), (bad, "✗", "var(--series-2)")]):
            cx = ox + 82 + column * 150
            body.append(unit(cx, 110, symbol, 18))
            for child, label in enumerate(labels):
                lx = cx - 38 + child * 76
                body.append(line(p, (cx, 110), (lx, 180), gap_start=20, gap_end=16))
                body.append(leaf_box(lx, 196, label, 66))
            body.append(f'<text x="{cx}" y="250" text-anchor="middle" font-size="24" font-weight="800" style="fill:{color}">{mark}</text>')
        body.append(text(ox + 16, 284, "makes tractable:", 11.5, css="muted"))
        body.append(text(ox + 16, 300, enables, 12, weight="700"))
    return svg(1000, 320, "The three structural properties of probabilistic circuits and the queries they make tractable", body)


# %% which query needs which property


def tractability() -> str:
    queries = [
        ("likelihood p(x)", (False, False, False)),
        ("sampling", (True, True, False)),
        ("probability of an event", (True, True, False)),
        ("marginal distribution", (True, True, False)),
        ("conditional distribution", (True, True, False)),
        ("moments (mean, variance)", (True, True, False)),
        ("mode", (True, True, True)),
        ("do(x): causal effect", (True, True, True)),
    ]
    properties_ = ["smooth", "decomposable", "deterministic*"]
    body = []
    body.append(text(20, 30, "query", 13, weight="800"))
    for index, name in enumerate(properties_):
        body.append(text(330 + index * 140, 30, name, 13, "middle", weight="800"))
    for row, (query, needs) in enumerate(queries):
        y = 52 + row * 38
        body.append(box(10, y, 630, 32, "box", 8))
        body.append(text(24, y + 21, query, 13))
        for index, needed in enumerate(needs):
            cx = 330 + index * 140
            if needed:
                body.append(f'<circle cx="{cx}" cy="{y + 16}" r="10" style="fill:var(--series-1)"/>')
                body.append(f'<text x="{cx}" y="{y + 21}" text-anchor="middle" font-size="12" font-weight="800" style="fill:#ffffff">✓</text>')
            else:
                body.append(text(cx, y + 21, "–", 13, "middle", css="muted"))
    body.append(text(10, 372, "* for do(x): deterministic in the cause's support only (support determinism). A query on a circuit without", 11.5, css="muted"))
    body.append(text(10, 388, "the property it needs raises IntractableError instead of returning a number that is not the answer.", 11.5, css="muted"))
    return svg(700, 400, "Which structural property each query needs", body)


# %% the two representations


def representations() -> str:
    p = "repr"
    body = [defs(p)]
    body.append(text(20, 28, "rustworkx: a graph of units", 15, weight="800"))
    nodes = {"r": (150, 70, "+"), "a": (80, 150, "×"), "b": (220, 150, "×")}
    leaves = [(40, 235, "x₁"), (110, 235, "y₁"), (190, 235, "x₂"), (260, 235, "y₂")]
    body.append(line(p, (150, 70), (80, 150), gap_start=20, gap_end=20))
    body.append(line(p, (150, 70), (220, 150), gap_start=20, gap_end=20))
    for (x, y, _), parent in zip(leaves, ["a", "a", "b", "b"]):
        px, py, _ = nodes[parent]
        body.append(line(p, (px, py), (x, y), gap_start=20, gap_end=16))
    for x, y, symbol in nodes.values():
        body.append(unit(x, y, symbol, 18))
    for x, y, label in leaves:
        body.append(leaf_box(x, y, label, 52))
    body.append(text(20, 285, "one Python object per unit:", 12, css="muted"))
    body.append(text(20, 302, "easy to inspect and to change", 12, css="muted"))
    body.append(line(p, (330, 160), (420, 160), gap_end=4))
    body.append(text(375, 148, "convert", 12, "middle", css="muted"))
    body.append(text(450, 28, "layered: one array operation per layer", 15, weight="800"))
    layers = [("sum layer", 70, ["+"]), ("product layer", 150, ["×", "×"]), ("input layer", 235, ["x₁", "y₁", "x₂", "y₂"])]
    for name, y, members in layers:
        body.append(box(450, y - 26, 330, 52, "box-accent" if name != "input layer" else "box", 12))
        body.append(text(470, y + 5, name, 13, weight="700"))
        for index, member in enumerate(members):
            cx = 620 + index * 42 - (len(members) - 1) * 21 + 60
            body.append(box(cx - 17, y - 15, 34, 30, "box", 7) + text(cx, y + 5, member, 13, "middle", family="JetBrains Mono, monospace"))
    body.append(line(p, (615, 108), (615, 96), gap_end=0))
    body.append(line(p, (615, 192), (615, 178), gap_end=0))
    body.append(text(450, 285, "every node of a layer computed at once,", 12, css="muted"))
    body.append(text(450, 302, "on NumPy, JAX or PyTorch arrays", 12, css="muted"))
    return svg(800, 315, "The same circuit as a rustworkx graph of units and as layers of array operations", body)


# %% a joint probability tree


def jpt() -> str:
    p = "jpt"
    body = [defs(p)]
    body.append(box(330, 14, 200, 44, "box-accent", 22))
    body.append(text(430, 42, "split: x < 3.2 ?", 14, "middle", weight="700", family="JetBrains Mono, monospace"))
    children = [(190, 130, "yes", "62% of the rows"), (670, 130, "no", "38% of the rows")]
    for x, y, answer, share in children:
        body.append(line(p, (430, 58), (x, y - 26)))
        body.append(text((430 + x) / 2 + (-34 if x < 430 else 34), 84, answer, 12.5, "middle", css="muted", weight="700"))
        body.append(box(x - 170, y - 26, 340, 120, "box", 12))
        body.append(text(x - 154, y - 4, f"leaf · {share}", 13, weight="700"))
        body.append(text(x - 154, y + 18, "independent distributions:", 12, css="muted"))
        body.append(box(x - 154, y + 30, 150, 34, "box-accent", 8) + text(x - 79, y + 52, "Nyga(x)", 12.5, "middle", family="JetBrains Mono, monospace"))
        body.append(text(x + 6, y + 52, "×", 16, "middle", weight="700"))
        body.append(box(x + 16, y + 30, 138, 34, "box-accent", 8) + text(x + 85, y + 52, "categorical(y)", 12.5, "middle", family="JetBrains Mono, monospace"))
    body.append(text(430, 266, "Like a decision tree, but every leaf keeps a full distribution: a JPT is a smooth, decomposable and", 12.5, "middle", css="muted"))
    body.append(text(430, 284, "deterministic circuit, so every query of the table above is tractable on it, the mode included.", 12.5, "middle", css="muted"))
    return svg(860, 296, "A joint probability tree: splits like a decision tree, with independent distributions in every leaf", body)


# %% a Bayesian network into a circuit


def bayesian_network() -> str:
    p = "bn"
    body = [defs(p)]
    nodes = {"S": (160, 50, "Success"), "O": (80, 150, "ObjectPosition"), "M": (260, 150, "Mood"), "XY": (80, 250, "P(x, y | position)")}
    widths = {"S": 110, "O": 140, "M": 90, "XY": 160}
    for key, (x, y, label) in nodes.items():
        css = "box-accent" if key == "XY" else "box"
        body.append(box(x - widths[key] / 2, y - 18, widths[key], 36, css, 18))
        body.append(text(x, y + 5, label, 12.5, "middle", weight="700"))
    for a, b in [("S", "O"), ("S", "M"), ("O", "XY")]:
        (x1, y1, _), (x2, y2, _) = nodes[a], nodes[b]
        body.append(line(p, (x1, y1 + 18), (x2, y2 - 18)))
    body.append(text(20, 312, "a Bayesian network; one node holds a circuit", 12, css="muted"))
    body.append(line(p, (370, 150), (470, 150)))
    body.append(text(420, 138, "to_probabilistic_circuit()", 11.5, "middle", css="muted", family="JetBrains Mono, monospace"))
    body.append(unit(640, 50, "+", 18))
    for index, x in enumerate((540, 640, 740)):
        body.append(line(p, (640, 50), (x, 130), gap_start=20, gap_end=20))
        body.append(unit(x, 130, "×", 16))
        for child, dx in enumerate((-30, 0, 30)):
            body.append(line(p, (x, 130), (x + dx, 210), gap_start=18, gap_end=12, style="stroke-width:1.4"))
            body.append(box(x + dx - 12, 210, 24, 24, "box", 6))
    body.append(text(530, 270, "one circuit for the whole network:", 12, css="muted"))
    body.append(text(530, 287, "the same tractable queries on it", 12, css="muted"))
    return svg(800, 322, "A Bayesian network converted into a probabilistic circuit", body)


# %% relational circuits


def relational() -> str:
    p = "rel"
    body = [defs(p)]
    body.append(box(20, 20, 300, 250, "box", 14))
    body.append(text(40, 48, "class Scene", 15, weight="800", family="JetBrains Mono, monospace"))
    for index, attribute in enumerate(["viewpoint", "lighting", "object count  (statistic)"]):
        body.append(text(48, 78 + index * 24, f"· {attribute}", 13))
    body.append(text(40, 160, "objects: list[Object]", 13.5, weight="700", family="JetBrains Mono, monospace"))
    for index in range(4):
        body.append(box(48 + index * 64, 176, 54, 60, "box-accent", 8))
        body.append(text(75 + index * 64, 200, "Object", 11, "middle"))
        body.append(text(75 + index * 64, 218, "type, size", 10, "middle", css="muted"))
    body.append(text(40, 258, "exchangeable parts: one template for all", 11.5, css="muted"))
    body.append(line(p, (330, 145), (420, 145)))
    body.append(text(375, 132, "fit", 12, "middle", css="muted"))
    body.append(box(430, 20, 340, 250, "box", 14))
    body.append(text(450, 48, "relational circuit", 15, weight="800"))
    body.append(unit(600, 92, "×", 18))
    body.append(line(p, (600, 92), (510, 160), gap_start=20, gap_end=18))
    body.append(line(p, (600, 92), (690, 160), gap_start=20, gap_end=18))
    body.append(box(450, 160, 120, 40, "box-accent", 10) + text(510, 185, "class circuit", 12, "middle", weight="700"))
    body.append(box(630, 160, 120, 40, "box-accent", 10) + text(690, 185, "part template", 12, "middle", weight="700"))
    body.append(text(450, 228, "attributes and statistics, together;", 11.5, css="muted"))
    body.append(text(450, 245, "a query grounds one copy per part", 11.5, css="muted"))
    body.append(line(p, (780, 145), (850, 145)))
    body.append(box(860, 95, 130, 100, "box-accent", 14))
    body.append(text(925, 130, "grounded", 13, "middle", weight="700"))
    body.append(text(925, 150, "circuit for", 12, "middle", css="muted"))
    body.append(text(925, 168, "this query", 12, "middle", css="muted"))
    return svg(1000, 290, "A relational circuit: a class circuit and one template for its exchangeable parts, grounded per query", body)


# %% progressive circuits


def progressive() -> str:
    p = "prog"
    body = [defs(p)]
    for index, task in enumerate(["task 1", "task 2", "task 3"]):
        x = 40 + index * 230
        body.append(box(x, 40, 180, 200, "box-accent" if index == 2 else "box", 14))
        body.append(text(x + 90, 30, task, 13.5, "middle", weight="800"))
        body.append(unit(x + 90, 80, "+", 16))
        for child, dx in enumerate((-45, 45)):
            body.append(line(p, (x + 90, 80), (x + 90 + dx, 150), gap_start=18, gap_end=18))
            body.append(unit(x + 90 + dx, 150, "×", 15))
            body.append(box(x + 90 + dx - 30, 195, 60, 26, "box", 6))
        if index > 0:
            body.append(line(p, (x + 45, 150), (x - 5, 150), style="stroke:var(--series-1)", gap_end=2))
    body.append(text(40, 270, "Each new task gets a fresh column, a copy of the template; edges only run from newer columns to older ones,", 12, css="muted"))
    body.append(text(40, 287, "so learning a new task never changes what the earlier ones learned.", 12, css="muted"))
    return svg(740, 300, "A progressive probabilistic circuit: one column per task, newer columns reading from older ones", body)


# %% the package at a glance


def package_map() -> str:
    p = "map"
    body = [defs(p)]
    rows = [
        (20, "Events and variables", "random_events: sets, intervals and the product algebra every query is asked in"),
        (100, "Distributions", "Gaussian, truncated Gaussian, uniform, multinomial, integer, binomial, Dirac, multivariate Gaussian"),
        (180, "Models", "probabilistic circuits (rustworkx and layered on NumPy, JAX, PyTorch) · Bayesian networks · relational circuits"),
        (260, "Learning", "15 structure learners (JPT, LearnSPN, Strudel, cutset networks, …) · EM and gradient descent"),
        (340, "Reasoning", "likelihoods, probabilities, marginals, conditionals, moments, modes, sampling, distances · causal do()"),
    ]
    for y, title, detail in rows:
        css = "box-accent" if title == "Reasoning" else "box"
        body.append(box(20, y, 960, 62, css, 14))
        body.append(text(40, y + 26, title, 15.5, weight="800"))
        body.append(text(40, y + 47, detail, 12.5, css="muted"))
        if y > 20:
            body.append(line(p, (500, y - 16), (500, y - 2), gap_end=0))
    return svg(1000, 412, "The probabilistic models package at a glance", body)


# %% the learning family


def learning_family() -> str:
    p = "learn"
    body = [defs(p)]
    body.append(box(330, 10, 340, 46, "box-accent", 23))
    body.append(text(500, 39, "Learn a circuit from data", 15.5, "middle", weight="800"))
    columns = [
        ("Structure, top down", 10, [("JPT", "split where variables get purest"), ("LearnSPN", "rows into clusters, columns apart"), ("Soft LearnSPN", "soft clusters"), ("Cutset networks", "OR trees over variables"), ("Top-down", "a shared split-and-fit scheme")]),
        ("Structure, other ways", 340, [("Strudel", "greedy, deterministic"), ("Pruning and growing", "sparse circuits"), ("Hidden Chow-Liu tree", "a tree of latent states"), ("Region graphs, XPCs", "random structures"), ("Mixtures, Nyga, kernels", "GMMs, StepMix, uniforms")]),
        ("Parameters", 670, [("Expectation maximization", "NumPy, JAX, PyTorch"), ("Gradient descent", "JAX, PyTorch"), ("Probabilistic dropout", "regularization"), ("Entropy, data softening", "tractable regularizers"), ("Progressive circuits", "one column per task")]),
    ]
    for title, x, methods in columns:
        body.append(f'<path class="edge" d="M500 58 C 500 80, {x + 160} 72, {x + 160} 88" marker-end="url(#{p}-arrow)"/>')
        body.append(box(x, 92, 320, 40, "box", 12))
        body.append(text(x + 160, 117, title, 14.5, "middle", weight="800"))
        for index, (name, detail) in enumerate(methods):
            y = 146 + index * 56
            body.append(box(x + 10, y, 300, 48, "box", 10))
            body.append(text(x + 24, y + 21, name, 13.5, weight="800"))
            body.append(text(x + 24, y + 39, detail, 11.5, css="muted"))
    return svg(1000, 430, "The learning methods of the package", body)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, content in [
        ("circuit-example.svg", circuit_example()),
        ("properties.svg", properties()),
        ("tractability.svg", tractability()),
        ("representations.svg", representations()),
        ("jpt.svg", jpt()),
        ("bayesian-network.svg", bayesian_network()),
        ("relational.svg", relational()),
        ("progressive.svg", progressive()),
        ("package-map.svg", package_map()),
        ("learning-family.svg", learning_family()),
    ]:
        (OUT / name).write_text(content)
        print("wrote", name)


if __name__ == "__main__":
    main()
