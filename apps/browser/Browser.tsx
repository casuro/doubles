import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import * as I from "./icons";
import type { BrowserButton, BrowserMods, BrowserTab } from "./types";
import { BROWSER_MAX_TABS, type BrowserApi } from "./use-browser";
import "./browser.css";

// A web browser window: a strip of tabs, Back, Forward, Reload and the
// address field, and the page itself, a picture of a real page that
// runs elsewhere. What the person does on the picture (pointer, wheel, keys,
// paste) is sent to that page; nothing is read out of it.

export interface BrowserProps {
  browser: BrowserApi;
}

/** Why a navigation was refused, in plain words. */
export function blockedSentence(reason: string): string {
  switch (reason) {
    case "not_allowed":
      return "This site is not available in this episode.";
    case "not_https":
      return "Only secure (https) pages open here.";
    case "not_a_url":
      return "That is not a web address.";
    case "download":
      return "Downloads are not available in this episode.";
    case "popup":
      return "The page tried to open a window that is not available here.";
    case "too_many_tabs":
      return "No more tabs can be opened.";
    default:
      return "This page could not be opened.";
  }
}

/** Why the browser closed, in plain words. */
export function closedSentence(reason: string | undefined, idleMs: number): string {
  switch (reason) {
    case "idle": {
      const minutes = Math.max(1, Math.round(idleMs / 60_000));
      return idleMs > 0
        ? `The browser closed after ${minutes} minute${minutes === 1 ? "" : "s"} without use.`
        : "The browser closed after a while without use.";
    }
    case "limit":
      return "The browser reached its time limit.";
    case "lost":
      return "The connection to the browser was lost.";
    case "replaced":
      return "The browser was opened in another window.";
    case "crashed":
      return "The browser stopped working.";
    default:
      return "The browser closed.";
  }
}

/** The address as Chrome shows it when not editing: no https://, no lone slash. */
function shownAddress(url: string): string {
  if (!url || url === "about:blank") return "";
  return url.replace(/^https:\/\//, "").replace(/^([^/?#]+)\/$/, "$1");
}

function hostOf(url: string): string {
  try {
    return new URL(url).host || url;
  } catch {
    return url;
  }
}

/** What a tab is called: its title, else its host, else "New tab". */
export function tabName(tab: Pick<BrowserTab, "title" | "url">): string {
  if (tab.title) return tab.title;
  if (tab.url && tab.url !== "about:blank") return shownAddress(tab.url);
  return "New tab";
}

/** Only an image the host made into a `data:` URL is shown: nothing is loaded from the network. */
const iconOf = (favicon: string | undefined) => (favicon && /^data:image\//i.test(favicon) ? favicon : undefined);

interface TabStripProps {
  tabs: BrowserTab[];
  activeTab: string;
  working: boolean;
  canOpenTab: boolean;
  onActivate(id: string): void;
  onClose(id: string): void;
  onNew(): void;
}

// The strip of tabs, in the shape of Chrome's: the tab that is showing is
// joined to the toolbar, the rest sit quietly on the strip. Tabs share the
// width evenly; as they narrow the title goes first, then the close button
// of the tabs not showing, as in Chrome.
function TabStrip({ tabs, activeTab, working, canOpenTab, onActivate, onClose, onNew }: TabStripProps) {
  const refs = useRef(new Map<string, HTMLDivElement>());
  const closable = tabs.length > 1;

  const focusAt = (i: number) => {
    const tab = tabs[(i + tabs.length) % tabs.length];
    if (tab) refs.current.get(tab.id)?.focus();
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>, i: number, id: string) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      focusAt(e.key === "Home" ? 0 : tabs.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (working && id !== activeTab) onActivate(id);
    } else if (e.key === "Delete" && closable && working) {
      e.preventDefault();
      onClose(id);
      focusAt(i === tabs.length - 1 ? i - 1 : i + 1);
    }
  };

  return (
    <div className="kb-tabs">
      <div className="kb-tablist" role="tablist" aria-label="Tabs">
        {tabs.map((tab, i) => {
          const selected = tab.id === activeTab;
          const name = tabName(tab);
          const icon = iconOf(tab.favicon);
          return (
            <div
              key={tab.id}
              ref={(el) => {
                if (el) refs.current.set(tab.id, el);
                else refs.current.delete(tab.id);
              }}
              className="kb-tab"
              role="tab"
              aria-selected={selected}
              aria-label={name}
              title={name}
              tabIndex={selected ? 0 : -1}
              data-closable={closable || undefined}
              onMouseDown={(e) => {
                // Middle-click closes; left-click shows. Neither reaches the page.
                if (e.button === 1) e.preventDefault();
                if (e.button !== 0 || (e.target as Element).closest(".kb-tab-close")) return;
                if (working && !selected) onActivate(tab.id);
              }}
              onAuxClick={(e) => {
                if (e.button !== 1) return;
                e.preventDefault();
                if (closable && working) onClose(tab.id);
              }}
              onKeyDown={(e) => onKeyDown(e, i, tab.id)}
            >
              <span className="kb-tab-shape" aria-hidden="true" />
              <span className="kb-tab-inner">
              <span className="kb-tab-icon" aria-hidden="true">
                {tab.loading && working ? (
                  <span className="kb-tab-spinner" />
                ) : icon ? (
                  <img src={icon} alt="" width={16} height={16} draggable={false} />
                ) : (
                  <I.Globe />
                )}
              </span>
              <span className="kb-tab-title">{name}</span>
              {closable && (
                <button
                  type="button"
                  className="kb-tab-close"
                  aria-label="Close tab"
                  title="Close tab"
                  tabIndex={-1}
                  disabled={!working}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose(tab.id);
                  }}
                >
                  <I.Close />
                </button>
              )}
              </span>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="kb-new-tab"
        aria-label="New tab"
        title={tabs.length >= BROWSER_MAX_TABS ? "No more tabs can be opened" : "New tab"}
        disabled={!canOpenTab}
        onClick={onNew}
      >
        <I.Plus />
      </button>
    </div>
  );
}

const modsOf = (e: { altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }): BrowserMods =>
  (e.altKey ? 1 : 0) | (e.ctrlKey ? 2 : 0) | (e.metaKey ? 4 : 0) | (e.shiftKey ? 8 : 0);

const BUTTONS: BrowserButton[] = ["left", "middle", "right"];
const buttonOf = (b: number): BrowserButton => BUTTONS[b] ?? "none";

/** One printable character (a letter, a digit, an emoji), not a named key like "Enter". */
const printable = (key: string) => [...key].length === 1;

const DOUBLE_CLICK_MS = 500;
const DOUBLE_CLICK_SLOP = 4;
const LINE_PX = 40;
const MAX_TEXT = 2000;

export function Browser({ browser }: BrowserProps) {
  const { status, page, tabs, activeTab, blocked, pictured, drawer, send, nav, goto } = browser;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const address = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const selectOnMouseUp = useRef(false);
  // Set once the person types in the field, so the select-all that follows
  // focus never swallows what they typed before it ran.
  const edited = useRef(false);
  const live = status === "open" || status === "reconnecting";
  const working = status === "open";

  // The page's input, wired natively: the wheel must be non-passive so the
  // episode's own page does not scroll, and pointer moves are sent at most
  // once per animation frame.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let moveFrame = 0;
    let pendingMove: { x: number; y: number; buttons: number; mods: BrowserMods } | null = null;
    let wheelFrame = 0;
    let wheel: { x: number; y: number; dx: number; dy: number; mods: BrowserMods } | null = null;
    let lastDown = { at: 0, x: 0, y: 0, button: -1, count: 0 };
    let clicks = 1;
    const held = new Map<string, { key: string; code: string }>();

    // Client coordinates to the canvas's CSS pixels, allowing for a window
    // that is scaled (a desktop drawn smaller than its pixels).
    const local = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const kx = r.width ? el.clientWidth / r.width : 1;
      const ky = r.height ? el.clientHeight / r.height : 1;
      return { x: (e.clientX - r.left) * kx, y: (e.clientY - r.top) * ky };
    };
    const at = (e: MouseEvent, clamp = false) => {
      const p = local(e);
      return drawer.toViewport(p.x, p.y, clamp);
    };
    const flushMove = () => {
      if (moveFrame) cancelAnimationFrame(moveFrame);
      moveFrame = 0;
      const m = pendingMove;
      pendingMove = null;
      if (m) send({ t: "pointer", kind: "move", x: m.x, y: m.y, button: "none", buttons: m.buttons, clicks: 0, mods: m.mods });
    };
    const flushWheel = () => {
      if (wheelFrame) cancelAnimationFrame(wheelFrame);
      wheelFrame = 0;
      const w = wheel;
      wheel = null;
      if (w && (w.dx || w.dy)) send({ t: "wheel", x: w.x, y: w.y, dx: Math.round(w.dx), dy: Math.round(w.dy), mods: w.mods });
    };

    const onPointerDown = (e: PointerEvent) => {
      // Keeps the episode page from selecting text or starting a drag; the
      // canvas takes focus itself so keys go to the remote page.
      e.preventDefault();
      el.focus({ preventScroll: true });
      const p = at(e);
      if (!p) return;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that is already gone cannot be captured; the down still counts.
      }
      const c = local(e);
      const again =
        e.button === lastDown.button &&
        e.timeStamp - lastDown.at < DOUBLE_CLICK_MS &&
        Math.abs(c.x - lastDown.x) <= DOUBLE_CLICK_SLOP &&
        Math.abs(c.y - lastDown.y) <= DOUBLE_CLICK_SLOP;
      clicks = again ? lastDown.count + 1 : 1;
      lastDown = { at: e.timeStamp, x: c.x, y: c.y, button: e.button, count: clicks };
      flushMove();
      send({ t: "pointer", kind: "down", x: p.x, y: p.y, button: buttonOf(e.button), buttons: e.buttons, clicks, mods: modsOf(e) });
    };
    const onPointerMove = (e: PointerEvent) => {
      const p = at(e, e.buttons !== 0);
      if (!p) return;
      pendingMove = { x: p.x, y: p.y, buttons: e.buttons, mods: modsOf(e) };
      if (!moveFrame) moveFrame = requestAnimationFrame(flushMove);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      const p = at(e, true);
      flushMove();
      if (p) send({ t: "pointer", kind: "up", x: p.x, y: p.y, button: buttonOf(e.button), buttons: e.buttons, clicks, mods: modsOf(e) });
    };
    const onPointerCancel = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const p = at(e, true);
      flushMove();
      if (p) send({ t: "pointer", kind: "up", x: p.x, y: p.y, button: "left", buttons: 0, clicks, mods: 0 });
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = at(e, true);
      if (!p) return;
      const k = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? drawer.viewport.height : 1;
      wheel = { x: p.x, y: p.y, dx: (wheel?.dx ?? 0) + e.deltaX * k, dy: (wheel?.dy ?? 0) + e.deltaY * k, mods: modsOf(e) };
      if (!wheelFrame) wheelFrame = requestAnimationFrame(flushWheel);
    };
    const onContextMenu = (e: Event) => e.preventDefault();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      // The person's own browser keeps its shortcuts (copy, new tab, find);
      // a paste arrives as a paste event and is sent as text.
      if ((e.metaKey || e.ctrlKey) && printable(e.key)) return;
      e.preventDefault();
      const text = printable(e.key) && !e.ctrlKey && !e.metaKey ? e.key : e.key === "Enter" ? "\r" : undefined;
      held.set(e.code || e.key, { key: e.key, code: e.code });
      send({ t: "key", kind: "down", key: e.key, code: e.code, ...(text ? { text } : {}), mods: modsOf(e), ...(e.repeat ? { repeat: true } : {}) });
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const id = e.code || e.key;
      if (!held.has(id)) return;
      held.delete(id);
      e.preventDefault();
      send({ t: "key", kind: "up", key: e.key, code: e.code, mods: modsOf(e) });
    };
    // A key still down when the page loses focus would stay down remotely.
    const onBlur = () => {
      for (const k of held.values()) send({ t: "key", kind: "up", key: k.key, code: k.code, mods: 0 });
      held.clear();
    };
    const onPaste = (e: ClipboardEvent) => {
      if (document.activeElement !== el) return;
      const text = e.clipboardData?.getData("text/plain") ?? "";
      if (!text) return;
      e.preventDefault();
      send({ t: "text", text: text.slice(0, MAX_TEXT) });
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("contextmenu", onContextMenu);
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("keyup", onKeyUp);
    el.addEventListener("blur", onBlur);
    document.addEventListener("paste", onPaste);
    return () => {
      if (moveFrame) cancelAnimationFrame(moveFrame);
      if (wheelFrame) cancelAnimationFrame(wheelFrame);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerCancel);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("contextmenu", onContextMenu);
      el.removeEventListener("keydown", onKeyDown);
      el.removeEventListener("keyup", onKeyUp);
      el.removeEventListener("blur", onBlur);
      document.removeEventListener("paste", onPaste);
    };
  }, [drawer, send]);

  const setCanvas = (el: HTMLCanvasElement | null) => {
    canvas.current = el;
    browser.canvasRef(el);
  };

  const onAddressKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const target = (draft ?? page.url).trim();
      if (!target || !working) return;
      goto(target);
      setDraft(null);
      edited.current = false;
      // As in Chrome, the page has the keyboard once you go.
      canvas.current?.focus({ preventScroll: true });
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDraft(null);
      requestAnimationFrame(() => address.current?.select());
    }
  };

  // Another tab is showing: what was being typed belonged to the one left.
  useEffect(() => {
    setDraft(null);
    edited.current = false;
  }, [activeTab]);

  // The value grows to the full address on focus. It is selected in the
  // same turn the longer value is drawn, before any key can arrive, so
  // typing at once replaces the whole address.
  useLayoutEffect(() => {
    if (focused && !edited.current) address.current?.select();
  }, [focused]);

  const secure = page.url.startsWith("https://");
  const addressValue = focused ? (draft ?? page.url) : shownAddress(draft ?? page.url);
  const showLoader = status === "connecting" || (status === "open" && !pictured);
  const ended = status === "closed" || status === "error";

  return (
    <div className="kit-browser" data-status={status}>
      <TabStrip
        tabs={tabs}
        activeTab={activeTab}
        working={working}
        canOpenTab={browser.canOpenTab}
        onActivate={(id) => {
          browser.activateTab(id);
          // As in Chrome, the page has the keyboard once its tab is shown.
          canvas.current?.focus({ preventScroll: true });
        }}
        onClose={browser.closeTab}
        onNew={() => browser.newTab()}
      />
      <div className="kb-toolbar">
        <button type="button" className="kb-btn" aria-label="Back" title="Back" disabled={!working || !page.canGoBack} onClick={() => nav("back")}>
          <I.Back />
        </button>
        <button
          type="button"
          className="kb-btn"
          aria-label="Forward"
          title="Forward"
          disabled={!working || !page.canGoForward}
          onClick={() => nav("forward")}
        >
          <I.Forward />
        </button>
        {page.loading && working ? (
          <button type="button" className="kb-btn" aria-label="Stop" title="Stop loading" onClick={() => nav("stop")}>
            <I.Stop />
          </button>
        ) : (
          <button type="button" className="kb-btn" aria-label="Reload" title="Reload" disabled={!working || !page.url} onClick={() => nav("reload")}>
            <I.Reload />
          </button>
        )}
        <div className="kb-omnibox" data-focused={focused || undefined}>
          <span className="kb-site" aria-hidden="true">
            {secure ? <I.Lock /> : <I.Globe />}
          </span>
          <input
            ref={address}
            className="kb-address"
            aria-label="Address"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Search or type a web address"
            readOnly={!live}
            value={addressValue}
            onChange={(e) => {
              edited.current = true;
              setDraft(e.target.value);
            }}
            onKeyDown={onAddressKey}
            onFocus={() => {
              setFocused(true);
              selectOnMouseUp.current = true;
            }}
            onMouseUp={(e) => {
              // The mouse up that focused the field would clear the selection.
              if (selectOnMouseUp.current) e.preventDefault();
              selectOnMouseUp.current = false;
            }}
            onBlur={() => {
              setFocused(false);
              setDraft(null);
              edited.current = false;
              selectOnMouseUp.current = false;
            }}
          />
        </div>
      </div>
      <div className="kb-progress" data-on={(page.loading && working) || undefined} aria-hidden="true" />
      <div className="kb-page">
        <canvas ref={setCanvas} className="kb-canvas" aria-label="Web page" data-casuro-remote="" tabIndex={0} />

        {status === "reconnecting" && (
          <div className="kb-bar kb-bar-reconnecting" role="status">
            <span className="kb-spinner kb-spinner-small" aria-hidden="true" />
            <span>Reconnecting</span>
          </div>
        )}

        {blocked && live && (
          <div className="kb-bar kb-bar-blocked" role="alert">
            <I.Blocked className="kb-bar-icon" />
            <span className="kb-bar-text">
              {blocked.url && blocked.reason !== "too_many_tabs" && (
                <>
                  <strong>{hostOf(blocked.url)}</strong>{" "}
                </>
              )}
              {blockedSentence(blocked.reason)}
            </span>
            <button type="button" className="kb-bar-close" aria-label="Dismiss" title="Dismiss" onClick={browser.dismissBlocked}>
              <I.Close />
            </button>
          </div>
        )}

        {showLoader && (
          <div className="kb-cover kb-cover-loading" role="status" aria-label="Opening the browser">
            <span className="kb-spinner" aria-hidden="true" />
          </div>
        )}

        {ended && (
          <div className="kb-cover kb-cover-ended" data-picture={pictured || undefined}>
            <div className="kb-ended">
              {status === "closed" ? <I.Offline className="kb-ended-icon" /> : <I.Blocked className="kb-ended-icon" />}
              <p className="kb-ended-text">{status === "closed" ? closedSentence(browser.reason, browser.idleMs) : browser.error}</p>
              <button type="button" className="kb-action" onClick={browser.reopen}>
                {status === "closed" ? "Open again" : "Try again"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
