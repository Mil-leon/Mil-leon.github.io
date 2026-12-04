// Search: Fuse.js (bundled by PaperMod) over /index.json, results rendered as wall labels.
import * as params from "@params";

const input = document.getElementById("searchInput");
const list = document.getElementById("searchResults");
const status = document.getElementById("searchStatus");
const opts = params.fuseOpts || {};
let fuse = null;
let active = -1;

const idle = "Type to search titles, summaries, and full text.";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function render(results, query) {
  list.replaceChildren();
  active = -1;
  if (!query) { status.textContent = idle; return; }
  status.textContent = results.length
    ? `${results.length} ${results.length === 1 ? "post" : "posts"} for “${query}”`
    : `Nothing matches “${query}”. Try a shorter word or a tag.`;
  results.forEach(({ item }, i) => {
    const li = el("li", "entry");
    li.style.setProperty("--i", i);
    const label = el("p", "entry-label");
    label.append(el("time", "", item.date));
    const body = el("div", "entry-body");
    const h = el("h2", "entry-title");
    const a = el("a");
    a.append(el("span", "", item.title));
    a.href = item.permalink;
    h.append(a);
    body.append(h);
    if (item.summary) body.append(el("p", "entry-summary", item.summary));
    if (item.categories?.length || item.tags?.length) {
      const meta = el("p", "entry-meta");
      (item.categories || []).forEach((c) => meta.append(el("span", "entry-cat", c)));
      (item.tags || []).forEach((t) => meta.append(el("span", "", `#${t}`)));
      body.append(meta);
    }
    li.append(label, body);
    list.append(li);
  });
}

function move(delta) {
  const items = [...list.children];
  if (!items.length) return;
  items[active]?.classList.remove("is-active");
  active = Math.max(-1, Math.min(items.length - 1, active + delta));
  if (active === -1) { input.focus(); return; }
  items[active].classList.add("is-active");
  items[active].querySelector("a").focus();
}

function search() {
  const q = input.value.trim();
  render(fuse && q ? fuse.search(q, { limit: opts.limit || 12 }) : [], q);
}

async function init() {
  if (!input) return;
  try {
    const res = await fetch(params.index);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    fuse = new Fuse(data, {
      keys: opts.keys || ["title", "summary", "content"],
      threshold: opts.threshold ?? 0.35,
      ignoreLocation: opts.ignorelocation ?? true,
      minMatchCharLength: opts.minmatchcharlength ?? 2,
    });
    input.disabled = false;
    input.focus();
    const q = new URLSearchParams(location.search).get("q");
    if (q) { input.value = q; search(); }
  } catch {
    status.textContent = "Search could not load. Refresh the page to try again.";
  }
}

let timer;
input?.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 120); });
document.addEventListener("keydown", (e) => {
  const inSearch = document.activeElement === input || list.contains(document.activeElement);
  if (!inSearch) return;
  if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
  else if (e.key === "Escape") { input.value = ""; render([], ""); input.focus(); }
});

init();
