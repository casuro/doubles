import { BROWSER_MAX_TABS } from "./Browser";
import type { BrowserHost, BrowserNotice, BrowserRequest, BrowserTab, BrowserTheme } from "./types";
import { BROWSER_MAX_WINDOWS } from "./use-browser-windows";

// A host with no browser behind it, for trying the window's chrome: it keeps
// tabs and history for each window as a real host does and answers with a
// drawn still of each page (its title and address), since it has no live
// page to lay over the window. Its limits answer as a real host's do: how
// many tabs are left, a window past the most it takes told there is no
// browser, New Window refused, and a page that takes a moment to load.

/** `loading` is the timer that ends the load in progress, if one is. */
interface FakeTab { id: number; history: string[]; at: number; loading?: ReturnType<typeof setTimeout> }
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

export interface FakeHostOptions {
  /** The first window's first tab. */
  start?: string;
  /** The most tabs across all windows; the windows are told how many are left. Default 8. */
  maxTabs?: number;
  /** The most windows the host takes; one more is told it has no browser, and New Window is refused. Default 4. */
  maxWindows?: number;
  /** How long a page takes to load, while Reload is Stop. Default 1500. */
  loadMs?: number;
  /** Every window is told at once that there is no browser, with this reason (`"no_browser"`). */
  unavailable?: string;
}

export function createFakeHost(options: FakeHostOptions = {}): BrowserHost {
  const start = options.start ?? "https://example.org/";
  const maxTabs = options.maxTabs ?? BROWSER_MAX_TABS;
  const maxWindows = options.maxWindows ?? BROWSER_MAX_WINDOWS;
  const loadMs = options.loadMs ?? 1500;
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
      return { id, url: urlOf(t), title: titleOf(urlOf(t)), favicon: null, loading: t.loading !== undefined, back: t.at > 0, forward: t.at < t.history.length - 1 };
    });
    tell({ win, tabs: list, active: w.active, tabsLeft: Math.max(0, maxTabs - tabs.size) });
    const front = w.active == null ? undefined : tabs.get(w.active);
    if (front) tell({ win, still: picture(urlOf(front), theme) });
  }
  const sayAll = () => { for (const win of windows.keys()) say(win); };
  function stop(t: FakeTab) {
    clearTimeout(t.loading);
    t.loading = undefined;
  }
  /** The tab starts loading its address, and is done after `loadMs` unless stopped. */
  function load(win: number, t: FakeTab) {
    stop(t);
    t.loading = setTimeout(() => { t.loading = undefined; say(win); }, loadMs);
  }
  function newTab(win: number, url: string) {
    const w = windows.get(win);
    if (!w) return;
    if (tabs.size >= maxTabs) return tell({ win, full: true });
    const id = nextTab++;
    tabs.set(id, { id, history: [url], at: 0 });
    w.order.push(id);
    w.active = id;
    sayAll();
    if (!url) tell({ win, focusAddress: true });
  }
  function dropTab(id: number) {
    const t = tabs.get(id);
    if (t) stop(t);
    tabs.delete(id);
  }

  return {
    placesPages: false,
    listen(handler) {
      listeners.add(handler);
      return () => listeners.delete(handler);
    },
    send(r: BrowserRequest) {
      if ("theme" in r) { theme = r.theme; sayAll(); return; }
      if ("closed" in r) {
        if (!windows.has(r.win)) return;
        for (const id of windows.get(r.win)!.order) dropTab(id);
        windows.delete(r.win);
        return sayAll();
      }
      if ("show" in r) {
        if (!r.show || windows.has(r.win)) return;
        if (options.unavailable) return tell({ win: r.win, unavailable: true, reason: options.unavailable });
        if (windows.size >= maxWindows) return tell({ win: r.win, unavailable: true, reason: "too_many_windows" });
        windows.set(r.win, { order: [], active: null });
        newTab(r.win, windows.size === 1 ? start : "");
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
        dropTab(r.id);
        if (!w.order.length) { windows.delete(r.win); tell({ win: r.win, closeWindow: true }); return sayAll(); }
        if (w.active === r.id) w.active = w.order[Math.min(at, w.order.length - 1)];
        return sayAll();
      }
      if ("nav" in r) {
        const t = w.active == null ? undefined : tabs.get(w.active);
        if (!t) return;
        if (r.nav === "stop") stop(t);
        else {
          if (r.nav === "back") t.at = Math.max(0, t.at - 1);
          else if (r.nav === "forward") t.at = Math.min(t.history.length - 1, t.at + 1);
          else if (r.nav !== "reload") { t.history = [...t.history.slice(0, t.at + 1), typed(r.nav)]; t.at = t.history.length - 1; }
          load(r.win, t);
        }
        return say(r.win);
      }
      // "menu": a real host opens its own menu. This one has none: the three-dot button is its
      // New Window, which a host answers with `newWindow`, or `windowsFull` when it takes no more.
      if (r.menu === "more") tell(windows.size >= maxWindows ? { windowsFull: true } : { newWindow: true });
    },
  };
}
