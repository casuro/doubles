import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { frameHost } from "./host";
import { Glyph, SiteControls } from "./icons";
import type { BrowserHost, BrowserTab, BrowserTheme } from "./types";
import "./browser.css";

// A Chrome window: the tab strip (Chrome's Mac layout, tabs in the title
// row), the toolbar and the address field, and the page area. The pages are
// a real browser's: the host lays the live page of the tab in front over the
// page area while this window is in front, and sends a still of it to show
// while another window covers it. Nothing here loads or draws a page.

/** The most tabs a host usually lets the browser hold, across all its windows. The host says how many are left (`tabsLeft`). */
export const BROWSER_MAX_TABS = 8;
/** How long the window waits for its first tabs before saying there is no browser, when the host says nothing. */
const UNAVAILABLE_AFTER_MS = 5000;

export interface BrowserProps {
  /** This window's number (1, 2, ...), unique among the browser windows open at once. */
  win: number;
  /** In front and showing: the host's live page is laid over the page area. */
  front: boolean;
  theme?: BrowserTheme;
  /** The radius of the window's bottom corners, which the live page is cut to. Default 16. */
  radius?: number;
  /** Room kept free at the start of the tab strip for the desktop's window buttons (the strip starts at least 10px in). Default 0. */
  controlsInset?: number;
  /** The host closed the window's last tab: close this window. */
  onClose: () => void;
  /** The host brought this window forward (an agent used one of its tabs). */
  onFocus?: () => void;
  /** Where the browser is; the parent page by default (`frameHost()`). */
  host?: BrowserHost;
  className?: string;
  style?: CSSProperties;
}

const shortUrl = (url: string) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Browser({ win, front, theme = "light", radius = 16, controlsInset = 0, onClose, onFocus, host = frameHost(), className, style }: BrowserProps) {
  const slot = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [tabs, setTabs] = useState<BrowserTab[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [tabsLeft, setTabsLeft] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [typing, setTyping] = useState(false);
  const [corners, setCorners] = useState<[string, string]>(["transparent", "transparent"]);
  const [still, setStill] = useState<string | null>(null);
  const [heard, setHeard] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  // The address follows the tab in front; what is being typed stays while the same page is shown.
  const shownFor = useRef("");
  const actions = useRef({ onClose, onFocus });
  actions.current = { onClose, onFocus };
  const placement = useRef({ front, radius, theme });
  placement.current = { front, radius, theme };
  const live = front && host.placesPages;

  // What the host says about this window.
  useEffect(() => host.listen((n) => {
    if (n.win !== win) return;
    if (n.still) setStill(n.still);
    if (n.focus) actions.current.onFocus?.();
    if (n.corners) setCorners(n.corners);
    if (n.tabsLeft !== undefined) setTabsLeft(n.tabsLeft);
    if (n.tabs) {
      setHeard(true);
      setUnavailable(false);
      setTabs(n.tabs);
      setActive(n.active ?? null);
      const now = n.tabs.find((t) => t.id === n.active);
      const key = now ? `${now.id} ${now.url}` : "";
      if (key !== shownFor.current) { shownFor.current = key; setAddress(now?.url ?? ""); }
    }
    if (n.unavailable && !n.tabs) setUnavailable(true);
    if (n.focusAddress) { input.current?.focus(); input.current?.select(); }
    if (n.closeWindow) actions.current.onClose();
  }), [host, win]);

  // Where the page area is, every frame (the window moves, resizes, animates), told when it changes.
  // The theme goes once the window has been shown: the host opens the browser on the first showing.
  useEffect(() => {
    let last = "", shown = false, themeSent = "", frame = 0;
    const tick = () => {
      const el = slot.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const { front: inFront, radius: corner, theme: mode } = placement.current;
        const show = inFront && r.width > 0 && r.height > 0;
        const next = JSON.stringify([show, r.left, r.top, r.width, r.height, corner]);
        if (next !== last) {
          last = next;
          host.send({ win, show, x: r.left, y: r.top, w: r.width, h: r.height, r: corner });
          if (show) shown = true;
        }
        if (shown && themeSent !== mode) { themeSent = mode; host.send({ win, theme: mode }); }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); host.send({ win, closed: true }); };
  }, [host, win]);

  // A window first shown and never answered has no browser behind it (a host that says so is believed at once).
  useEffect(() => {
    if (!front || heard) return;
    const t = setTimeout(() => setUnavailable(true), UNAVAILABLE_AFTER_MS);
    return () => clearTimeout(t);
  }, [front, heard]);

  const now = tabs.find((t) => t.id === active);
  const noMoreTabs = tabsLeft === 0;
  const menuAt = (menu: "tabs" | "more", e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    host.send({ win, menu, x: menu === "more" ? r.right - 200 : r.left, y: r.bottom + 4 });
  };
  // No form: an episode's frame may not submit one, so Enter is read here.
  const onAddressKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && address.trim()) { e.preventDefault(); host.send({ win, nav: address.trim() }); input.current?.blur(); }
    if (e.key === "Escape") { e.preventDefault(); setAddress(now?.url ?? ""); requestAnimationFrame(() => input.current?.select()); }
  };

  return (
    <div className={["kit-browser", className].filter(Boolean).join(" ")} data-theme={theme} style={style}>
      <div className="strip" role="tablist" aria-label="Tabs" data-window-drag style={{ paddingLeft: Math.max(10, controlsInset) }}>
        <button type="button" className="search" aria-label="Search tabs" onClick={(e) => menuAt("tabs", e)}><Glyph name="chevron" size={16} /></button>
        {tabs.map((t, i) => {
          const on = t.id === active;
          const sep = !on && tabs[i + 1]?.id !== active;
          return (
            <div key={t.id} role="tab" aria-selected={on} aria-label={t.title || "New Tab"} className={`tab${on ? " on" : ""}${sep ? " sep" : ""}`}
              onPointerDown={(e) => { if (e.button === 0) host.send({ win, tab: "select", id: t.id }); }}
              onAuxClick={(e) => { if (e.button === 1) host.send({ win, tab: "close", id: t.id }); }}>
              <span className="fav">{t.favicon ? <img src={t.favicon} alt="" width={16} height={16} /> : <Glyph name="globe" size={16} />}</span>
              <span className="title">{t.title || "New Tab"}</span>
              <button type="button" className="x" aria-label={`Close ${t.title || "New Tab"}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => host.send({ win, tab: "close", id: t.id })}>
                <Glyph name="close" size={13} />
              </button>
            </div>
          );
        })}
        <button type="button" className="plus" aria-label={noMoreTabs ? "New tab (no more tabs can open)" : "New tab"} title={noMoreTabs ? "No more tabs can open" : "New tab"}
          disabled={noMoreTabs} onClick={() => host.send({ win, tab: "new" })}><Glyph name="plus" /></button>
      </div>
      <div className="bar">
        <button type="button" className="tool" aria-label="Back" disabled={!now?.back} onClick={() => host.send({ win, nav: "back" })}><Glyph name="back" /></button>
        <button type="button" className="tool" aria-label="Forward" disabled={!now?.forward} onClick={() => host.send({ win, nav: "forward" })}><Glyph name="forward" /></button>
        {now?.loading
          ? <button type="button" className="tool" aria-label="Stop" onClick={() => host.send({ win, nav: "stop" })}><Glyph name="close" /></button>
          : <button type="button" className="tool" aria-label="Reload" disabled={!now} onClick={() => host.send({ win, nav: "reload" })}><Glyph name="reload" /></button>}
        <div className={`omni${typing ? " typing" : ""}`}>
          <span className="chip"><SiteControls /></span>
          <input ref={input} aria-label="Address" placeholder="Search Google or type a URL" spellCheck={false} autoComplete="off"
            value={typing ? address : shortUrl(address)}
            onChange={(e) => setAddress(e.target.value)}
            onFocus={(e) => { setTyping(true); e.target.select(); }}
            onBlur={() => setTyping(false)}
            onKeyDown={onAddressKey} />
        </div>
        <button type="button" className="tool" aria-label="Menu" onClick={(e) => menuAt("more", e)}><Glyph name="more" /></button>
      </div>
      {/* Under the live page's rounded top corners sits the page's own colour, so the page meets the toolbar square. */}
      <div ref={slot} className="page" data-casuro-remote style={{ background: `linear-gradient(90deg, ${corners[0]} 50%, ${corners[1]} 50%), var(--bar)` }}>
        {!live && still && <img src={still} alt="" draggable={false} />}
        {unavailable && <p className="none">The browser is not available here.</p>}
      </div>
    </div>
  );
}
