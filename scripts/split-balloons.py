"""Split each footer balloon SVG into four depth layers for the parallax.

Every balloon (string, knot, body, highlight) and every bow stays whole. The
bigger a balloon, the nearer it reads, so it goes to a faster layer. Writes
src/assets/deco/balloons-<size>-<0..3>.svg next to the source files; layer 0
also keeps the shared background pieces.

Run: python3 scripts/split-balloons.py
"""
import copy
import re
import xml.etree.ElementTree as ET

SVG = "http://www.w3.org/2000/svg"
XHTML = "http://www.w3.org/1999/xhtml"
ET.register_namespace("", SVG)
ET.register_namespace("html", XHTML)
NUM = re.compile(r"-?\d+(?:\.\d+)?")


def tag(el):
    return el.tag.split("}")[-1]


def width(el):
    xs = []
    for p in el.iter():
        if tag(p) == "path":
            nums = [float(n) for n in NUM.findall(p.get("d", ""))]
            xs += nums[0::2]
    return max(xs) - min(xs) if xs else 0


def split(size):
    src = f"src/assets/deco/balloons-{size}.svg"
    tree = ET.parse(src)
    root = tree.getroot()
    for i, el in enumerate(root.iter()):
        el.set("data-i", str(i))
    groups = []  # each: list of elements
    by_x = {}

    def walk(parent):
        current = None
        for el in list(parent):
            t, d = tag(el), el.get("d", "")
            if t == "g" and el.get("clip-path"):
                walk(el)
            elif t == "g":
                groups.append([el])
            elif t == "path" and re.match(r"M-?[\d.]+ -?[\d.]+C", d) and el.get("fill") in (None, "none") and el.get("stroke"):
                g = [el]
                groups.append(g)
                by_x[float(NUM.findall(d)[0])] = g
            elif t == "path" and (m := re.match(r"M(-?[\d.]+) -?[\d.]+H(-?[\d.]+)L", d)):
                cx = (float(m.group(1)) + float(m.group(2))) / 2
                current = min(by_x.items(), key=lambda kv: abs(kv[0] - cx))[1]
                current.append(el)
            elif t == "path" and current is not None:
                current.append(el)

    walk(root)
    # Rank by the drawn width of the balloon body (strings excluded).
    def size_of(g):
        body = [e for e in g[1:]] or g
        return max(width(e) for e in body)

    ranked = sorted(groups, key=size_of)
    layer_of = {}
    for rank, g in enumerate(ranked):
        layer = min(3, rank * 4 // len(ranked))
        for e in g:
            for sub in e.iter():
                layer_of[sub.get("data-i")] = layer

    for layer in range(4):
        r = copy.deepcopy(root)

        def prune(parent):
            for el in list(parent):
                i = el.get("data-i")
                if i in layer_of and layer_of[i] != layer:
                    parent.remove(el)
                    continue
                if i not in layer_of and layer != 0 and tag(el) not in ("g", "defs", "clipPath", "rect", "filter") and not any(
                    c.get("data-i") in layer_of for c in el.iter()
                ):
                    # Shared background pieces live only in layer 0.
                    if tag(el) != "svg":
                        parent.remove(el)
                        continue
                prune(el)

        prune(r)
        # Tag every piece of a balloon with its index and the point it sways
        # around (the loose end of its string), so the footer can wobble it.
        piece = {}
        for k, g in enumerate(groups):
            pivot = None
            if tag(g[0]) == "path":
                nums = NUM.findall(g[0].get("d", ""))
                pivot = f"{nums[-2]} {nums[-1]}"
            for e in g:
                piece[e.get("data-i")] = (k, pivot)
        for el in r.iter():
            i = el.attrib.pop("data-i", None)
            if i in piece:
                k, pivot = piece[i]
                el.set("data-b", str(k))
                if pivot:
                    el.set("data-o", pivot)
        # Ids must be unique once the layers are inlined in one page.
        pre = f"{size[0]}{layer}-"
        for el in r.iter():
            if el.get("id"):
                el.set("id", pre + el.get("id"))
            for a, v in list(el.attrib.items()):
                if "url(#" in v:
                    el.set(a, v.replace("url(#", "url(#" + pre))
        ET.ElementTree(r).write(f"src/assets/deco/balloons-{size}-{layer}.svg", encoding="unicode")
    print(size, [sum(1 for g in groups if layer_of[g[0].get("data-i")] == L) for L in range(4)], "groups", len(groups))


for s in ("desktop", "tablet", "mobile"):
    split(s)
