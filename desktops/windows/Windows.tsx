import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode, type RefObject } from "react";
import * as I from "./icons";
import type { DesktopWindow, Launcher, RecentItem, User } from "./types";
import type { WindowsDesktop } from "./use-windows";
import "./windows.css";

// A Windows 11 (26H2) desktop that fills its box: our own ribbon wallpaper,
// the centered taskbar, the single-page Start (Pinned, Recent, All), and
// windows that drag, resize, snap, minimize to the taskbar and hold any React
// content. Under 760px wide, Start is the home screen and windows open full
// screen.

export interface WindowsProps {
  desktop: WindowsDesktop;
  /** Apps in Start, in order. */
  apps?: Launcher[];
  /** App ids pinned to the taskbar. Default: every app. */
  pinned?: string[];
  user?: User;
  /** Start's Recent section. Default: a few invented documents; [] hides the section. */
  recent?: RecentItem[];
  /** Draws a window that was opened without `content`. */
  renderWindow?: (win: DesktopWindow) => ReactNode;
  className?: string;
  style?: CSSProperties;
}

const DesktopContext = createContext<WindowsDesktop | null>(null);
/** The desktop, from inside a window's content: open more windows, toast, change the theme. */
export function useDesktop() {
  const d = useContext(DesktopContext);
  if (!d) throw new Error("useDesktop() must be used inside <Windows>");
  return d;
}

const UserContext = createContext<User>({ name: "User" });
/** The signed-in person given to <Windows>, for window content such as Settings. */
export function useDesktopUser() {
  return useContext(UserContext);
}

const TASKBAR = 48;

const DEFAULT_RECENT: RecentItem[] = [
  { id: "roadmap", name: "Q4 roadmap draft", detail: "2h ago", icon: <I.FileIcon kind="doc" /> },
  { id: "budget", name: "Hiring budget 2027", detail: "Yesterday at 4:12 PM", icon: <I.FileIcon kind="sheet" /> },
  { id: "deck", name: "Episode builder demo", detail: "Dec 11", icon: <I.FileIcon kind="slides" /> },
  { id: "notes", name: "Interview notes", detail: "Dec 10", icon: <I.FileIcon kind="text" /> },
  { id: "contract", name: "Vendor agreement signed", detail: "Dec 9", icon: <I.FileIcon kind="pdf" /> },
  { id: "shot", name: "Screenshot 2026-12-08", detail: "Dec 8", icon: <I.FileIcon kind="image" /> },
];

export function Windows({ desktop, apps = [], pinned, user = { name: "User" }, recent = DEFAULT_RECENT, renderWindow, className, style }: WindowsProps) {
  const root = useRef<HTMLDivElement>(null);
  const [gesture, setGesture] = useState<string | null>(null);
  const [asleep, setAsleep] = useState(false);
  const [size, setSize] = useState({ width: 1280, height: 800 });
  const { windows, activeId, startOpen } = desktop;

  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => {
      desktop.setBounds(el.clientWidth, el.clientHeight - TASKBAR);
      setSize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [desktop.setBounds]);

  // A click inside a window's iframe never reaches the page: focus that window when focus moves into it.
  useEffect(() => {
    const onBlur = () =>
      setTimeout(() => {
        const win = document.activeElement?.closest<HTMLElement>("[data-kw-window]");
        if (!win || !root.current?.contains(win)) return;
        desktop.setStartOpen(false);
        desktop.focus(win.dataset.kwWindow!);
      });
    addEventListener("blur", onBlur);
    return () => removeEventListener("blur", onBlur);
  }, [desktop.setStartOpen, desktop.focus]);

  const launch = (app: Launcher) => {
    desktop.emit({ type: "launch", app: app.id });
    if (app.window) desktop.open({ id: app.id, title: app.name, icon: app.icon, app: app.id, ...app.window() });
    desktop.setStartOpen(false);
  };
  const byId = new Map(apps.map((a) => [a.id, a]));
  const bar = [...(pinned ?? apps.map((a) => a.id)).map((id) => byId.get(id)).filter((a): a is Launcher => !!a)];
  const extra = windows.filter((w) => !bar.some((a) => a.id === w.app));

  const taskbarClick = (appId: string, fallback?: Launcher) => {
    desktop.setStartOpen(false);
    const win = windows.filter((w) => w.app === appId).sort((a, b) => b.z - a.z)[0];
    if (!win) return fallback && launch(fallback);
    if (win.minimized) desktop.restore(win.id);
    else if (activeId === win.id) desktop.minimize(win.id);
    else desktop.focus(win.id);
  };

  const metaAlone = useRef(false);
  const onKeyDown = (e: KeyboardEvent) => {
    metaAlone.current = e.key === "Meta";
    if (e.ctrlKey && e.key === "Escape") desktop.setStartOpen(!startOpen);
    else if (e.key === "Escape") desktop.setStartOpen(false);
    else if ((e.altKey && e.key === "F4") || (e.ctrlKey && e.key.toLowerCase() === "w")) {
      if (!activeId) return;
      e.preventDefault();
      desktop.close(activeId);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === "Meta" && metaAlone.current) desktop.setStartOpen(!startOpen);
    metaAlone.current = false;
  };

  // Start's "Automatic" size: 8 columns of pins on large screens, 6 on smaller ones
  const columns = size.width >= 1600 && size.height >= 1000 ? 8 : 6;

  return (
    <DesktopContext.Provider value={desktop}>
      <UserContext.Provider value={user}>
      <div
        ref={root}
        className={["kit-windows", gesture && "kw-gesture", className].filter(Boolean).join(" ")}
        data-theme={desktop.theme}
        data-cursor={gesture ?? undefined}
        style={style}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onPointerDown={(e) => {
          if (startOpen && !(e.target as Element).closest(".kw-start, .kw-start-btn")) desktop.setStartOpen(false);
        }}
      >
        <Wallpaper />
        <main className="kw-desktop">
          {windows.map((w) => (
            <Frame key={w.id} win={w} active={w.id === activeId} desktop={desktop} root={root} onGesture={setGesture}>
              {w.content ?? renderWindow?.(w)}
            </Frame>
          ))}
        </main>
        <nav className="kw-taskbar" aria-label="Taskbar">
          <span className="kw-tray-btn kw-weather" aria-label="Weather: 72°F, Sunny">
            <I.Sun />
            <span><b>72°F</b><small>Sunny</small></span>
          </span>
          <div className="kw-tb-center">
            <button className={"kw-tb kw-start-btn" + (startOpen ? " open" : "")} aria-label="Start" onClick={() => desktop.setStartOpen(!startOpen)}>
              <I.StartLogo />
            </button>
            <button className="kw-tb-search kw-start-btn" onClick={() => desktop.setStartOpen(true)}>
              <I.Search />
              <span>Search</span>
            </button>
            <span className="kw-tb kw-taskview" aria-label="Task View" role="img"><I.TaskView /></span>
            {bar.map((a) => (
              <TaskButton key={a.id} app={a.id} label={a.name} icon={a.icon} windows={windows} activeId={activeId} onClick={() => taskbarClick(a.id, a)} />
            ))}
            {extra.map((w) => (
              <TaskButton key={w.id} app={w.app} label={w.title} icon={w.icon} windows={windows} activeId={activeId} onClick={() => taskbarClick(w.app)} />
            ))}
          </div>
          <div className="kw-tray">
            <span className="kw-tray-btn kw-tray-chev" aria-label="Show hidden icons" role="img"><I.ChevronUp /></span>
            <span className="kw-tray-btn kw-tray-status" aria-label="Network, volume and battery" role="img">
              <I.Wifi />
              <I.Volume />
              <I.Battery />
            </span>
            <Clock />
            <span className="kw-tray-btn kw-bell" aria-label="Notifications" role="img"><I.Bell /></span>
          </div>
        </nav>
        <Start
          open={startOpen}
          apps={apps}
          user={user}
          recent={recent}
          columns={columns}
          maxHeight={size.height - TASKBAR - 24}
          onLaunch={launch}
          onSearch={(query) => desktop.emit({ type: "search", query })}
          onPower={() => {
            desktop.setStartOpen(false);
            desktop.emit({ type: "power" });
            setAsleep(true);
          }}
        />
        <div className="kw-toasts">
          {desktop.toasts.map((t) => (
            <button key={t.id} className="kw-toast" onClick={() => { desktop.emit({ type: "toast-click", id: t.id }); desktop.dismissToast(t.id); }}>
              <span className="kw-toast-h">{t.icon}{t.app ?? "Windows"}</span>
              <b>{t.title}</b>
              {t.body && <small>{t.body}</small>}
            </button>
          ))}
        </div>
        {asleep && <button className="kw-sleep" onClick={() => setAsleep(false)}>Click anywhere to wake</button>}
      </div>
      </UserContext.Provider>
    </DesktopContext.Provider>
  );
}

function TaskButton({ app, label, icon, windows, activeId, onClick }: { app: string; label: string; icon: ReactNode; windows: DesktopWindow[]; activeId: string | null; onClick: () => void }) {
  const mine = windows.filter((w) => w.app === app);
  const active = mine.some((w) => w.id === activeId && !w.minimized);
  return (
    <button className={"kw-tb" + (mine.length ? " running" : "") + (active ? " active" : "")} data-kw-app={app} aria-label={label} title={label} onClick={onClick}>
      {icon}
      <span className="kw-ind" />
    </button>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="kw-tray-btn kw-clock">
      <span>{now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
      <span>{now.toLocaleDateString("en-US")}</span>
    </span>
  );
}

const initialsOf = (user: User) => user.initials ?? user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

/** Groups for the All section's category view: a category needs three apps, the rest go to "Other". */
function categories(apps: Launcher[]) {
  const groups = new Map<string, Launcher[]>();
  for (const a of apps) groups.set(a.category ?? "Other", [...(groups.get(a.category ?? "Other") ?? []), a]);
  const out: [string, Launcher[]][] = [];
  const other: Launcher[] = [];
  for (const [name, list] of groups) {
    if (name !== "Other" && list.length >= 3) out.push([name, list]);
    else other.push(...list);
  }
  if (other.length) out.push(["Other", other]);
  return out;
}

function Start({ open, apps, user, recent, columns, maxHeight, onLaunch, onSearch, onPower }: { open: boolean; apps: Launcher[]; user: User; recent: RecentItem[]; columns: number; maxHeight: number; onLaunch: (a: Launcher) => void; onSearch: (q: string) => void; onPower: () => void }) {
  const [q, setQ] = useState("");
  const [allPins, setAllPins] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    setQ("");
    body.current?.scrollTo(0, 0);
    const t = setTimeout(() => input.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);
  const query = q.trim().toLowerCase();
  const matches = apps.filter((a) => a.name.toLowerCase().includes(query));
  const pins = allPins ? apps : apps.slice(0, columns * 2);
  // Two rows of Recent: 3 columns (6 items) with 8 columns of pins, 2 columns (4 items, by CSS) with 6
  const rec = recent.slice(0, 6);
  const style = { "--kw-cols": columns, maxHeight: Math.min(864, Math.max(320, maxHeight)) } as CSSProperties;
  return (
    <section className={"kw-flyout kw-start" + (open ? " open" : "")} data-kw-cols={columns} style={style} aria-label="Start" aria-hidden={!open}>
      <header className="kw-start-head">
        <label className="kw-search">
          <I.Search />
          <input
            ref={input}
            value={q}
            placeholder="Search for apps, settings, and documents"
            onChange={(e) => {
              setQ(e.target.value);
              onSearch(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && matches[0] && onLaunch(matches[0])}
          />
        </label>
        <span className="kw-btn kw-phone" aria-label="Phone Link" role="img"><I.Phone /></span>
      </header>
      <div className="kw-start-body" ref={body}>
        {query ? (
          <>
            <div className="kw-sect">Best match</div>
            <div className="kw-grid">
              {matches.map((a, i) => (
                <button key={a.id} className={"kw-tile kw-btn" + (i === 0 ? " hit" : "")} onClick={() => onLaunch(a)}>
                  {a.icon}
                  <span>{a.name}</span>
                </button>
              ))}
              {!matches.length && <p className="kw-empty">No results for "{q.trim()}"</p>}
            </div>
          </>
        ) : (
          <>
            <div className="kw-sect">
              Pinned
              {apps.length > columns * 2 && (
                <button className="kw-btn kw-sect-btn" onClick={() => setAllPins(!allPins)}>
                  {allPins ? "Show less" : "Show all"}
                  {allPins ? <I.ChevronUp /> : <I.ChevronDown />}
                </button>
              )}
            </div>
            <div className="kw-grid">
              {pins.map((a) => (
                <button key={a.id} className="kw-tile kw-btn" onClick={() => onLaunch(a)}>
                  {a.icon}
                  <span>{a.name}</span>
                </button>
              ))}
            </div>
            {rec.length > 0 && (
              <>
                <div className="kw-sect">
                  Recent
                  <span className="kw-sect-btn" role="img" aria-label="Show all">Show all<I.Chevron /></span>
                </div>
                <div className="kw-recent">
                  {rec.map((r) => (
                    <span key={r.id} className="kw-rec kw-btn">
                      {r.icon ?? <I.FileIcon />}
                      <span>{r.name}<small>{r.detail}</small></span>
                    </span>
                  ))}
                </div>
              </>
            )}
            <div className="kw-sect">
              All
              <span className="kw-sect-btn" role="img" aria-label="View: Category">View: Category<I.ChevronDown /></span>
            </div>
            <div className="kw-cats">
              {categories(apps).map(([name, list]) => (
                <div key={name} className="kw-cat">
                  <div className="kw-cat-box">
                    {list.slice(0, 4).map((a) => (
                      <button key={a.id} className="kw-btn" aria-label={a.name} title={a.name} onClick={() => onLaunch(a)}>{a.icon}</button>
                    ))}
                  </div>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <footer className="kw-start-foot">
        <span className="kw-user kw-btn">
          <span className="kw-avatar">{user.photo ? <img src={user.photo} alt="" /> : initialsOf(user)}</span>
          {user.name}
        </span>
        <button className="kw-power kw-btn" aria-label="Sleep" title="Sleep" onClick={onPower}>
          <I.Power />
        </button>
      </footer>
    </section>
  );
}

/** A window: title bar with caption buttons, drag, resize from edges and corners, minimize to its taskbar button. */
function Frame({ win, active, desktop, root, onGesture, children }: { win: DesktopWindow; active: boolean; desktop: WindowsDesktop; root: RefObject<HTMLDivElement | null>; onGesture: (g: string | null) => void; children: ReactNode }) {
  const el = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(win.minimized);
  const [animating, setAnimating] = useState(false);
  const was = useRef(win.minimized);
  const own = win.titleBar === "content";

  // Fly to and from the taskbar button on minimize and restore
  useLayoutEffect(() => {
    if (was.current === win.minimized) return;
    was.current = win.minimized;
    const frame = el.current!, btn = root.current?.querySelector(`[data-kw-app="${CSS.escape(win.app)}"]`);
    if (!win.minimized) setHidden(false);
    if (!btn) return setHidden(win.minimized);
    const r = frame.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const keys = [{ transform: "none", opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - r.left - r.width / 2}px, ${b.top - r.top - r.height / 2}px) scale(.12)`, opacity: 0 }];
    const anim = frame.animate(win.minimized ? keys : keys.reverse(), { duration: 240, easing: win.minimized ? "cubic-bezier(.5, 0, .9, .6)" : "cubic-bezier(.1, .9, .2, 1)" });
    if (win.minimized) anim.onfinish = () => setHidden(true);
  }, [win.minimized, win.app, root]);

  const toggleMax = () => {
    setAnimating(true);
    setTimeout(() => setAnimating(false), 240);
    desktop.toggleMaximize(win.id);
  };

  const track = (e: RPointerEvent, cursor: string, move: (dx: number, dy: number, ev: PointerEvent) => void, done?: (ev: PointerEvent) => void) => {
    const target = e.currentTarget as HTMLElement, sx = e.clientX, sy = e.clientY;
    target.setPointerCapture(e.pointerId);
    onGesture(cursor);
    const mv = (ev: PointerEvent) => move(ev.clientX - sx, ev.clientY - sy, ev);
    const up = (ev: PointerEvent) => {
      target.removeEventListener("pointermove", mv);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
      onGesture(null);
      done?.(ev);
    };
    target.addEventListener("pointermove", mv);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  const drag = (e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest(".kw-cap")) return;
    const box = root.current!.getBoundingClientRect();
    let ox = win.x, oy = win.y, moved = false;
    track(e, "move", (dx, dy) => {
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved && win.maximized) {
        // Pull a maximized window down: it restores under the pointer, keeping the grab point
        ox = Math.round(e.clientX - box.left - win.width * ((e.clientX - box.left) / box.width));
        oy = 0;
      }
      moved = true;
      desktop.place(win.id, {
        maximized: false,
        x: Math.min(Math.max(ox + dx, 96 - win.width), box.width - 96),
        y: Math.min(Math.max(oy + dy, 0), box.height - TASKBAR - 40),
      });
    }, (ev) => {
      if (moved && ev.clientY - box.top <= 2) toggleMax();
    });
  };

  // A window whose content draws its own title area: its `data-kw-drag` parts move the window
  const isDragArea = (t: Element) => !!t.closest("[data-kw-drag]") && !t.closest("button, input, select, textarea, a, [data-kw-nodrag]");

  const resize = (dir: string) => (e: RPointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const r = { x: win.x, y: win.y, w: win.width, h: win.height }, MW = 360, MH = 240;
    const maxH = root.current!.clientHeight - TASKBAR - r.y;
    track(e, dir, (dx, dy) => {
      let { x, y, w, h } = r;
      if (dir.includes("e")) w = Math.max(MW, r.w + dx);
      if (dir.includes("s")) h = Math.max(MH, Math.min(r.h + dy, maxH));
      if (dir.includes("w")) { w = Math.max(MW, r.w - dx); x = r.x + r.w - w; }
      if (dir.includes("n")) { h = Math.max(MH, r.h - Math.max(dy, -r.y)); y = r.y + r.h - h; }
      desktop.place(win.id, { x, y, width: w, height: h });
    });
  };

  const caps = (
    <span className="kw-caps">
      <button className="kw-cap" aria-label="Minimize" onClick={() => desktop.minimize(win.id)}><I.Minimize /></button>
      <button className="kw-cap" aria-label={win.maximized ? "Restore down" : "Maximize"} onClick={toggleMax}>{win.maximized ? <I.RestoreDown /> : <I.Maximize />}</button>
      <button className="kw-cap close" aria-label="Close" onClick={() => desktop.close(win.id)}><I.Close /></button>
    </span>
  );
  const cls = ["kw-win", own && "kw-own", active && "active", win.maximized && "max", hidden && "minimized", animating && "anim"].filter(Boolean).join(" ");
  return (
    <section
      ref={el}
      className={cls}
      data-kw-window={win.id}
      aria-label={win.title}
      style={win.maximized ? { zIndex: win.z } : { zIndex: win.z, left: win.x, top: win.y, width: win.width, height: win.height }}
      onPointerDownCapture={() => !active && desktop.focus(win.id)}
    >
      {own ? (
        <div
          className="kw-content"
          onPointerDown={(e) => isDragArea(e.target as Element) && drag(e)}
          onDoubleClick={(e) => isDragArea(e.target as Element) && toggleMax()}
        >
          {children}
        </div>
      ) : (
        <>
          <header className="kw-titlebar" onPointerDown={drag} onDoubleClick={(e) => !(e.target as Element).closest(".kw-cap") && toggleMax()}>
            <span className="kw-t-ic">{win.icon}</span>
            <span className="kw-t-name">{win.title}</span>
            {caps}
          </header>
          <div className="kw-content">{children}</div>
        </>
      )}
      {own && caps}
      {["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((d) => <div key={d} className={"kw-rz kw-rz-" + d} onPointerDown={resize(d)} />)}
    </section>
  );
}

/**
 * The wallpaper: our own stand-in for Windows 11's default, not Microsoft's
 * artwork. Layered blue crescents fanning up from below the center, like folds
 * of silk, on a soft sky; drawn for the current theme.
 */
function Wallpaper() {
  const k = "kw" + useId().replace(/[^a-zA-Z0-9]/g, "");
  // A crescent in local coordinates: a long upper edge sweeping right, a shorter inner edge back to the root
  const crescent = "M0 0C70 -300 420 -520 780 -430C880 -405 930 -360 940 -330C760 -400 480 -330 300 -120C230 -40 120 40 0 0Z";
  const folds = [
    { r: -62, s: 0.92, o: 1 }, { r: -40, s: 1.02, o: 0.95 }, { r: -18, s: 1.08, o: 0.92 },
    { r: 4, s: 1.04, o: 0.9 }, { r: 26, s: 0.94, o: 0.88 }, { r: 48, s: 0.8, o: 0.86 },
  ];
  return (
    <svg className="kw-wallpaper" aria-hidden="true" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={k + "sky"} cx="50%" cy="42%" r="75%">
          {[0, .6, 1].map((o, i) => <stop key={o} offset={o} className={`kw-sky${i}`} />)}
        </radialGradient>
        <linearGradient id={k + "fold"} x1="0" y1="1" x2=".9" y2="0">
          {[0, .5, 1].map((o, i) => <stop key={o} offset={o} className={`kw-rib${i}`} />)}
        </linearGradient>
        <linearGradient id={k + "sheen"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="kw-edge" stopOpacity="0" />
          <stop offset=".7" className="kw-edge" stopOpacity=".7" />
          <stop offset="1" className="kw-edge" stopOpacity="0" />
        </linearGradient>
        <filter id={k + "sh"} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="22" />
          <feOffset dx="8" dy="18" />
          <feComponentTransfer><feFuncA type="linear" slope=".28" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="1920" height="1080" fill={`url(#${k}sky)`} />
      <g transform="translate(760 900)">
        {folds.map((f, i) => (
          <g key={i} transform={`rotate(${f.r}) scale(${f.s})`} filter={`url(#${k}sh)`} opacity={f.o}>
            <path d={crescent} fill={`url(#${k}fold)`} />
            <path d="M0 0C70 -300 420 -520 780 -430C880 -405 930 -360 940 -330" fill="none" stroke={`url(#${k}sheen)`} strokeWidth="4" />
          </g>
        ))}
      </g>
    </svg>
  );
}
