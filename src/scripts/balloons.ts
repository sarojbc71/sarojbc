// Footer sky: every balloon hangs on a live string. Touching a balloon plucks
// it like a guitar string: the string bends in two vibrating modes, the
// balloon bounces up and down so the string stretches and shortens, and it
// swings to the side, all as damped springs that ring out. Butterflies flap
// and hop when touched. A light breeze keeps everything breathing while the
// footer is on screen.

type Spring = { p: number; v: number; k: number; c: number };
const spring = (hz: number, damping: number): Spring => {
  const w = 2 * Math.PI * hz;
  return { p: 0, v: 0, k: w * w, c: 2 * damping * w };
};
const step = (s: Spring, dt: number, force = 0) => {
  s.v += (force - s.k * s.p - s.c * s.v) * dt;
  s.p += s.v * dt;
};

const SAMPLES = 18;

type Balloon = {
  kind: "balloon";
  svg: SVGSVGElement;
  string: SVGPathElement;
  body: SVGGraphicsElement[];
  sprite: Sprite;
  pts: { x: number; y: number; nx: number; ny: number }[];
  knot: { x: number; y: number };
  side: Spring; // knot sideways
  lift: Spring; // knot up/down: the string stretches and shortens
  bend: Spring; // string, first mode (whole string bows)
  ring: Spring; // string, second mode (S-shape, the "twang")
  phase: number;
  last: number;
};
type Butterfly = {
  kind: "butterfly";
  svg: SVGSVGElement;
  el: SVGGraphicsElement;
  sprite: Sprite;
  hop: Spring;
  drift: Spring;
  flap: number; // flapping energy, decays
  phase: number;
  last: number;
};
type Thing = Balloon | Butterfly;
// A balloon body or butterfly lifted out of the layer into its own small
// SVG, so it moves on its own GPU layer: transforms then glide between
// pixels instead of repainting the whole sky every frame.
type Sprite = { el: SVGSVGElement; layer: SVGSVGElement; scale: number };

const NS = "http://www.w3.org/2000/svg";
function lift(layer: SVGSVGElement, parts: SVGGraphicsElement[], origin: { x: number; y: number } | null): Sprite {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  parts.forEach((p) => {
    const b = p.getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  });
  const pad = 4;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const vb = layer.viewBox.baseVal;
  const w = x1 - x0, h = y1 - y0;
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`);
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("fill", "none");
  el.classList.add("sprite");
  const o = origin ? { x: ((origin.x - x0) / w) * 100, y: ((origin.y - y0) / h) * 100 } : { x: 50, y: 50 };
  Object.assign(el.style, {
    left: `${(x0 / vb.width) * 100}%`,
    top: `${(y0 / vb.height) * 100}%`,
    width: `${(w / vb.width) * 100}%`,
    height: `${(h / vb.height) * 100}%`,
    transformOrigin: `${o.x}% ${o.y}%`,
  });
  parts.forEach((p) => el.appendChild(p));
  layer.parentElement!.appendChild(el);
  return { el, layer, scale: 1 };
}

const fmt = (n: number) => Math.round(n * 100) / 100;
const px = (n: number) => Math.round(n * 1000) / 1000;

function sampleString(path: SVGPathElement) {
  const len = path.getTotalLength();
  const raw = Array.from({ length: SAMPLES }, (_, i) => path.getPointAtLength((len * i) / (SAMPLES - 1)));
  return raw.map((p, i) => {
    const a = raw[Math.max(0, i - 1)];
    const b = raw[Math.min(SAMPLES - 1, i + 1)];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const l = Math.hypot(tx, ty) || 1;
    return { x: p.x, y: p.y, nx: -ty / l, ny: tx / l };
  });
}

// Smooth curve through the points (Catmull-Rom as cubic Béziers).
function curve(p: { x: number; y: number }[]) {
  let d = `M${fmt(p[0].x)} ${fmt(p[0].y)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(p.length - 1, i + 2)];
    d += `C${fmt(p1.x + (p2.x - p0.x) / 6)} ${fmt(p1.y + (p2.y - p0.y) / 6)} ${fmt(p2.x - (p3.x - p1.x) / 6)} ${fmt(p2.y - (p3.y - p1.y) / 6)} ${fmt(p2.x)} ${fmt(p2.y)}`;
  }
  return d;
}

function collect(svg: SVGSVGElement): Thing[] {
  const groups = new Map<string, SVGGraphicsElement[]>();
  svg.querySelectorAll<SVGGraphicsElement>("[data-b]").forEach((el) => {
    const k = el.dataset.b!;
    groups.set(k, [...(groups.get(k) || []), el]);
  });
  const things: Thing[] = [];
  groups.forEach((parts) => {
    const [first, ...rest] = parts;
    parts.forEach((p) => p.style.removeProperty("transform-origin"));
    if (first instanceof SVGPathElement && first.dataset.o) {
      const pts = sampleString(first);
      const sprite = lift(svg, rest, pts[0]);
      things.push({
        kind: "balloon",
        svg,
        string: first,
        body: rest,
        sprite,
        pts,
        knot: { x: pts[0].x, y: pts[0].y },
        side: spring(0.56, 0.14),
        lift: spring(0.77, 0.12),
        bend: spring(1.55, 0.1),
        ring: spring(2.5, 0.14),
        phase: Math.random() * Math.PI * 2,
        last: 0,
      });
    } else {
      const sprite = lift(svg, parts, null);
      things.push({
        kind: "butterfly",
        svg,
        el: first,
        sprite,
        hop: spring(0.25, 0.2),
        drift: spring(0.2, 0.2),
        flap: 0,
        phase: Math.random() * Math.PI * 2,
        last: 0,
      });
    }
  });
  return things;
}

function drawBalloon(b: Balloon) {
  const x = b.side.p;
  const y = b.lift.p;
  const n = SAMPLES - 1;
  // s = 0 at the knot, 1 at the loose end, which stays put.
  const pts = b.pts.map((p, i) => {
    const s = i / n;
    const top = 1 - s;
    const wave = b.bend.p * Math.sin(Math.PI * s) + b.ring.p * Math.sin(2 * Math.PI * s);
    return { x: p.x + top * x + p.nx * wave, y: p.y + top * y + p.ny * wave };
  });
  b.string.setAttribute("d", curve(pts));
  // The balloon rides the knot, leans with the swing and squashes and
  // stretches with the bounce.
  const tilt = Math.max(-14, Math.min(14, x * 0.55 + b.bend.p * 0.25));
  const sq = Math.max(-0.08, Math.min(0.08, -b.lift.v * 0.0017));
  const k = b.sprite.scale;
  b.sprite.el.style.transform = `translate3d(${px(x * k)}px,${px(y * k)}px,0) rotate(${px(tilt)}deg) scale(${px(1 - sq * 0.6)},${px(1 + sq)})`;
}

function drawButterfly(f: Butterfly, time: number) {
  const beat = Math.abs(Math.sin(time * 3.5 + f.phase));
  const sx = 1 - Math.min(0.75, (0.12 + f.flap) * beat);
  const k = f.sprite.scale;
  const tilt = f.drift.p * 0.6;
  f.sprite.el.style.transform = `translate3d(${px(f.drift.p * k)}px,${px(f.hop.p * k)}px,0) rotate(${px(tilt)}deg) scale(${px(sx)},1)`;
}

export function initBalloons(sky: HTMLElement) {
  // Reduced motion: keep the still artwork.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let things: Thing[] = [];
  const byEl = new Map<Element, Thing>();
  let running = false;
  let visible = false;
  let prev = 0;
  let pointer = { x: 0, y: 0, t: 0, speed: 0 };

  const register = (svg: SVGSVGElement) => {
    collect(svg).forEach((t) => {
      things.push(t);
      if (t.kind === "balloon") [t.string, ...t.body].forEach((el) => byEl.set(el, t));
      else [t.el, ...t.el.querySelectorAll("*")].forEach((el) => byEl.set(el, t));
    });
    measure();
  };

  // Which things are on screen at this size, and how many CSS pixels one
  // SVG unit is; refreshed on resize, not every frame.
  let shown: Thing[] = [];
  const measure = () => {
    shown = things.filter((t) => (t.svg.closest(".layers") as HTMLElement).offsetWidth > 0);
    shown.forEach((t) => {
      t.sprite.scale = t.svg.getBoundingClientRect().width / t.svg.viewBox.baseVal.width;
    });
  };
  new ResizeObserver(measure).observe(sky);
  const active = () => shown;

  const frame = (now: number) => {
    if (!visible) {
      running = false;
      return;
    }
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
    prev = now;
    const time = now / 1000;
    const subs = 4;
    const h = dt / subs;
    active().forEach((t) => {
      if (t.kind === "balloon") {
        // Breeze: a slow push well below each spring's own pitch.
        const breeze = Math.sin(time * 0.28 + t.phase) + 0.4 * Math.sin(time * 0.63 + t.phase * 2);
        for (let i = 0; i < subs; i++) {
          step(t.side, h, t.side.k * 0.6 * breeze);
          step(t.lift, h, t.lift.k * 0.45 * Math.sin(time * 0.35 + t.phase));
          step(t.bend, h, t.bend.k * 0.19 * breeze);
          step(t.ring, h);
        }
        drawBalloon(t);
      } else {
        for (let i = 0; i < subs; i++) {
          step(t.hop, h, t.hop.k * 2.5 * Math.sin(time * 0.18 + t.phase));
          step(t.drift, h, t.drift.k * 2.5 * Math.sin(time * 0.12 + t.phase));
        }
        t.flap *= Math.exp(-dt * 0.35);
        // Now and then a few lazy flaps on their own.
        if (Math.random() < dt * 0.05) t.flap = Math.max(t.flap, 0.25);
        drawButterfly(t, time);
      }
    });
    requestAnimationFrame(frame);
  };
  const start = () => {
    if (running) return;
    running = true;
    prev = performance.now();
    requestAnimationFrame(frame);
  };

  const pluck = (t: Thing, clientX: number, strength: number) => {
    const now = performance.now();
    if (now - t.last < 220) return;
    t.last = now;
    const box = t.svg.getBoundingClientRect();
    const scale = box.width / t.svg.viewBox.baseVal.width;
    const sb = t.sprite.el.getBoundingClientRect();
    const knotX = t.kind === "balloon" ? box.left + t.knot.x * scale : sb.left + sb.width / 2;
    // Push away from the side the pointer came from.
    const dir = clientX < knotX ? 1 : -1;
    const s = strength;
    if (t.kind === "balloon") {
      t.lift.v -= 16 * s; // pops up first, then bounces on the string
      t.side.v += dir * 8 * s;
      t.bend.v += dir * 21 * s;
      t.ring.v -= dir * 10.5 * s;
    } else {
      t.flap = Math.max(t.flap, 0.5);
      t.hop.v -= 9 * s;
      t.drift.v += dir * 6 * s;
    }
    start();
  };

  const onPointer = (e: PointerEvent) => {
    const t = byEl.get(e.target as Element);
    if (!t) return;
    // A fast swipe plucks harder than a slow drift; a tap plucks firmly.
    const strength = e.type === "pointerdown" ? 1 : Math.max(0.8, Math.min(1.2, pointer.speed / 1500));
    pluck(t, e.clientX, strength);
  };
  sky.addEventListener("pointerover", onPointer);
  sky.addEventListener("pointerdown", onPointer);
  // Track how fast the pointer moves, smoothed.
  sky.addEventListener("pointermove", (e) => {
    const now = performance.now();
    const secs = Math.max(0.004, (now - pointer.t) / 1000);
    const speed = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) / secs;
    pointer = { x: e.clientX, y: e.clientY, t: now, speed: pointer.speed * 0.6 + speed * 0.4 };
  });

  // Swap each layer image for its inline SVG once the footer is near. Only
  // the artwork for the current screen size is fetched (it is already in
  // the cache from the <img>); other sizes follow if the window is resized.
  const inline = () =>
    sky.querySelectorAll<HTMLImageElement>(".lyr > img").forEach(async (img) => {
      if ((img.closest(".layers") as HTMLElement).offsetWidth === 0 || img.dataset.busy) return;
      img.dataset.busy = "1";
      const res = await fetch(img.currentSrc || img.src);
      if (!res.ok) return;
      const parsed = new DOMParser().parseFromString(await res.text(), "image/svg+xml").querySelector("svg");
      if (!parsed) return;
      const svg = document.importNode(parsed, true) as SVGSVGElement;
      svg.setAttribute("aria-hidden", "true");
      img.replaceWith(svg);
      register(svg);
      if (visible) start();
    });

  let loaded = false;
  new IntersectionObserver(
    (entries) => {
      const near = entries.some((e) => e.isIntersecting);
      if (near && !loaded) {
        loaded = true;
        inline();
        addEventListener("resize", inline, { passive: true });
      }
    },
    { rootMargin: "800px 0px" },
  ).observe(sky);
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) start();
  }).observe(sky);
}
