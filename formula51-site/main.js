// Formula51 — dot-matrix type, counters and small interactions.

// 5×7 dot font, drawn on round dots like the brand's display lettering.
const FONT = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  1: ["..#..", ".##..", "#.#..", "..#..", "..#..", "..#..", "#####"],
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
};

const NS = "http://www.w3.org/2000/svg";

function renderDotMatrix(el) {
  const text = (el.dataset.text || "").toUpperCase();
  const gap = parseFloat(el.dataset.gap || "1"); // columns between glyphs
  const pitch = 10;
  const r = parseFloat(el.dataset.r || "2.6");
  const svg = document.createElementNS(NS, "svg");
  let x = 0;
  const glyphs = [...text].map((ch) => FONT[ch] || FONT[" "]);
  glyphs.forEach((rows, gi) => {
    const w = rows[0].length;
    rows.forEach((row, y) => {
      [...row].forEach((c, cx) => {
        if (c !== "#") return;
        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", (x + cx) * pitch + pitch / 2);
        dot.setAttribute("cy", y * pitch + pitch / 2);
        dot.setAttribute("r", r);
        svg.appendChild(dot);
      });
    });
    x += w + (gi < glyphs.length - 1 ? gap : 0);
  });
  svg.setAttribute("viewBox", `0 0 ${x * pitch} ${7 * pitch}`);
  svg.setAttribute("aria-hidden", "true");
  el.replaceChildren(svg);
}

document.querySelectorAll(".dm").forEach(renderDotMatrix);


// Fraction columns: eight dots, n lit.
document.querySelectorAll(".fractions li").forEach((li, i) => {
  const col = li.querySelector(".dot-col");
  for (let d = 0; d < 8; d++) {
    const dot = document.createElement("i");
    if (d >= 7 - i) dot.className = "on";
    dot.style.setProperty("--k", 7 - d);
    dot.style.setProperty("--c", i);
    col.appendChild(dot);
  }
});
(() => {
  const sec = document.querySelector(".fraction");
  if (!sec) return;
  new IntersectionObserver((es) => es.forEach((e) => sec.classList.toggle("in", e.isIntersecting)), { threshold: 0.35 }).observe(sec);
})();

// Fifty-one words: wrap each word, light them up as the paragraph scrolls into view.
const para = document.getElementById("fiftyOne");
const counter = document.getElementById("wordCount");
const bigNum = document.getElementById("wordNum");
if (para) {
  const words = para.textContent.trim().split(/\s+/);
  para.innerHTML = words.map((w) => `<span class="w dim">${w}</span>`).join(" ");
  const spans = [...para.querySelectorAll(".w")];
  const update = () => {
    const rect = para.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.35)));
    const lit = Math.round(progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle("dim", i >= lit));
    const n = String(Math.max(1, Math.round(progress * 51))).padStart(2, "0");
    if (counter) counter.textContent = n;
    if (bigNum && bigNum.dataset.text !== n) {
      bigNum.dataset.text = n;
      renderDotMatrix(bigNum);
    }
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

// Reveal on scroll.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Quantity + bag: price follows quantity, bag count adds up.
(() => {
  const qtyOut = document.getElementById("qty");
  const priceEl = document.querySelector(".price");
  const cartCount = document.getElementById("cartCount");
  const addBtn = document.getElementById("addToCart");
  if (!qtyOut) return;
  const UNIT = 139;
  let qty = 1;
  const bump = (el) => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };
  const render = () => {
    qtyOut.textContent = qty;
    if (priceEl) { priceEl.textContent = "€" + (UNIT * qty).toLocaleString("de-CH"); bump(priceEl); }
  };
  document.querySelectorAll("[data-qty]").forEach((b) =>
    b.addEventListener("click", () => {
      const next = Math.max(1, Math.min(9, qty + Number(b.dataset.qty)));
      if (next !== qty) { qty = next; render(); }
    })
  );
  addBtn?.addEventListener("click", () => {
    cartCount.textContent = Number(cartCount.textContent) + qty;
    cartCount.classList.add("has");
    bump(cartCount);
    addBtn.textContent = "Added ✓";
    clearTimeout(addBtn._t);
    addBtn._t = setTimeout(() => (addBtn.textContent = "Add to bag"), 1600);
  });
})();

// Ritual: full-screen photo with graphics pinned to the face.
// Coordinates come from the 1920×2150 Figma frame the photo was exported from.
(() => {
  const sec = document.getElementById("ritual");
  if (!sec) return;
  const img = sec.querySelector(".ritual__bg");
  const W = 1920, H = 2150, PY = 0.58;
  const box = sec.querySelector(".r-box"), line = sec.querySelector(".r-line");
  const spec = sec.querySelector(".r-spec"), coords = sec.querySelector(".r-coords");
  const place = (el, x, y, w, h) => {
    el.style.left = x + "px"; el.style.top = y + "px";
    if (w != null) el.style.width = w + "px";
    if (h != null) el.style.height = h + "px";
  };
  const layout = () => {
    const cw = sec.clientWidth, ch = sec.clientHeight;
    const s = Math.max(cw / W, ch / H);
    const ox = (cw - W * s) / 2, oy = (ch - H * s) * PY;
    const X = (v) => ox + v * s, Y = (v) => oy + v * s;
    sec.style.setProperty("--ry", PY * 100 + "%");
    place(box, X(334), Y(776), 550 * s, 301 * s);
    place(line, X(884), Y(925), 303 * s);
    place(spec, X(1187), Y(925), 399 * s);
    place(coords, X(1187), Y(925) + spec.offsetHeight + 14 * s);
  };
  layout();
  window.addEventListener("resize", layout);
  if (img.complete) layout(); else img.addEventListener("load", layout);

  const lat = document.getElementById("rLat"), lon = document.getElementById("rLon");
  let tick;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      sec.classList.add("in");
      layout();
      clearInterval(tick);
      tick = setInterval(() => {
        lat.textContent = (46.948 + (Math.random() - 0.5) * 0.0008).toFixed(4);
        lon.textContent = (7.4474 + (Math.random() - 0.5) * 0.0008).toFixed(4);
      }, 900);
    } else clearInterval(tick);
  }, { threshold: 0.35 }).observe(sec);
})();

// Light footer: dotted wordmark lights up in a left-to-right wave.
(() => {
  const mark = document.querySelector(".footer-l__mark");
  if (!mark) return;
  const dots = [...mark.querySelectorAll("circle")];
  const maxX = Math.max(...dots.map((d) => +d.getAttribute("cx")));
  dots.forEach((d) => {
    const t = (+d.getAttribute("cx") / maxX) * 1.4 + (+d.getAttribute("cy") / 70) * 0.12;
    d.style.setProperty("--d", t.toFixed(3) + "s");
  });
  new IntersectionObserver((entries) => {
    entries.forEach((e) => mark.classList.toggle("in", e.isIntersecting));
  }, { threshold: 0.4 }).observe(mark);
})();

// Light footer: dots near the cursor grow and turn Swiss red.
(() => {
  const mark = document.querySelector(".footer-l__mark");
  if (!mark || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dots = [...mark.querySelectorAll("circle")];
  const RADIUS = 140, SCALE = 2.4;
  let centers = [], raf = 0, mx = 0, my = 0;
  const measure = () => { centers = dots.map((d) => { const b = d.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); };
  const paint = () => {
    raf = 0;
    dots.forEach((d, i) => {
      const dist = Math.hypot(centers[i][0] - mx, centers[i][1] - my);
      const k = Math.max(0, 1 - dist / RADIUS);
      if (k > 0) {
        d.style.transform = `scale(${1 + (SCALE - 1) * k})`;
        d.style.fill = k > 0.35 ? "var(--swiss)" : "";
      } else { d.style.transform = ""; d.style.fill = ""; }
    });
  };
  mark.addEventListener("mouseenter", () => { if (!mark.classList.contains("in")) return; measure(); mark.classList.add("hovering"); });
  mark.addEventListener("mousemove", (e) => {
    if (!mark.classList.contains("hovering")) { if (!mark.classList.contains("in")) return; measure(); mark.classList.add("hovering"); }
    mx = e.clientX; my = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  });
  mark.addEventListener("mouseleave", () => {
    dots.forEach((d) => { d.style.transform = ""; d.style.fill = ""; });
    setTimeout(() => mark.classList.remove("hovering"), 300);
  });
  addEventListener("scroll", () => { if (mark.classList.contains("hovering")) measure(); }, { passive: true });
})();

// Manifesto: pill dots light in one left-to-right wave across the line.
(() => {
  const pills = document.querySelector(".pills");
  if (!pills) return;
  const dots = [...pills.querySelectorAll("circle")];
  const setDelays = () => {
    const box = pills.getBoundingClientRect();
    dots.forEach((d) => {
      const b = d.getBoundingClientRect();
      d.style.setProperty("--d", (((b.left - box.left) / box.width) * 1.2).toFixed(3) + "s");
    });
  };
  setDelays();
  addEventListener("resize", setDelays);
  new IntersectionObserver((es) => es.forEach((e) => pills.classList.toggle("lit", e.isIntersecting)), { threshold: 0.6 }).observe(pills);
})();

// Circle cursor: a small dot that trails the pointer and grows over anything clickable.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const c = document.createElement("div");
  c.className = "cursor";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  document.documentElement.classList.add("has-cursor");
  const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.22;
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  const HOT = "a, button, .pill, .grid figure, .qty, input, label";
  addEventListener("mousemove", (e) => {
    tx = e.clientX; ty = e.clientY;
    c.classList.add("on");
    c.classList.toggle("big", !!e.target.closest(HOT));
  });
  document.addEventListener("mouseleave", () => c.classList.remove("on"));
  addEventListener("mousedown", () => c.classList.add("down"));
  addEventListener("mouseup", () => c.classList.remove("down"));
  (function loop() {
    x += (tx - x) * ease; y += (ty - y) * ease;
    c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  })();
})();

// Archive trail option: photos appear under the cursor as it moves, then fade.
// Delegated from document and re-queried each time, so it survives the section being re-rendered.
(() => {
  if (!document.querySelector(".trail")) return;
  const STEP = 200, LIFE = 550;
  let i = 0, lx = null, ly = null, z = 1;
  const spawn = (sec, x, y) => {
    const srcs = sec.querySelectorAll(".trail__stock img");
    if (!srcs.length) return;
    const s = srcs[i % srcs.length];
    const img = document.createElement("img");
    img.className = "trail__img"; img.src = s.src; img.alt = "";
    img.style.left = x + "px"; img.style.top = y + "px"; img.style.zIndex = ++z;
    sec.appendChild(img);
    img.getBoundingClientRect();
    img.classList.add("show");
    setTimeout(() => img.classList.add("hide"), LIFE);
    setTimeout(() => img.remove(), LIFE + 800);
    const label = sec.querySelector("#trailN");
    if (label) label.textContent = s.dataset.n;
    i++;
    sec.classList.add("used");
  };
  document.addEventListener("mousemove", (e) => {
    const sec = e.target.closest && e.target.closest(".trail");
    if (!sec) { lx = ly = null; return; }
    const r = sec.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (lx === null || Math.hypot(x - lx, y - ly) > STEP) { spawn(sec, x, y); lx = x; ly = y; }
  });
  if (!matchMedia("(hover: hover)").matches) {
    setInterval(() => {
      const sec = document.querySelector(".trail");
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      spawn(sec, r.width * (.2 + Math.random() * .6), r.height * (.25 + Math.random() * .5));
    }, 700);
  }
})();
