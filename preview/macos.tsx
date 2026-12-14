import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AppIcon, AppTile, MacOS, useMacOS, type DockItem, type MacWindowInput } from "../desktops/macos";
import { AppLogo as SlackApp, appTile as slackTile } from "../apps/slack/icons";
import { AppLogo as GmailApp, appTile as gmailTile } from "../apps/gmail/icons";
import { AppLogo as CalendarApp, appTile as calendarTile } from "../apps/calendar/icons";
import { AppLogo as ZoomApp, appTile as zoomTile } from "../apps/zoom/icons";
import { AppLogo as LinearApp, appTile as linearTile } from "../apps/linear/icons";
import { AppLogo as NotionApp, appTile as notionTile } from "../apps/notion/icons";
import { AppLogo as GitHubApp, appTile as githubTile } from "../apps/github/icons";
import { AppLogo as ChatGPTApp, appTile as chatgptTile } from "../apps/chatgpt/icons";
import { Zoom, useZoom } from "../apps/zoom";
import { Slack, useSlack } from "../apps/slack";
import { Gmail, useGmail } from "../apps/gmail";
import { GoogleCalendar, useGoogleCalendar } from "../apps/calendar";
import { Linear, useLinear } from "../apps/linear";
import { Notion, useNotion } from "../apps/notion";
import { GitHub, useGitHub } from "../apps/github";
import { ChatGPT, useChatGPT } from "../apps/chatgpt";
// Each kit's sample data, from its own preview.
import { SLACK_DEMO } from "./slack";
import { GMAIL_DEMO } from "./gmail";
import { CALENDAR_DEMO } from "./calendar";
import { LINEAR_DEMO } from "./linear";
import { NOTION_DEMO } from "./notion";
import { GITHUB_DEMO } from "./github";
import { CHATGPT_DEMO } from "./chatgpt";
import { ZOOM_DEMO, renderDemoScreen } from "./zoom";
import "./macos.css";

// desktops/macos.html's desktop, driving the React version: the same Dock
// and placeholder windows (Finder, Safari, Notes, Terminal, System Settings),
// then app kits' logos as Dock icons: each passed as it is, the Dock draws the tile.

const muted = "var(--text-3)";
const fill: CSSProperties = { position: "absolute", inset: 0, display: "flex" };
const side: CSSProperties = { width: 170, flex: "none", padding: "12px 10px", background: "var(--side)", borderRight: ".5px solid var(--sep)" };

function Finder({ trash }: { trash?: boolean }) {
  const [sel, setSel] = useState<string | null>(null);
  const files = trash ? [] : ["Casuro", "Contracts", "Q4 Roadmap", "Receipts"];
  return (
    <div style={fill}>
      <aside style={side}>
        <div style={{ fontSize: 11, fontWeight: 600, color: muted, margin: "0 8px 6px" }}>Favorites</div>
        {["Recents", "Applications", "Desktop", "Documents", "Downloads"].map((p) => (
          <div key={p} style={{ padding: "4px 8px", borderRadius: 6, background: !trash && p === "Documents" ? "rgba(127,127,127,.18)" : undefined }}>{p}</div>
        ))}
      </aside>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", alignContent: "start", gap: 14, padding: 18 }}>
        {files.length ? files.map((f) => (
          <button key={f} onClick={() => setSel(f)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontSize: 12 }}>
            <span style={{ width: 62, height: 56, padding: 6, borderRadius: 10, background: sel === f ? "rgba(127,127,127,.18)" : undefined }}><AppIcon name="folder" bare /></span>
            <span style={{ padding: "0 5px", borderRadius: 4, background: sel === f ? "var(--accent)" : undefined, color: sel === f ? "#fff" : undefined }}>{f}</span>
          </button>
        )) : <p style={{ gridColumn: "1 / -1", textAlign: "center", color: muted, marginTop: "16%" }}>Trash is empty</p>}
      </div>
    </div>
  );
}

function Safari() {
  const favs: [string, string][] = [["Casuro", "#1d1d1f"], ["Apple", "#8e8e93"], ["GitHub", "#24292f"], ["Figma", "#a259ff"]];
  return (
    <div style={{ padding: "36px 44px" }}>
      <div style={{ height: 30, maxWidth: 460, margin: "0 auto 32px", borderRadius: 9, background: "rgba(127,127,127,.14)", display: "grid", placeItems: "center" }}>casuro.com</div>
      <h2 style={{ fontSize: 20, margin: "0 0 16px" }}>Favorites</h2>
      <div style={{ display: "flex", gap: 22 }}>
        {favs.map(([n, c]) => (
          <span key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, fontSize: 11.5 }}>
            <b style={{ width: 64, height: 64, borderRadius: 14, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: 26 }}>{n[0]}</b>{n}
          </span>
        ))}
      </div>
    </div>
  );
}

const NOTES = ["Q4 planning\n\n- Ship the desktop mockups\n- Hire two engineers\n- Customer interviews every week", "Interview loop\n\nSystem design, then a pairing session.", "Groceries\n\nCoffee beans, oat milk, bananas"];
function Notes({ active }: { active: boolean }) {
  const [cur, setCur] = useState(0);
  return (
    <div style={fill}>
      <aside style={side}>
        {NOTES.map((n, i) => (
          <button key={i} onClick={() => setCur(i)} style={{ display: "block", width: "100%", padding: "7px 10px", borderRadius: 8, background: i === cur ? (active ? "#ffd52e" : "rgba(127,127,127,.2)") : undefined, color: i === cur && active ? "#1d1d1f" : undefined }}>
            <b>{n.split("\n")[0]}</b>
          </button>
        ))}
      </aside>
      <div style={{ flex: 1, padding: "24px 32px", whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.55 }}>{NOTES[cur]}</div>
    </div>
  );
}

function Terminal() {
  const [lines, setLines] = useState([`Last login: ${new Date().toDateString()} on ttys000`]);
  const [input, setInput] = useState("");
  const PS1 = "naman@MacBook-Pro ~ % ";
  const run = (cmd: string) => ({ ls: "Desktop    Documents  Downloads  Projects", pwd: "/Users/naman", whoami: "naman" } as Record<string, string>)[cmd] ?? (cmd ? `zsh: command not found: ${cmd}` : "");
  return (
    <div style={{ padding: "6px 10px", minHeight: "100%", font: '12.5px/1.45 ui-monospace, "SF Mono", Menlo, monospace', userSelect: "text" }}>
      {lines.map((l, i) => <div key={i} style={{ whiteSpace: "pre-wrap" }}>{l}</div>)}
      <div style={{ display: "flex" }}>
        <span style={{ whiteSpace: "pre" }}>{PS1}</span>
        <input aria-label="Command" value={input} autoFocus spellCheck={false} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { const out = run(input.trim()); setLines((l) => [...l, PS1 + input, ...(out ? [out] : [])]); setInput(""); } }}
          style={{ flex: 1, border: 0, outline: 0, background: "none", font: "inherit", color: "inherit", padding: 0 }} />
      </div>
    </div>
  );
}

// The Apps tile's window: every app in the Dock, as a grid of app icons.
function Apps({ items }: { items: DockItem[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: "22px 8px", padding: "28px 24px", alignContent: "start" }}>
      {items.map((d) => (
        <button key={d.id} onClick={d.onOpen} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontSize: 12 }}>
          <span style={{ display: "block", width: 64 }}><AppTile tile={d.tile}>{d.icon}</AppTile></span>{d.name}
        </button>
      ))}
    </div>
  );
}

function Settings({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const rows: [string, string][] = [["Wi-Fi", "Casuro"], ["Bluetooth", "On"], ["Account", "Naman Shukla"], ["macOS", "Golden Gate 27.2"]];
  const row: CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 40, borderTop: ".5px solid var(--sep)" };
  return (
    <div style={{ padding: 20 }}>
      <div style={{ borderRadius: 10, background: "rgba(127,127,127,.1)", padding: "2px 12px" }}>
        <div style={{ ...row, borderTop: 0 }}>Appearance
          <button onClick={toggle} style={{ padding: "4px 12px", borderRadius: 6, background: "var(--accent)", color: "#fff" }}>{dark ? "Dark" : "Light"}</button>
        </div>
        {rows.map(([a, b]) => <div key={a} style={row}>{a}<span style={{ color: muted }}>{b}</span></div>)}
      </div>
    </div>
  );
}

const WINDOWS: Record<string, MacWindowInput> = {
  finder: { id: "finder", title: "Documents", app: "Finder", dockId: "finder", width: 740, height: 440 },
  apps: { id: "apps", title: "Apps", dockId: "apps", width: 640, height: 400 },
  safari: { id: "safari", title: "casuro.com", app: "Safari", dockId: "safari", width: 860, height: 520 },
  notes: { id: "notes", title: "Notes", dockId: "notes", width: 700, height: 440 },
  terminal: { id: "terminal", title: "naman - -zsh - 80x24", app: "Terminal", dockId: "terminal", width: 600, height: 360 },
  settings: { id: "settings", title: "System Settings", dockId: "settings", width: 560, height: 340 },
};

type Theme = "light" | "dark";

// The app kits in windows, each with its sample data, following the desktop's
// Light or Dark appearance as the real apps do by default (a theme change remounts the kit).
function SlackWindow({ theme }: { theme: Theme }) {
  const k = useSlack({ ...SLACK_DEMO, theme });
  return <Slack slack={k} />;
}
function GmailWindow({ theme }: { theme: Theme }) {
  return <Gmail gmail={useGmail({ ...GMAIL_DEMO, theme })} />;
}
function CalendarWindow({ theme }: { theme: Theme }) {
  const k = useGoogleCalendar({ ...CALENDAR_DEMO, theme });
  return <GoogleCalendar calendar={k} />;
}
function LinearWindow({ theme }: { theme: Theme }) {
  const k = useLinear({ ...LINEAR_DEMO, theme });
  return <Linear linear={k} />;
}
function NotionWindow({ theme }: { theme: Theme }) {
  const k = useNotion({ ...NOTION_DEMO, theme });
  return <Notion notion={k} />;
}
function GitHubWindow({ theme }: { theme: Theme }) {
  const k = useGitHub({ ...GITHUB_DEMO, theme });
  return <GitHub github={k} />;
}
function ChatGPTWindow({ theme }: { theme: Theme }) {
  const k = useChatGPT({ ...CHATGPT_DEMO, theme });
  return <ChatGPT chatgpt={k} />;
}
// Zoom's meeting window is dark in both appearances, as in the real app.
function ZoomWindow() {
  const zoom = useZoom(ZOOM_DEMO);
  return <Zoom zoom={zoom} renderScreen={renderDemoScreen} />;
}

// App kits in the Dock, as an episode passes them: each kit's AppLogo with its appTile,
// and the kit itself in the window its tile opens.
const APPS: (Omit<DockItem, "onOpen"> & { view: (theme: Theme) => ReactNode; width: number; height: number })[] = [
  { id: "slack", name: "Slack", icon: <SlackApp />, tile: slackTile, view: (t) => <SlackWindow key={t} theme={t} />, width: 1180, height: 720 },
  { id: "gmail", name: "Gmail", icon: <GmailApp />, tile: gmailTile, view: (t) => <GmailWindow key={t} theme={t} />, width: 1160, height: 720 },
  { id: "calendar", name: "Google Calendar", icon: <CalendarApp />, tile: calendarTile, view: (t) => <CalendarWindow key={t} theme={t} />, width: 1160, height: 720 },
  { id: "zoom", name: "Zoom Workplace", icon: <ZoomApp />, tile: zoomTile, view: () => <ZoomWindow />, width: 1080, height: 680 },
  { id: "linear", name: "Linear", icon: <LinearApp />, tile: linearTile, view: (t) => <LinearWindow key={t} theme={t} />, width: 1160, height: 720 },
  { id: "notion", name: "Notion", icon: <NotionApp />, tile: notionTile, view: (t) => <NotionWindow key={t} theme={t} />, width: 1120, height: 720 },
  { id: "github", name: "GitHub", icon: <GitHubApp />, tile: githubTile, view: (t) => <GitHubWindow key={t} theme={t} />, width: 1160, height: 720 },
  { id: "chatgpt", name: "ChatGPT", icon: <ChatGPTApp />, tile: chatgptTile, view: (t) => <ChatGPTWindow key={t} theme={t} />, width: 1080, height: 700 },
];
const VIEWS: Record<string, (theme: Theme) => ReactNode> = {};
for (const a of APPS) {
  // Slack draws its own top bar with room for the lights, as the Mac app does: no title strip.
  // The other kits put their sidebar header in that corner, so they keep the standard bar.
  WINDOWS[a.id] = { id: a.id, title: a.name, dockId: a.id, titlebar: a.id === "slack" ? "hidden" : "standard", width: a.width, height: a.height, x: 150, y: 46 };
  VIEWS[a.id] = a.view;
}

export function MacOSPreview() {
  const mac = useMacOS({ windows: [WINDOWS.finder, WINDOWS.notes], onEvent: (e) => console.debug("macos", e) });
  const dock: DockItem[] = [
    ...(["finder", "apps", "safari", "notes", "terminal", "settings"] as const).map((id) => ({
      id, name: id === "settings" ? "System Settings" : WINDOWS[id].app ?? WINDOWS[id].title, icon: <AppIcon name={id} />, onOpen: () => mac.open(WINDOWS[id]),
    })),
    // Opening an app also brings a notification from it, with its icon.
    ...APPS.map(({ view: _view, width: _w, height: _h, ...a }) => ({ ...a, onOpen: () => mac.open(WINDOWS[a.id]) })),
  ];
  // A notification from an app shows that app's icon.
  useEffect(() => {
    const t = setTimeout(() => mac.toast("Priya Shah", "Can you look at the Q3 numbers before standup?", { app: "slack" }), 800);
    return () => clearTimeout(t);
  }, [mac.toast]);
  const dark = mac.state.theme === "dark";
  return (
    <div style={{ height: "100vh" }}>
      <MacOS mac={mac} dock={dock} onTrash={() => mac.open({ id: "trash", title: "Trash", app: "Finder", dockId: "finder", width: 600, height: 380 })}
        renderWindow={(w) => VIEWS[w.id] ? (
          // An app kit fills its parent: give it the whole window body.
          <div style={{ position: "absolute", inset: 0 }}>{VIEWS[w.id](mac.state.theme)}</div>
        ) : (
          <div className="mac-sample">
            {w.id === "finder" ? <Finder /> : w.id === "trash" ? <Finder trash /> : w.id === "safari" ? <Safari /> : w.id === "notes" ? <Notes active={mac.state.focused === "notes"} />
              : w.id === "terminal" ? <Terminal /> : w.id === "apps" ? <Apps items={dock.filter((d) => d.id !== "apps")} />
              : <Settings dark={dark} toggle={() => mac.setTheme(dark ? "light" : "dark")} />}
          </div>
        )} />
    </div>
  );
}
