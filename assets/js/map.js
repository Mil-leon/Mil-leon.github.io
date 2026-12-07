// Topic map: draws the nested list inside [data-map] as a spring-driven constellation.
// Overview: the centre, its areas, and each area's topics as unlabelled stars.
// Opening an area folds the map into a left-to-right tree: areas line up in a column and
// the open area's topics fan out beside it. Below 960px the list itself is the map.

const NS = "http://www.w3.org/2000/svg";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 960px)");

const svgEl = (name, attrs, parent) => {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const lerp = (a, b, t) => a + (b - a) * t;

function readList(host) {
  return {
    title: host.querySelector(".map-root").textContent.trim(),
    areas: [...host.querySelectorAll(".map-area")].map((li) => ({
      name: li.querySelector(".map-area-name").firstChild.textContent.trim(),
      topics: [...li.querySelectorAll(".map-topic")].map((t) => {
        const a = t.querySelector("a");
        return { name: (a || t.querySelector("span")).textContent.trim(), href: a && a.getAttribute("href") };
      }),
    })),
  };
}

class TopicMap {
  constructor(host) {
    this.host = host;
    this.data = readList(host);
    this.open = -1;
    this.m = 0; // 0 = constellation, 1 = tree
    this.mv = 0;
    this.raf = 0;
    this.last = 0;
    this.drag = null;
    this.build();
    this.measure();
    this.layout(true);
    this.ro = new ResizeObserver(() => this.layout(false));
    this.ro.observe(host);
    document.fonts && document.fonts.ready.then(() => { this.measure(); this.layout(false); });
    this.enter();
  }

  // ---------- Build ----------
  build() {
    const { title, areas } = this.data;
    this.host.classList.add("is-graph");
    const svg = (this.svg = svgEl("svg", { class: "map-svg", role: "group", "aria-label": `Map of ${title}` }));
    this.host.insertBefore(svg, this.host.querySelector(".map-hint"));
    const edges = svgEl("g", { class: "map-edges" }, svg);
    const layer = svgEl("g", { class: "map-nodes" }, svg);
    this.nodes = [];
    this.edges = [];

    const node = (opts) => {
      const n = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, ox: 0, oy: 0, kids: [], delay: 0,
        lo: { x: 0, y: 0 }, lf: { x: 0, y: 0 } }, opts);
      this.nodes.push(n);
      return n;
    };
    const edge = (from, to) => {
      const e = { from, to, el: svgEl("path", { class: `map-edge d${to.depth}` }, edges) };
      this.edges.push(e);
      to.edge = e;
    };

    const root = (this.root = node({ depth: 0 }));
    root.g = svgEl("g", { class: "map-node is-root" }, layer);
    root.label = svgEl("text", { class: "map-label", "text-anchor": "middle" }, root.g);
    root.label.textContent = title;
    root.g.addEventListener("click", () => this.consumeClick() || this.setOpen(-1));

    this.areas = areas.map((a, i) => {
      const n = node({ depth: 1, parent: root, index: i, name: a.name });
      root.kids.push(n);
      n.g = svgEl("g", { class: "map-node is-area", tabindex: "0", role: "button", "aria-expanded": "false",
        "aria-label": `${a.name}, ${a.topics.length} topics` }, layer);
      svgEl("circle", { class: "map-hit", r: 18 }, n.g);
      svgEl("circle", { class: "map-ring", r: 11 }, n.g);
      svgEl("circle", { class: "map-dot", r: 4.5 }, n.g);
      n.label = svgEl("text", { class: "map-label" }, n.g);
      n.label.textContent = a.name;
      svgEl("tspan", { class: "map-sup", dx: 5, dy: -6 }, n.label).textContent = a.topics.length;
      edge(root, n);
      n.g.addEventListener("click", () => this.consumeClick() || this.setOpen(this.open === i ? -1 : i));
      n.g.addEventListener("keydown", (e) => this.areaKey(e, i));

      n.topics = a.topics.map((t, j) => {
        const tn = node({ depth: 2, parent: n, index: j, lit: !!t.href });
        n.kids.push(tn);
        tn.g = t.href
          ? svgEl("a", { class: "map-node is-topic is-lit", href: t.href, tabindex: "-1" }, layer)
          : svgEl("g", { class: "map-node is-topic" }, layer);
        svgEl("circle", { class: "map-hit", r: 10 }, tn.g);
        svgEl("circle", { class: "map-ring", r: 8 }, tn.g);
        svgEl("circle", { class: "map-dot", r: t.href ? 3.25 : 2.75 }, tn.g);
        tn.label = svgEl("text", { class: "map-label" }, tn.g);
        tn.label.textContent = t.name;
        edge(n, tn);
        // In the constellation a star opens its area; once open, a lit topic is a plain link.
        tn.g.addEventListener("click", (e) => {
          if (this.consumeClick() || this.open !== i) { e.preventDefault(); if (this.open !== i) this.setOpen(i); }
        });
        return tn;
      });
      return n;
    });

    for (const n of this.nodes) {
      // A copy of the label, stroked in the wall colour, knocks the lines out behind the text.
      // (A stroke on the label itself overpaints neighbouring glyphs in WebKit.)
      n.halo = n.label.cloneNode(true);
      n.halo.setAttribute("class", "map-halo");
      n.halo.setAttribute("aria-hidden", "true");
      n.g.insertBefore(n.halo, n.label);
      n.g.addEventListener("pointerenter", () => this.setHot(n));
      n.g.addEventListener("pointerleave", () => this.setHot(null));
      n.g.addEventListener("focus", () => this.setHot(n));
      n.g.addEventListener("blur", () => this.setHot(null));
      n.g.addEventListener("pointerdown", (e) => this.grab(e, n));
    }
    svg.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.open >= 0) {
        const i = this.open;
        this.setOpen(-1);
        this.areas[i].g.focus();
      }
    });
    this.applyState();
  }

  measure() {
    for (const n of this.nodes) n.w = n.label.getBBox().width;
  }

  // ---------- Layout: a home position for every node, per state ----------
  layout(snap) {
    const W = this.host.clientWidth;
    const H = Math.round(Math.min(620, Math.max(540, W * 0.52)));
    if (!W) return;
    this.W = W;
    this.H = H;
    this.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    this.svg.style.height = `${H}px`;
    this.homes();
    if (snap) for (const n of this.nodes) { n.x = n.hx; n.y = n.hy; }
    this.wake();
  }

  homes() {
    const { W, H, root, areas } = this;
    const open = this.open;
    const cx = W / 2, cy = H / 2;
    const total = areas.reduce((s, a) => s + a.topics.length + 4, 0);

    // Constellation homes (also kept for label offsets, which morph with m).
    let angle = -Math.PI / 2 - ((areas[0].topics.length + 4) / total) * Math.PI;
    const co = { root: [cx, cy] };
    for (const a of areas) {
      const span = ((a.topics.length + 4) / total) * Math.PI * 2;
      const phi = angle + span / 2;
      angle += span;
      const ax = cx + W * 0.34 * Math.cos(phi), ay = cy + H * 0.33 * Math.sin(phi);
      a.co = [ax, ay];
      const c = Math.cos(phi), s = Math.sin(phi);
      // Area labels sit on the inner side; the stars spread outward.
      if (Math.abs(c) > 0.45) a.lo = { x: c > 0 ? -14 - a.w : 14, y: 5 };
      else a.lo = { x: -a.w / 2, y: s < 0 ? 28 : -16 };
      const n = a.topics.length;
      const spread = Math.min(1.9, 0.27 * (n - 1));
      a.topics.forEach((t, j) => {
        const d = n > 1 ? -spread / 2 + (spread * j) / (n - 1) : 0;
        const r = n > 6 ? (j % 2 ? 76 : 50) : 60;
        t.co = [ax + r * Math.cos(phi + d), ay + r * Math.sin(phi + d)];
        t.lo = Math.cos(phi + d) >= 0 ? { x: 10, y: 4 } : { x: -10 - t.w, y: 4 };
      });
    }

    // Tree homes: centre left, areas in a column, the open area's topics fanned beside it.
    const rootX = Math.max(W * 0.09, root.w / 2 + 8);
    const railX = Math.max(W * 0.27, rootX + root.w / 2 + 90);
    const maxArea = Math.max(...areas.map((a) => a.w));
    const fanX = Math.max(W * 0.6, railX + 14 + maxArea + 120);
    const top = H * 0.1, bottom = H * 0.9;
    root.lf = root.lo = { x: 0, y: 9 };
    areas.forEach((a, i) => {
      a.tr = [railX, top + (i * (bottom - top)) / (areas.length - 1)];
      a.lf = { x: 14, y: 5 };
      const n = a.topics.length;
      const step = Math.min(30, (H * 0.86) / Math.max(1, n - 1));
      // The fan centres on its own area, nudged inward only as far as it needs to stay in frame.
      const half = ((n - 1) * step) / 2;
      const fy = Math.min(Math.max(a.tr[1], top + half), bottom - half);
      a.topics.forEach((t, j) => {
        const u = n > 1 ? (j - (n - 1) / 2) / ((n - 1) / 2 + 0.6) : 0;
        t.tr = [fanX + 30 * (1 - u * u), fy + (j - (n - 1) / 2) * step];
        t.lf = { x: 12, y: 4.5 };
      });
    });

    const tree = open >= 0;
    root.hx = tree ? rootX : cx;
    root.hy = cy;
    for (const a of areas) {
      [a.hx, a.hy] = tree ? a.tr : a.co;
      for (const t of a.topics) {
        if (!tree) [t.hx, t.hy] = t.co;
        else if (a.index === open) [t.hx, t.hy] = t.tr;
        else [t.hx, t.hy] = a.tr; // folded into their area
      }
    }
  }

  // ---------- State ----------
  setOpen(i) {
    if (i === this.open) return;
    this.open = i;
    this.homes();
    this.applyState();
    this.wake();
  }

  applyState() {
    const open = this.open;
    this.svg.classList.toggle("is-tree", open >= 0);
    for (const a of this.areas) {
      const on = a.index === open;
      a.g.classList.toggle("is-open", on);
      a.g.setAttribute("aria-expanded", String(on));
      for (const t of a.topics) {
        const hidden = open >= 0 && !on;
        t.g.classList.toggle("is-hidden", hidden);
        t.g.classList.toggle("is-shown", on);
        t.edge.el.classList.toggle("is-hidden", hidden);
        t.edge.el.classList.toggle("is-shown", on);
        if (t.lit) t.g.setAttribute("tabindex", on ? "0" : "-1");
        if (hidden) t.g.setAttribute("aria-hidden", "true");
        else t.g.removeAttribute("aria-hidden");
      }
    }
    this.setHot(this.hot || null);
  }

  // Hover or focus: keep the node's own branch, fade the rest.
  setHot(n) {
    this.hot = n;
    const keep = new Set();
    if (n) {
      for (let p = n; p; p = p.parent) keep.add(p);
      const add = (k) => { keep.add(k); k.kids.forEach(add); };
      n.kids.forEach(add);
    }
    for (const k of this.nodes) {
      k.g.classList.toggle("is-hot", k === n);
      k.g.classList.toggle("is-dim", !!n && !keep.has(k));
    }
    for (const e of this.edges) e.el.classList.toggle("is-dim", !!n && !(keep.has(e.from) && keep.has(e.to)));
  }

  areaKey(e, i) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.setOpen(this.open === i ? -1 : i);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + this.areas.length) % this.areas.length;
      this.areas[next].g.focus();
    }
  }

  // ---------- Drag: a held node follows the pointer, its branch trails it, all spring home on release ----------
  grab(e, n) {
    if (e.button !== 0 || n.g.classList.contains("is-hidden")) return;
    const pt = this.point(e);
    this.suppress = false;
    this.drag = { n, dx: pt.x - n.x, dy: pt.y - n.y, sx: e.clientX, sy: e.clientY, moved: false };
    const move = (ev) => {
      const d = this.drag;
      if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) < 4) return;
      if (!d.moved) { d.moved = true; this.svg.classList.add("is-dragging"); n.g.setPointerCapture?.(ev.pointerId); }
      const p = this.point(ev);
      n.x = p.x - d.dx;
      n.y = p.y - d.dy;
      n.vx = n.vy = 0;
      const ox = n.x - n.hx, oy = n.y - n.hy;
      const trail = (k) => { k.ox = ox; k.oy = oy; k.kids.forEach(trail); };
      n.kids.forEach(trail);
      this.wake();
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const d = this.drag;
      if (!d) return;
      this.svg.classList.remove("is-dragging");
      for (const k of this.nodes) k.ox = k.oy = 0;
      this.suppress = d.moved;
      this.drag = null;
      this.wake();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  consumeClick() {
    const s = this.suppress;
    this.suppress = false;
    return s;
  }

  point(e) {
    const r = this.svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H };
  }

  // ---------- Entrance: the map grows out of its centre once, when it first comes into view ----------
  enter() {
    if (reduceMotion.matches) { this.svg.classList.add("is-ready"); return; }
    const start = () => {
      const t0 = performance.now();
      for (const n of this.nodes) {
        n.x = this.root.hx; n.y = this.root.hy; n.vx = n.vy = 0;
        n.delay = t0 + (n.depth === 1 ? 140 + n.index * 45 : n.depth === 2 ? 420 + n.parent.index * 40 + n.index * 14 : 0);
      }
      this.svg.classList.add("is-ready");
      this.wake();
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); start(); }
    }, { threshold: 0.2 });
    io.observe(this.svg);
  }

  // ---------- Simulation ----------
  wake() {
    if (reduceMotion.matches) {
      for (const n of this.nodes) if (n !== this.drag?.n) { n.x = n.hx + n.ox; n.y = n.hy + n.oy; }
      this.m = this.open >= 0 ? 1 : 0;
      this.render();
      return;
    }
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.tick(t)); }
  }

  tick(now) {
    const f = Math.min(2.5, (now - this.last) / 16.667);
    this.last = now;
    const K = 0.075, damp = Math.pow(0.74, f);
    let busy = false;
    const live = this.nodes.filter((n) => !n.g.classList.contains("is-hidden"));

    // Soft collision between visible points, so a dragged node shoulders its neighbours aside.
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i], b = live[j];
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, min = a.depth && b.depth ? 16 : 40;
        if (d2 > 0.01 && d2 < min * min) {
          const d = Math.sqrt(d2), push = ((min - d) / d) * 0.12 * f;
          a.vx -= dx * push; a.vy -= dy * push; b.vx += dx * push; b.vy += dy * push;
        }
      }
    }
    for (const n of this.nodes) {
      if (n === this.drag?.n && this.drag.moved) continue;
      if (n.delay > now) { busy = true; continue; }
      n.vx = (n.vx + (n.hx + n.ox - n.x) * K * f) * damp;
      n.vy = (n.vy + (n.hy + n.oy - n.y) * K * f) * damp;
      n.x += n.vx * f;
      n.y += n.vy * f;
      if (Math.abs(n.vx) + Math.abs(n.vy) > 0.015) busy = true;
    }
    const target = this.open >= 0 ? 1 : 0;
    this.mv = (this.mv + (target - this.m) * 0.09 * f) * Math.pow(0.7, f);
    this.m = Math.min(1, Math.max(0, this.m + this.mv * f));
    if (Math.abs(target - this.m) > 0.001 || Math.abs(this.mv) > 0.0005) busy = true;
    else this.m = target;

    this.render();
    this.raf = busy || this.drag ? requestAnimationFrame((t) => this.tick(t)) : 0;
  }

  render() {
    const m = this.m;
    for (const n of this.nodes) {
      n.g.setAttribute("transform", `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
      const lx = lerp(n.lo.x, n.lf.x, n.depth === 0 ? 0 : m), ly = lerp(n.lo.y, n.lf.y, m);
      for (const t of [n.halo, n.label]) {
        t.setAttribute("x", lx.toFixed(1));
        t.setAttribute("y", ly.toFixed(1));
      }
    }
    for (const e of this.edges) {
      const { from: a, to: b } = e;
      // Constellation: straight line centre to centre. Tree: a curve from the end of the parent's label to the child's dot.
      const sx = lerp(a.x, a.depth === 0 ? a.x + a.w / 2 + 14 : a.x + 14 + a.w + 12, m);
      const ex = lerp(b.x, b.x - (b.depth === 1 ? 8 : 6), m);
      const sy = a.y, ey = b.y;
      const dx = ex - sx;
      const c1x = lerp(sx + dx / 3, sx + dx * 0.5, m), c1y = lerp(sy + (ey - sy) / 3, sy, m);
      const c2x = lerp(sx + (dx * 2) / 3, ex - dx * 0.5, m), c2y = lerp(sy + ((ey - sy) * 2) / 3, ey, m);
      e.el.setAttribute("d", `M${sx.toFixed(1)} ${sy.toFixed(1)}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.svg.remove();
    this.host.classList.remove("is-graph");
  }
}

const maps = new Map();
function sync() {
  for (const host of document.querySelectorAll("[data-map]")) {
    if (wide.matches && !maps.has(host)) maps.set(host, new TopicMap(host));
    else if (!wide.matches && maps.has(host)) { maps.get(host).destroy(); maps.delete(host); }
  }
}
sync();
wide.addEventListener("change", sync);
