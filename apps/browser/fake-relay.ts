import type {
  BrowserInput,
  BrowserOpenOptions,
  BrowserPush,
  BrowserSession,
  BrowserTab,
  BrowserViewport,
  CasuroBrowser,
} from "./types";

// A stand-in for the browser behind the window, for trying the window with
// nothing running: it speaks the same WebSocket protocol as the real one
// (hello and ready, binary frames, tabs, page, blocked, events, closed) over
// an object shaped like a WebSocket, and serves a tiny made-up web on
// example.org, drawn onto a canvas and sent as JPEG frames: up to eight
// tabs, each with its own page and history, links (one opens a new tab), a
// search field, a long page to scroll, a page with an icon, a link to a
// site that is not allowed and one to a download. It can be told to close for being idle or
// to drop its connection. It runs in the page: no network, no server.

/** The part of a WebSocket the protocol needs. */
export interface SocketLike {
  binaryType: string;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen: (() => void) | null;
  /** A string, or an ArrayBuffer for a frame. */
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code: number; reason: string }) => void) | null;
  onerror: (() => void) | null;
}

export interface FakeRelayOptions {
  /** The token `hello` must carry; any non-empty token when left out. */
  token?: string;
  viewport?: BrowserViewport;
  /** The first page. Default https://example.org/ */
  start?: string;
  /** Hosts that may be visited. Default ["example.org"]. */
  allow?: string[];
  /** Closes the browser after this long without input. Default 10 minutes. */
  idleMs?: number;
  /** How long a page takes to load. Default 250 ms. */
  loadMs?: number;
}

/** Where something is drawn on the page now, in the page's pixels. */
export interface FakeRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FakeRelay {
  /** Opens a connection, as `new WebSocket(url)` would. */
  (url: string): SocketLike;
  /** Ends the session as the real browser does: `closed` with the reason, then the socket closes. */
  close(reason?: "idle" | "limit" | "crashed"): void;
  /** The connection drops with no word; `refuse` connections after it fail too. */
  drop(options?: { refuse?: number }): void;
  /** Where the link, button or field with this name is on screen now, or null. */
  find(name: string): FakeRegion | null;
  /** The page shown now. */
  readonly current: { tab: string; url: string; title: string };
  /** The open tabs in order. */
  readonly tabs: { id: string; url: string; title: string; active: boolean }[];
}

type Region = FakeRegion & { kind: "link" | "field" | "button"; name: string; href?: string; newTab?: boolean };
interface Drawn {
  title: string;
  height: number;
  regions: Region[];
}
interface Entry {
  url: string;
  scroll: number;
}
interface Field {
  value: string;
  focused: boolean;
  atFocus: string;
}
interface Tab {
  id: string;
  history: Entry[];
  index: number;
  loading: { url: string; timer: ReturnType<typeof setTimeout> } | null;
  drawn: Drawn;
  field: Field;
}
type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const INK = "#1f2328";
const QUIET = "#59636e";
const LINK = "#0b57d0";
const LINE = "#d1d9e0";
const MAX_TEXT = 2000;
const MAX_TABS = 8;
/** The team page's icon: a 16px green dot, as a PNG, so nothing is fetched. */
const TEAM_ICON =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAZ0lEQVR42mPQXeLHQAnGJigLxB1AfBmIf0HxZaiYLCEDUqAa/uPAv6BqsBqQgkcjOk5BN0CWgM3YXCKLbEAHCZphuAPZgMtkGHAZ2YBfZBjwi6oGUOwFigOR4mikOCFRJSlTJTORjAGQG7kUWJFaMgAAAABJRU5ErkJggg==";

/** The icon the relay would have made for a page: only the team page has one. */
function faviconOf(url: string): string | undefined {
  try {
    const u = new URL(url);
    return u.pathname.replace(/\/+$/, "") === "/team" ? TEAM_ICON : undefined;
  } catch {
    return undefined;
  }
}
const TOTAL_MS = 45 * 60_000;

const LONG_PARAGRAPHS = Array.from(
  { length: 36 },
  (_, i) =>
    `${i + 1}. Field notes are written on the day, in plain words, by whoever was there. ` +
    "They say what was seen, what was done about it and what is still open, so that someone " +
    "reading them a year later can pick up the thread without asking anyone.",
);
const TEAM = [
  ["Ada Moreno", "Editor"],
  ["Kenji Watanabe", "Field researcher"],
  ["Priya Raman", "Data and maps"],
  ["Tomas Lind", "Photography"],
  ["Nia Okoro", "Archive"],
];

/** The made-up site's pages, drawn at the given scroll. */
function drawPage(ctx: Ctx, url: URL, vp: BrowserViewport, scroll: number, field: Field): Drawn {
  const regions: Region[] = [];
  const W = vp.width;
  const col = Math.min(760, W - 64);
  const left = Math.round((W - col) / 2);
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, vp.width, vp.height);
  ctx.translate(0, -scroll);
  ctx.textBaseline = "alphabetic";

  const text = (s: string, x: number, y: number, size: number, color = INK, weight = 400) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
    return ctx.measureText(s).width;
  };
  const wrap = (s: string, x: number, y: number, size: number, width: number, color = INK) => {
    const lineHeight = Math.round(size * 1.55);
    ctx.font = `400 ${size}px ${FONT}`;
    let line = "";
    let yy = y;
    for (const word of s.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > width && line) {
        text(line, x, yy, size, color);
        line = word;
        yy += lineHeight;
      } else line = next;
    }
    if (line) text(line, x, yy, size, color);
    return yy + lineHeight;
  };
  const link = (name: string, href: string, x: number, y: number, size = 17, newTab = false) => {
    const w = text(name, x, y, size, LINK, 500);
    ctx.fillStyle = LINK;
    ctx.fillRect(x, y + 3, w, 1);
    regions.push({ kind: "link", name, href, ...(newTab ? { newTab } : {}), x: x - 2, y: y - size - 2, width: w + 4, height: size + 10 });
    return w;
  };

  // The site's header, on every page.
  ctx.fillStyle = "#f6f8fa";
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = LINE;
  ctx.fillRect(0, 63, W, 1);
  ctx.fillStyle = "#2da44e";
  ctx.beginPath();
  ctx.arc(left + 12, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  text("Field Notes", left + 34, 38, 18, INK, 700);
  ctx.font = `500 15px ${FONT}`;
  let hx = left + col;
  for (const [name, href] of [["Search", "https://example.org/search"], ["Team", "https://example.org/team"], ["Home", "https://example.org/"]] as const) {
    hx -= ctx.measureText(name).width;
    link(name, href, hx, 38, 15);
    hx -= 24;
  }

  let y = 128;
  let title = "Field Notes";
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (path === "/") {
    text("Field Notes", left, y, 40, INK, 700);
    y += 44;
    y = wrap("A small archive of notes from the field, kept by a team of five. Start with one of these:", left, y, 18, col, QUIET);
    y += 12;
    const items: [string, string, boolean?][] = [
      ["Meet the team", "https://example.org/team"],
      ["Search the archive", "https://example.org/search"],
      ["A long read", "https://example.org/long"],
      ["A long read, in a new tab", "https://example.org/long", true],
      ["Wikipedia", "https://en.wikipedia.org/wiki/Main_Page"],
      ["Download the 2026 report (PDF)", "https://example.org/report-2026.pdf"],
    ];
    for (const [name, href, newTab] of items) {
      ctx.fillStyle = QUIET;
      ctx.fillRect(left + 2, y - 7, 5, 5);
      link(name, href, left + 20, y, 17, newTab);
      y += 40;
    }
  } else if (path === "/team") {
    title = "Team - Field Notes";
    text("Team", left, y, 36, INK, 700);
    y += 56;
    for (const [name, role] of TEAM) {
      ctx.fillStyle = "#eaeef2";
      ctx.beginPath();
      ctx.arc(left + 22, y - 6, 22, 0, Math.PI * 2);
      ctx.fill();
      text(name.split(" ").map((p) => p[0]).join(""), left + 11, y - 1, 15, QUIET, 600);
      text(name, left + 60, y - 10, 18, INK, 600);
      text(role, left + 60, y + 12, 15, QUIET);
      y += 68;
    }
    link("Back to the start", "https://example.org/", left, y);
    y += 40;
  } else if (path === "/search") {
    const q = url.searchParams.get("q");
    title = q ? `${q} - Search - Field Notes` : "Search - Field Notes";
    text("Search the archive", left, y, 36, INK, 700);
    y += 40;
    const fw = Math.min(520, col - 120);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = field.focused ? LINK : "#8c959f";
    ctx.lineWidth = field.focused ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(left + 0.5, y + 0.5, fw, 44, 8);
    ctx.fill();
    ctx.stroke();
    regions.push({ kind: "field", name: "Search the archive", x: left, y, width: fw, height: 44 });
    const typed = field.value ? text(field.value, left + 14, y + 28, 17, INK) : (text("Search the archive", left + 14, y + 28, 17, "#8c959f"), 0);
    if (field.focused) {
      ctx.fillStyle = INK;
      ctx.fillRect(left + 15 + typed, y + 12, 1.5, 21);
    }
    ctx.fillStyle = "#1f883d";
    ctx.beginPath();
    ctx.roundRect(left + fw + 12, y, 96, 44, 8);
    ctx.fill();
    text("Search", left + fw + 32, y + 28, 16, "#ffffff", 600);
    regions.push({ kind: "button", name: "Search", x: left + fw + 12, y, width: 96, height: 44 });
    y += 84;
    if (q) {
      text(`Results for "${q}"`, left, y, 20, INK, 600);
      y += 36;
      for (const [i, hit] of ["Notes from the river survey", "Spring count, north meadow", "What the archive keeps"].entries()) {
        link(hit, `https://example.org/long#${i + 1}`, left, y);
        y += 26;
        y = wrap(`Matched "${q}" in the notes. ${LONG_PARAGRAPHS[i].slice(3, 90)}...`, left, y, 15, col, QUIET);
        y += 10;
      }
    }
  } else if (path === "/long") {
    title = "A long read - Field Notes";
    text("A long read", left, y, 36, INK, 700);
    y += 44;
    for (const p of LONG_PARAGRAPHS) y = wrap(p, left, y, 18, col) + 14;
    link("Back to the start", "https://example.org/", left, y + 10);
    y += 60;
  } else {
    title = "Not found - Field Notes";
    text("Not found", left, y, 36, INK, 700);
    y += 44;
    y = wrap(`There is no page at ${url.pathname}.`, left, y, 18, col, QUIET) + 8;
    link("Back to the start", "https://example.org/", left, y);
    y += 40;
  }
  ctx.restore();
  return { title, height: Math.max(vp.height, y + 64), regions };
}

class FakeSocket implements SocketLike {
  binaryType = "blob";
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;
  private readonly receive: (socket: FakeSocket, data: string) => void;
  private readonly gone: (socket: FakeSocket) => void;
  constructor(receive: (socket: FakeSocket, data: string) => void, gone: (socket: FakeSocket) => void) {
    this.receive = receive;
    this.gone = gone;
  }
  send(data: string) {
    if (!this.closed) this.receive(this, data);
  }
  close(code = 1000, reason = "") {
    this.end(code, reason);
  }
  /** A message to the client, delivered later and in order, as a network would. */
  deliver(data: string | ArrayBuffer) {
    if (this.closed) return;
    setTimeout(() => {
      if (!this.closed) this.onmessage?.({ data });
    }, 0);
  }
  end(code: number, reason: string) {
    if (this.closed) return;
    this.closed = true;
    this.gone(this);
    setTimeout(() => this.onclose?.({ code, reason }), 0);
  }
}

type Row = Record<string, unknown>;

export function createFakeRelay(options: FakeRelayOptions = {}): FakeRelay {
  const viewport = options.viewport ?? { width: 1280, height: 800 };
  const allow = (options.allow ?? ["example.org"]).map((h) => h.toLowerCase());
  const startUrl = options.start ?? `https://${allow[0]}/`;
  const idleMs = options.idleMs ?? 10 * 60_000;
  const loadMs = options.loadMs ?? 250;

  let client: FakeSocket | null = null;
  let refuse = 0;
  // The browser's state; after `closed`, the next hello starts a new one.
  let live = false;
  let expiresAt = 0;
  let tabs: Tab[] = [];
  let active: Tab = blankTab("t1");
  let nextTab = 1;
  let frameN = 0;
  let unacked = new Set<number>();
  let rendering = false;
  let dirty = false;
  let downOn: Region | null = null;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  let rows: Row[] = [];
  let flushTimer: ReturnType<typeof setInterval> | null = null;

  const makeCanvas = (): OffscreenCanvas | HTMLCanvasElement =>
    typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(viewport.width, viewport.height) : Object.assign(document.createElement("canvas"), viewport);
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d") as Ctx;
  // Tabs not showing are drawn here, to know their titles, so the picture
  // being sent is never drawn over.
  let scratch: Ctx | null = null;
  const scratchCtx = () => (scratch ??= makeCanvas().getContext("2d") as Ctx);

  function blankTab(id: string): Tab {
    return {
      id,
      history: [{ url: "about:blank", scroll: 0 }],
      index: 0,
      loading: null,
      drawn: { title: "", height: viewport.height, regions: [] },
      field: { value: "", focused: false, atFocus: "" },
    };
  }
  const entryOf = (t: Tab): Entry | undefined => t.history[t.index];
  const urlOf = (t: Tab) => (t.loading ? t.loading.url : (entryOf(t)?.url ?? "about:blank"));
  const sendJson = (data: Record<string, unknown>) => client?.deliver(JSON.stringify(data));

  function viewName(t: Tab, url: string) {
    let host = url;
    try {
      host = new URL(url).host || url;
    } catch {
      // An address that does not parse is named as it is.
    }
    return `Browser › ${t.drawn.title || host}`.slice(0, 80);
  }
  function row(kind: string, actor: string, action: string, payload: Row, target?: { role: string; name: string }, t: Tab = active) {
    rows.push({
      kind,
      actor,
      action,
      ...(target ? { target } : {}),
      payload: { ...payload, tab: t.id },
      view: viewName(t, entryOf(t)?.url ?? ""),
      clientTime: Date.now(),
    });
    if (!flushTimer) flushTimer = setInterval(flushRows, 1000);
  }
  function flushRows() {
    if (!rows.length || !client) {
      if (flushTimer) clearInterval(flushTimer);
      flushTimer = null;
      return;
    }
    while (rows.length) sendJson({ t: "events", events: rows.splice(0, 50) });
  }
  function screenRow(t: Tab) {
    const url = entryOf(t)?.url ?? "";
    if (!url || url === "about:blank") return;
    const text = `${t.drawn.title}. ${t.drawn.regions.map((r) => r.name).join(". ")}`;
    row("context", "app", "screen", { text: text.slice(0, 2000), url: url.slice(0, 500) }, undefined, t);
  }

  function pageMessage() {
    const t = active;
    sendJson({
      t: "page",
      tab: t.id,
      url: urlOf(t),
      title: t.drawn.title,
      loading: !!t.loading,
      canGoBack: t.index > 0,
      canGoForward: t.index < t.history.length - 1,
    });
  }
  function tabsMessage() {
    sendJson({
      t: "tabs",
      tabs: tabs.map((t) => {
        const favicon = faviconOf(entryOf(t)?.url ?? "");
        return { id: t.id, title: t.drawn.title, url: urlOf(t), loading: !!t.loading, ...(favicon ? { favicon } : {}) };
      }),
      active: active.id,
    });
  }

  function redraw(t: Tab, c: Ctx = ctx) {
    const e = entryOf(t);
    if (!e || e.url === "about:blank") {
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, viewport.width, viewport.height);
      t.drawn = { title: "", height: viewport.height, regions: [] };
      return;
    }
    t.drawn = drawPage(c, new URL(e.url), viewport, e.scroll, t.field);
  }

  // Draws the showing tab and sends it, unless two frames are still
  // unacknowledged; then it is sent when one is, so the newest picture is
  // never lost.
  function sendFrame() {
    if (!client) return;
    if (rendering || unacked.size >= 2) {
      dirty = true;
      return;
    }
    dirty = false;
    rendering = true;
    redraw(active);
    const to = client;
    const encoded =
      "convertToBlob" in canvas
        ? canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 })
        : new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/jpeg", 0.9));
    encoded
      .then((blob) => blob.arrayBuffer())
      .then((jpeg) => {
        rendering = false;
        if (to !== client) return;
        const n = ++frameN;
        const out = new Uint8Array(9 + jpeg.byteLength);
        const view = new DataView(out.buffer);
        view.setUint8(0, 1);
        view.setUint32(1, n);
        view.setUint16(5, viewport.width);
        view.setUint16(7, viewport.height);
        out.set(new Uint8Array(jpeg), 9);
        unacked.add(n);
        to.deliver(out.buffer);
        if (dirty) sendFrame();
      })
      .catch(() => {
        rendering = false;
      });
  }

  function verdict(raw: string): { ok: true; url: string } | { ok: false; reason: string } {
    const typed = raw.trim();
    if (typed === "about:blank") return { ok: true, url: typed };
    if (!typed || /\s/.test(typed)) return { ok: false, reason: "not_a_url" };
    const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(typed) ? typed : `https://${typed}`;
    let url: URL;
    try {
      url = new URL(withScheme);
    } catch {
      return { ok: false, reason: "not_a_url" };
    }
    if (url.protocol !== "https:") return { ok: false, reason: "not_https" };
    if (!url.hostname.includes(".")) return { ok: false, reason: "not_a_url" };
    if (!allow.includes(url.hostname.toLowerCase().replace(/\.$/, ""))) return { ok: false, reason: "not_allowed" };
    if (/\.pdf$/i.test(url.pathname)) return { ok: false, reason: "download" };
    return { ok: true, url: url.href };
  }

  function refused(url: string, reason: string) {
    sendJson({ t: "blocked", url, reason });
    row("notification", "app", "navigation_blocked", { url: url.slice(0, 500), reason });
  }

  function load(t: Tab, url: string, move: "push" | "replace" | number) {
    if (t.loading) clearTimeout(t.loading.timer);
    const timer = setTimeout(() => {
      t.loading = null;
      if (move === "push") {
        t.history = t.history.slice(0, t.index + 1);
        t.history.push({ url, scroll: 0 });
        t.index = t.history.length - 1;
      } else if (move === "replace") t.history[t.index] = { url, scroll: 0 };
      else {
        t.index = move;
        t.history[t.index].scroll = 0;
      }
      t.field = { value: "", focused: false, atFocus: "" };
      if (t === active) {
        redraw(t);
        pageMessage();
        sendFrame();
      } else redraw(t, scratchCtx());
      tabsMessage();
      row("view", "candidate", "navigated", { to: viewName(t, url), url: url.slice(0, 500), title: t.drawn.title }, undefined, t);
      setTimeout(() => {
        if (t !== active || entryOf(t)?.url !== url || t.loading) return;
        screenRow(t);
      }, 700);
    }, loadMs);
    t.loading = { url, timer };
    if (t === active) pageMessage();
    tabsMessage();
  }

  function goto(raw: string | undefined) {
    const v = verdict(raw ?? "");
    if (!v.ok) return refused(raw ?? "", v.reason);
    load(active, v.url, "push");
  }

  /** A tab from the window's + (`button`), or a link asking for a new window (`link`), placed after `after`. */
  function openTab(raw: string | undefined, from: "button" | "link", after?: Tab) {
    let url = startUrl;
    if (raw) {
      const v = verdict(raw);
      if (v.ok) url = v.url;
      // A page may not open a window on an address it could not visit.
      else if (from === "link") return refused(raw, "popup");
    }
    if (tabs.length >= MAX_TABS) return refused(raw ?? "", "too_many_tabs");
    blurField();
    const t = blankTab(`t${nextTab++}`);
    const at = after ? tabs.indexOf(after) + 1 : tabs.length;
    tabs.splice(at > 0 ? at : tabs.length, 0, t);
    active = t;
    row("view", "candidate", "tab_opened", { url: url.slice(0, 500), title: "", from });
    tabsMessage();
    pageMessage();
    sendFrame();
    load(t, url, "replace");
  }

  function activateTab(id: unknown) {
    const t = tabs.find((x) => x.id === id);
    if (!t || t === active) return;
    blurField();
    active = t;
    downOn = null;
    tabsMessage();
    pageMessage();
    sendFrame();
    row("view", "candidate", "tab_switched", { url: urlOf(t).slice(0, 500), title: t.drawn.title });
    screenRow(t);
  }

  function closeTab(id: unknown) {
    const i = tabs.findIndex((x) => x.id === id);
    // The last tab cannot be closed: the message is dropped.
    if (i < 0 || tabs.length <= 1) return;
    const t = tabs[i];
    if (t.loading) clearTimeout(t.loading.timer);
    t.loading = null;
    if (t === active) blurField();
    row("view", "candidate", "tab_closed", { url: urlOf(t).slice(0, 500), title: t.drawn.title }, undefined, t);
    tabs.splice(i, 1);
    if (t === active) {
      active = tabs[i - 1] ?? tabs[i];
      downOn = null;
      tabsMessage();
      pageMessage();
      sendFrame();
    } else tabsMessage();
  }

  function regionAt(x: number, y: number): Region | null {
    const sy = y + (entryOf(active)?.scroll ?? 0);
    return active.drawn.regions.find((r) => x >= r.x && x < r.x + r.width && sy >= r.y && sy < r.y + r.height) ?? null;
  }

  function blurField() {
    const field = active.field;
    if (!field.focused) return;
    field.focused = false;
    if (field.value !== field.atFocus) {
      row("input", "candidate", "typed", { value: field.value.slice(0, 500), chars: field.value.length, url: entryOf(active)?.url ?? "" }, { role: "textbox", name: "Search the archive" });
    }
    sendFrame();
  }

  function submitSearch(by: { role: string; name: string }) {
    const value = active.field.value;
    blurField();
    row("submit", "candidate", "submitted", { value: value.slice(0, 500), url: entryOf(active)?.url ?? "" }, by);
    goto(`https://example.org/search?q=${encodeURIComponent(value)}`);
  }

  function click(r: Region | null) {
    if (r?.kind !== "field") blurField();
    if (!r) return;
    row("click", "candidate", "clicked", { url: entryOf(active)?.url ?? "" }, { role: r.kind === "field" ? "textbox" : r.kind, name: r.name });
    if (r.kind === "link" && r.href) {
      if (r.newTab) openTab(r.href, "link", active);
      else goto(r.href);
    } else if (r.kind === "button") submitSearch({ role: "button", name: r.name });
    else if (r.kind === "field" && !active.field.focused) {
      active.field.focused = true;
      active.field.atFocus = active.field.value;
      sendFrame();
    }
  }

  function scrollBy(dy: number) {
    const e = entryOf(active);
    if (!e) return;
    const next = Math.min(Math.max(0, active.drawn.height - viewport.height), Math.max(0, e.scroll + dy));
    if (next === e.scroll) return;
    e.scroll = next;
    sendFrame();
  }

  function touched() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => relay.close("idle"), idleMs);
  }

  function input(m: BrowserInput) {
    touched();
    const field = active.field;
    switch (m.t) {
      case "pointer":
        if (m.kind === "down" && m.button === "left") downOn = regionAt(m.x, m.y);
        else if (m.kind === "up" && m.button === "left") {
          const r = regionAt(m.x, m.y);
          click(r && r === downOn ? r : null);
          downOn = null;
        }
        return;
      case "wheel":
        return scrollBy(m.dy);
      case "key":
        if (m.kind !== "down") return;
        if (field.focused) {
          if (m.key === "Backspace") field.value = field.value.slice(0, -1);
          else if (m.key === "Enter") return submitSearch({ role: "textbox", name: "Search the archive" });
          else if (m.key === "Tab" || m.key === "Escape") return blurField();
          else if (m.text && m.text !== "\r") field.value = (field.value + m.text).slice(0, MAX_TEXT);
          else return;
          return sendFrame();
        }
        if (m.key === "ArrowDown") scrollBy(40);
        else if (m.key === "ArrowUp") scrollBy(-40);
        else if (m.key === "PageDown" || m.key === " ") scrollBy(viewport.height - 80);
        else if (m.key === "PageUp") scrollBy(-(viewport.height - 80));
        return;
      case "text":
        if (!field.focused) return;
        field.value = (field.value + m.text).slice(0, MAX_TEXT);
        return sendFrame();
      case "nav": {
        const t = active;
        const e = entryOf(t);
        if (m.action === "goto") return goto(m.url);
        if (m.action === "stop") {
          if (t.loading) clearTimeout(t.loading.timer);
          t.loading = null;
          pageMessage();
          return tabsMessage();
        }
        if (m.action === "reload" && e) return load(t, e.url, t.index);
        if (m.action === "back" && t.index > 0) return load(t, t.history[t.index - 1].url, t.index - 1);
        if (m.action === "forward" && t.index < t.history.length - 1) return load(t, t.history[t.index + 1].url, t.index + 1);
        return;
      }
      case "tab":
        if (m.action === "new") return openTab(m.url, "button");
        if (m.action === "activate") return activateTab(m.id);
        if (m.action === "close") return closeTab(m.id);
        return;
    }
  }

  function receive(socket: FakeSocket, data: string) {
    let m: Record<string, unknown>;
    try {
      m = JSON.parse(data) as Record<string, unknown>;
    } catch {
      socket.deliver(JSON.stringify({ t: "error", code: "bad_message", message: "Not JSON" }));
      return;
    }
    if (socket !== client) {
      if (m.t !== "hello") return socket.end(4401, "hello first");
      const ok = typeof m.token === "string" && m.token !== "" && (options.token === undefined || m.token === options.token);
      if (!ok) return socket.end(4401, "bad token");
      // A second client replaces the first, which is told why.
      if (client) {
        const old = client;
        old.deliver(JSON.stringify({ t: "closed", reason: "replaced" }));
        setTimeout(() => old.end(4409, "replaced"), 0);
      }
      client = socket;
      unacked = new Set();
      rendering = false;
      touched();
      if (!live) {
        live = true;
        expiresAt = Date.now() + TOTAL_MS;
        nextTab = 1;
        active = blankTab(`t${nextTab++}`);
        tabs = [active];
        frameN = 0;
        rows = [];
        sendJson({ t: "ready", v: 1, viewport, allow, idleMs, expiresAt });
        redraw(active);
        tabsMessage();
        pageMessage();
        sendFrame();
        load(active, startUrl, "replace");
      } else {
        sendJson({ t: "ready", v: 1, viewport, allow, idleMs, expiresAt });
        tabsMessage();
        pageMessage();
        sendFrame();
      }
      return;
    }
    switch (m.t) {
      case "ping":
        return sendJson({ t: "pong" });
      case "ack":
        unacked.delete(Number(m.n));
        if (dirty) sendFrame();
        return;
      case "pointer":
      case "wheel":
      case "key":
      case "text":
      case "nav":
      case "tab":
        return input(m as unknown as BrowserInput);
      default:
        sendJson({ t: "error", code: "bad_message", message: "Unknown message" });
    }
  }

  const relay = ((_url: string) => {
    const socket = new FakeSocket(receive, (s) => {
      if (s === client) client = null;
    });
    if (refuse > 0) {
      refuse--;
      setTimeout(() => {
        socket.onerror?.();
        socket.end(1006, "");
      }, 0);
      return socket;
    }
    setTimeout(() => {
      if (socket.closed) return;
      socket.onopen?.();
      // No hello within five seconds: the connection is dropped.
      setTimeout(() => {
        if (socket !== client && !socket.closed) socket.end(4408, "no hello");
      }, 5000);
    }, 0);
    return socket;
  }) as unknown as FakeRelay;

  relay.close = (reason = "idle") => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = null;
    for (const t of tabs) {
      if (t.loading) clearTimeout(t.loading.timer);
      t.loading = null;
    }
    const to = client;
    if (to) {
      flushRows();
      to.deliver(JSON.stringify({ t: "closed", reason }));
      setTimeout(() => to.end(4410, reason), 0);
    }
    live = false;
  };
  relay.drop = (opts) => {
    refuse = opts?.refuse ?? 0;
    client?.end(1006, "");
  };
  relay.find = (name) => {
    const r = active.drawn.regions.find((x) => x.name === name);
    return r ? { x: r.x, y: r.y - (entryOf(active)?.scroll ?? 0), width: r.width, height: r.height } : null;
  };
  Object.defineProperty(relay, "current", { get: () => ({ tab: active.id, url: entryOf(active)?.url ?? "", title: active.drawn.title }) });
  Object.defineProperty(relay, "tabs", { get: () => tabs.map((t) => ({ id: t.id, url: urlOf(t), title: t.drawn.title, active: t === active })) });
  return relay;
}

/**
 * `window.casuro.browser` over a fake relay with nothing of Casuro's in
 * between: it says hello, turns binary frames into `frame` pushes (and
 * acknowledges each), and passes `tabs`, `page`, `blocked` and `closed` on. The
 * relay's `events` are dropped, as the real host keeps them from the page.
 * It does not reconnect: a dropped connection closes the session as `lost`.
 */
export function fakeCasuroBrowser(relay: FakeRelay = createFakeRelay(), token = "fake"): CasuroBrowser {
  let current: Promise<BrowserSession> | null = null;
  return {
    open(_options?: BrowserOpenOptions) {
      if (current) return current;
      const handlers = new Set<(data: BrowserPush) => void>();
      const push = (data: BrowserPush) => handlers.forEach((h) => h(data));
      let done = false;
      const pending = new Promise<BrowserSession>((resolve, reject) => {
        const socket = relay("wss://relay.invalid/");
        socket.binaryType = "arraybuffer";
        const finish = (reason: string) => {
          if (done) return;
          done = true;
          current = null;
          push({ type: "state", state: "closed", reason });
          reject(new Error("The browser could not be opened."));
        };
        socket.onopen = () => socket.send(JSON.stringify({ t: "hello", token, v: 1 }));
        socket.onclose = () => finish("lost");
        socket.onmessage = ({ data }) => {
          if (data instanceof ArrayBuffer) {
            const view = new DataView(data);
            if (data.byteLength < 9 || view.getUint8(0) !== 1) return;
            const n = view.getUint32(1);
            push({ type: "frame", n, width: view.getUint16(5), height: view.getUint16(7), jpeg: data.slice(9) });
            socket.send(JSON.stringify({ t: "ack", n }));
            return;
          }
          if (typeof data !== "string") return;
          const m = JSON.parse(data) as Record<string, unknown>;
          if (m.t === "ready") {
            resolve({
              viewport: m.viewport as BrowserViewport,
              allow: m.allow as string[],
              idleMs: Number(m.idleMs),
              expiresAt: Number(m.expiresAt),
              send: (message) => {
                if (!done) socket.send(JSON.stringify(message));
              },
              on: (handler) => {
                handlers.add(handler);
                return () => handlers.delete(handler);
              },
              close: async () => {
                done = true;
                current = null;
                socket.close(1000, "closed");
              },
            });
          } else if (m.t === "page") {
            push({
              type: "page",
              ...(typeof m.tab === "string" ? { tab: m.tab } : {}),
              url: String(m.url),
              title: String(m.title),
              loading: !!m.loading,
              canGoBack: !!m.canGoBack,
              canGoForward: !!m.canGoForward,
            });
          } else if (m.t === "tabs") {
            push({ type: "tabs", tabs: m.tabs as BrowserTab[], active: String(m.active) });
          } else if (m.t === "blocked") {
            push({ type: "blocked", url: String(m.url), reason: String(m.reason) });
          } else if (m.t === "closed") {
            finish(String(m.reason));
          }
        };
      });
      current = pending;
      return pending;
    },
  };
}
