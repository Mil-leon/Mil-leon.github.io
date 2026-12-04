// Mil: small, dependency-free interactions. Every feature checks for its own markup.

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Theme toggle ----------
function initTheme() {
  const btn = document.querySelector(".theme-toggle");
  if (!btn) return;
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = (theme) => {
    root.dataset.theme = theme;
    if (meta) meta.content = theme === "dark" ? "#121211" : "#f7f7f5";
  };
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    localStorage.setItem("pref-theme", next);
  });
  // Follow system changes until the visitor picks a theme themselves.
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!localStorage.getItem("pref-theme")) apply(e.matches ? "dark" : "light");
  });
}

// ---------- Mobile menu ----------
function initMenu() {
  const btn = document.querySelector(".menu-toggle");
  const menu = document.getElementById("nav-menu");
  if (!btn || !menu) return;
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (open) menu.querySelector("a")?.focus();
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("focusout", (e) => {
    if (menu.classList.contains("is-open") && !e.relatedTarget?.closest(".nav")) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) { set(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("is-open") && !e.target.closest(".nav")) set(false);
  });
}

// ---------- "/" opens search ----------
function initSlash() {
  const search = document.querySelector('.nav-icon[href$="/search/"]');
  if (!search) return;
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    e.preventDefault();
    const input = document.getElementById("searchInput");
    if (input) input.focus();
    else location.href = search.href;
  });
}

// ---------- Reading progress ----------
function initProgress() {
  const bar = document.querySelector(".read-progress");
  const body = document.querySelector(".is-post .post-body");
  if (!bar || !body) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = body.getBoundingClientRect();
    const total = r.height - innerHeight * 0.6;
    const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    bar.style.setProperty("--progress", p.toFixed(4));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update, { passive: true });
  update();
}

// ---------- Contents: highlight the section being read ----------
function initScrollSpy() {
  const toc = document.getElementById("toc");
  if (!toc) return;
  const links = new Map();
  toc.querySelectorAll('a[href^="#"]').forEach((a) => links.set(decodeURIComponent(a.hash.slice(1)), a));
  const heads = [...document.querySelectorAll(".prose h2[id], .prose h3[id]")].filter((h) => links.has(h.id));
  if (!heads.length) return;

  // Narrow screens: contents start collapsed above the text. Wide screens: always open, not a tab stop.
  const details = toc.closest("details");
  if (details) {
    if (matchMedia("(max-width: 820px)").matches) details.open = false;
    else details.querySelector("summary").tabIndex = -1;
  }

  let current = null;
  const setCurrent = (id) => {
    if (id === current) return;
    if (current) links.get(current)?.removeAttribute("aria-current");
    current = id;
    if (id) links.get(id)?.setAttribute("aria-current", "true");
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.3;
    let id = null;
    for (const h of heads) {
      if (h.getBoundingClientRect().top <= line) id = h.id; else break;
    }
    setCurrent(id ?? heads[0].id);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// ---------- Footnotes become sidenotes in the right margin ----------
function initSidenotes() {
  const prose = document.querySelector(".post .prose");
  const notes = prose?.querySelector(".footnotes");
  if (!notes) return;
  prose.querySelectorAll("sup[id^='fnref']").forEach((sup) => {
    const a = sup.querySelector("a[href^='#fn']");
    const li = a && document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!li) return;
    const note = document.createElement("span");
    note.className = "sidenote";
    note.setAttribute("role", "note");
    const num = document.createElement("span");
    num.className = "sidenote-num";
    num.textContent = a.textContent;
    note.append(num);
    li.querySelectorAll(":scope > p").forEach((p, i) => {
      const clone = p.cloneNode(true);
      clone.querySelectorAll(".footnote-backref").forEach((b) => b.remove());
      if (i) note.append(" ");
      note.append(...clone.childNodes);
    });
    sup.after(note);
  });
  prose.classList.add("has-sidenotes");
}

// ---------- Code blocks: language label + copy ----------
const copyIcon = '<svg class="icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>';

function initCode() {
  document.querySelectorAll(".prose pre > code").forEach((code) => {
    const pre = code.parentElement;
    const host = pre.closest(".highlight") ?? pre;
    if (host === pre) {
      const wrap = document.createElement("div");
      wrap.className = "highlight";
      pre.before(wrap);
      wrap.append(pre);
    }
    const box = pre.parentElement;
    const lang = code.dataset.lang || (code.className.match(/language-(\S+)/) || [])[1] || "";
    const bar = document.createElement("div");
    bar.className = "code-bar";
    const label = document.createElement("span");
    label.textContent = lang === "fallback" ? "" : lang;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy";
    btn.innerHTML = copyIcon + "<span>Copy</span>";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.innerText.replace(/\n$/, ""));
        btn.dataset.copied = "";
        btn.lastChild.textContent = "Copied";
      } catch {
        btn.lastChild.textContent = "Press ⌘C";
        getSelection().selectAllChildren(code);
      }
      setTimeout(() => { delete btn.dataset.copied; btn.lastChild.textContent = "Copy"; }, 1800);
    });
    bar.append(label, btn);
    box.classList.add("code-has-bar");
    box.prepend(bar);
  });
}

// ---------- Click-to-zoom images ----------
function initZoom() {
  const imgs = document.querySelectorAll(".prose img[data-zoom]");
  if (!imgs.length) return;
  let open = null;

  const close = () => {
    if (!open) return;
    const { img, clone, backdrop } = open;
    open = null;
    backdrop.classList.remove("is-open");
    clone.style.transform = "translate(0, 0) scale(1)";
    document.querySelector("main").inert = false;
    const done = () => { clone.remove(); backdrop.remove(); img.style.visibility = ""; img.focus({ preventScroll: true }); };
    if (reduceMotion.matches) done(); else setTimeout(done, 420);
    removeEventListener("scroll", close);
  };

  const zoom = (img) => {
    const r = img.getBoundingClientRect();
    const backdrop = document.createElement("div");
    backdrop.className = "zoom-backdrop";
    const clone = img.cloneNode();
    for (const attr of ["data-zoom", "role", "tabindex", "aria-label"]) clone.removeAttribute(attr);
    clone.className = "zoom-img";
    clone.alt = img.alt;
    Object.assign(clone.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.append(backdrop, clone);
    img.style.visibility = "hidden";
    document.querySelector("main").inert = true;

    const natW = img.naturalWidth || r.width * 2;
    const natH = img.naturalHeight || r.height * 2;
    const margin = 32;
    const scale = Math.min((innerWidth - margin * 2) / r.width, (innerHeight - margin * 2) / r.height, Math.max(natW / r.width, 1.0001) * 1.5);
    const tx = (innerWidth - r.width * scale) / 2 - r.left;
    const ty = (innerHeight - r.height * scale) / 2 - r.top;
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      clone.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    });
    open = { img, clone, backdrop };
    backdrop.addEventListener("click", close);
    clone.addEventListener("click", close);
    addEventListener("scroll", close, { passive: true });
  };

  imgs.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `Zoom image: ${img.alt}`);
    img.addEventListener("click", () => zoom(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); zoom(img); }
    });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

// ---------- Archive: filter by category in place ----------
function initArchiveFilter() {
  const group = document.querySelector(".filter");
  if (!group) return;
  const chips = [...group.querySelectorAll(".chip")];
  const rows = [...document.querySelectorAll(".archive-row")];
  const years = [...document.querySelectorAll(".archive-year")];
  const empty = document.querySelector(".filter-empty");

  const apply = (key) => {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === key)));
    rows.forEach((r) => { r.hidden = !!key && !r.dataset.cats.split(" ").includes(key); });
    let any = false;
    years.forEach((y) => {
      const visible = y.querySelectorAll(".archive-row:not([hidden])").length;
      y.hidden = visible === 0;
      const count = y.querySelector(".archive-year-count");
      if (count) count.textContent = visible;
      any ||= visible > 0;
    });
    if (empty) empty.hidden = any;
  };

  const choose = (chip) => {
    const key = chip.dataset.filter;
    history.replaceState(null, "", key ? `#${key}` : location.pathname);
    apply(key);
  };
  chips.forEach((chip) => {
    chip.addEventListener("click", (e) => { e.preventDefault(); choose(chip); });
    chip.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); choose(chip); } });
  });
  const initial = decodeURIComponent(location.hash.slice(1));
  if (initial && chips.some((c) => c.dataset.filter === initial)) apply(initial);
}

initTheme();
initMenu();
initSlash();
initProgress();
initSidenotes();
initScrollSpy();
initCode();
initZoom();
initArchiveFilter();
