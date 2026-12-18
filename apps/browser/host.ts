import type { BrowserHost, BrowserNotice, BrowserRequest, BrowserTab } from "./types";

// The host of a page shown in a frame: the parent page, spoken to with
// postMessage. Every message carries `__browserWindow: true`; only messages
// from the parent are read, and only the fields the protocol has.

const TAG = "__browserWindow";

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function readTab(v: unknown): BrowserTab | null {
  if (!isRecord(v) || typeof v.id !== "number") return null;
  return {
    id: v.id,
    url: typeof v.url === "string" ? v.url : "",
    title: typeof v.title === "string" ? v.title : "",
    favicon: typeof v.favicon === "string" && v.favicon.startsWith("data:image/") ? v.favicon : null,
    loading: v.loading === true,
    back: v.back === true,
    forward: v.forward === true,
  };
}

/** A notice from whatever the host posted, or null when it is not one. */
export function readNotice(data: unknown): BrowserNotice | null {
  if (!isRecord(data) || data[TAG] !== true) return null;
  const n: BrowserNotice = {};
  if (typeof data.win === "number") n.win = data.win;
  if (Array.isArray(data.tabs)) {
    n.tabs = data.tabs.map(readTab).filter((t): t is BrowserTab => t !== null);
    n.active = typeof data.active === "number" ? data.active : null;
  }
  if (typeof data.tabsLeft === "number" && Number.isFinite(data.tabsLeft)) n.tabsLeft = Math.max(0, Math.floor(data.tabsLeft));
  if (Array.isArray(data.corners) && data.corners.length === 2) n.corners = [String(data.corners[0]), String(data.corners[1])];
  if (typeof data.still === "string" && data.still.startsWith("data:image/")) n.still = data.still;
  if (data.focus === true) n.focus = true;
  if (data.focusAddress === true) n.focusAddress = true;
  if (data.closeWindow === true) n.closeWindow = true;
  if (data.full === true) n.full = true;
  if (data.newWindow === true) n.newWindow = true;
  if (data.windowsFull === true) n.windowsFull = true;
  if (data.unavailable === true) {
    n.unavailable = true;
    if (typeof data.reason === "string") n.reason = data.reason.slice(0, 300);
  }
  return n;
}

let parentHost: BrowserHost | null = null;

/**
 * The parent page as the host. In a page with no parent (opened on its own) nothing answers, and
 * the window says the browser is not available.
 */
export function frameHost(): BrowserHost {
  if (parentHost) return parentHost;
  const framed = typeof window !== "undefined" && window.parent !== window;
  parentHost = {
    placesPages: true,
    send(request: BrowserRequest) {
      if (framed) window.parent.postMessage({ [TAG]: true, ...request }, "*");
    },
    listen(handler) {
      if (!framed) return () => {};
      const onMessage = (e: MessageEvent) => {
        if (e.source !== window.parent) return;
        const notice = readNotice(e.data);
        if (notice) handler(notice);
      };
      window.addEventListener("message", onMessage);
      return () => window.removeEventListener("message", onMessage);
    },
  };
  return parentHost;
}
