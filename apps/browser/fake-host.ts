import type { BrowserHost, BrowserNotice, BrowserRequest, BrowserTab, BrowserTheme } from "./types";

// A host with no browser behind it, for trying the window's chrome: it keeps
// tabs and history for each window as a real host does and answers with a
// drawn still of each page (its title and address), since it has no live
// page to lay over the window.

interface FakeTab { id: number; history: string[]; at: number }
interface FakeWindow { order: number[]; active: number | null }

function titleOf(url: string): string {
  if (!url) return "New Tab";
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

function picture(url: string, theme: BrowserTheme): string {
  const [bg, ink, soft] = theme === "dark" ? ["#202124", "#e3e3e3", "#9aa0a6"] : ["#ffffff", "#1f1f1f", "#5f6368"];
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="${bg}"/>`
    + `<text x="600" y="380" font-family="-apple-system, system-ui, sans-serif" font-size="40" font-weight="600" fill="${ink}" text-anchor="middle">${esc(titleOf(url))}</text>`
    + `<text x="600" y="430" font-family="-apple-system, system-ui, sans-serif" font-size="20" fill="${soft}" text-anchor="middle">${esc(url || "A new tab")}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Turns what was typed into an address the way a browser does, without searching. */
function typed(text: string): string {
  const t = text.trim();
  if (/^https?:\/\//i.test(t)) return t;
  return `https://${t.includes(".") ? t : `${t}.example.org`}/`;
}

export function createFakeHost(options: { start?: string; maxTabs?: number } = {}): BrowserHost {
  const start = options.start ?? "https://example.org/";
  const maxTabs = options.maxTabs ?? 8;
  const listeners = new Set<(n: BrowserNotice) => void>();
  const windows = new Map<number, FakeWindow>();
  const tabs = new Map<number, FakeTab>();
  let nextTab = 1, theme: BrowserTheme = "light";

  const tell = (n: BrowserNotice) => setTimeout(() => { for (const l of listeners) l(n); }, 0);
  const urlOf = (t: FakeTab) => t.history[t.at];
  function say(win: number) {
    const w = windows.get(win);
    if (!w) return;
    const list: BrowserTab[] = w.order.map((id) => {
      const t = tabs.get(id)!;
      return { id, url: urlOf(t), title: titleOf(urlOf(t)), favicon: null, loading: false, back: t.at > 0, forward: t.at < t.history.length - 1 };
    });
    tell({ win, tabs: list, active: w.active });
    const front = w.active == null ? undefined : tabs.get(w.active);
    if (front) tell({ win, still: picture(urlOf(front), theme) });
  }
  function newTab(win: number, url: string) {
    const w = windows.get(win);
    if (!w) return;
    if (tabs.size >= maxTabs) return tell({ win, full: true });
    const id = nextTab++;
    tabs.set(id, { id, history: [url], at: 0 });
    w.order.push(id);
    w.active = id;
    say(win);
    if (!url) tell({ win, focusAddress: true });
  }

  return {
    placesPages: false,
    listen(handler) {
      listeners.add(handler);
      return () => listeners.delete(handler);
    },
    send(r: BrowserRequest) {
      if ("theme" in r) { theme = r.theme; for (const win of windows.keys()) say(win); return; }
      if ("closed" in r) { for (const id of windows.get(r.win)?.order ?? []) tabs.delete(id); windows.delete(r.win); return; }
      if ("show" in r) {
        if (r.show && !windows.has(r.win)) { windows.set(r.win, { order: [], active: null }); newTab(r.win, windows.size === 1 ? start : ""); }
        return;
      }
      const w = windows.get(r.win);
      if (!w) return;
      if ("tab" in r) {
        if (r.tab === "new") return newTab(r.win, "");
        if (r.tab === "select") { if (w.order.includes(r.id)) { w.active = r.id; say(r.win); } return; }
        const at = w.order.indexOf(r.id);
        if (at < 0) return;
        w.order.splice(at, 1);
        tabs.delete(r.id);
        if (!w.order.length) { windows.delete(r.win); return tell({ win: r.win, closeWindow: true }); }
        if (w.active === r.id) w.active = w.order[Math.min(at, w.order.length - 1)];
        return say(r.win);
      }
      if ("nav" in r) {
        const t = w.active == null ? undefined : tabs.get(w.active);
        if (!t) return;
        if (r.nav === "back") t.at = Math.max(0, t.at - 1);
        else if (r.nav === "forward") t.at = Math.min(t.history.length - 1, t.at + 1);
        else if (r.nav !== "reload") { t.history = [...t.history.slice(0, t.at + 1), typed(r.nav)]; t.at = t.history.length - 1; }
        return say(r.win);
      }
      // "menu": a real host opens its own menu; this one has none.
    },
  };
}
