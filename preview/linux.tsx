import { cloneElement, isValidElement, useEffect, type CSSProperties, type ReactNode, type SVGProps } from "react";
import { Linux, LinuxIcons as I, useLinux, type LinuxApp, type FolderGlyph } from "../desktops/linux";

// The Ubuntu desktop's React version with placeholder windows (Firefox,
// Files, Text Editor, Terminal, Settings) laid out as Ubuntu 26.04 draws
// them. Any React content can go in a window instead.
//
// For screenshots: ?theme=dark starts in Dark Style, and ?state= opens
// files, apps (the app grid), quick (Quick Settings) or settings.

const FOLDERS: [string, FolderGlyph][] = [["Desktop", "desktop"], ["Documents", "documents"], ["Downloads", "downloads"], ["Music", "music"], ["Pictures", "pictures"], ["Public", "public"], ["Templates", "templates"], ["Videos", "videos"]];
const PLACES: [ReactNode, string][] = [[<I.Home />, "Home"], [<I.Clock />, "Recent"], [<I.Star />, "Starred"], [<I.Network />, "Network"], [<I.Trash />, "Trash"]];
const BOOKMARKS: [ReactNode, string][] = [[<I.Doc />, "Documents"], [<I.Music />, "Music"], [<I.Picture />, "Pictures"], [<I.Film />, "Videos"], [<I.Download />, "Downloads"]];

const plain: CSSProperties = { border: 0, background: "none", color: "inherit", font: "inherit", padding: 0, margin: 0 };
// libadwaita flat header button: 34px, radius 9
const hbtn: CSSProperties = { ...plain, height: 34, minWidth: 34, padding: "0 9px", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "var(--lx-sym)" };
const icon16 = { width: 16, height: 16 };
const row = (on: boolean): CSSProperties => ({ ...plain, width: "100%", height: 36, marginBottom: 2, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", borderRadius: 8, background: on ? "var(--lx-sel)" : "none", textAlign: "left", color: "var(--lx-fg)" });
const field: CSSProperties = { flex: 1, height: 34, border: 0, borderRadius: 9, padding: "0 12px", background: "var(--lx-btn)", color: "inherit", font: "inherit", outline: 0 };

const Btn = ({ label, children, dim }: { label: string; children: ReactNode; dim?: boolean }) => (
  <button aria-label={label} style={{ ...hbtn, opacity: dim ? 0.3 : 1 }}>{children}</button>
);
// Symbolic icons inside window content are sized here: the kit's styles stop at the content box.
const sized = (node: ReactNode) => (isValidElement<SVGProps<SVGSVGElement>>(node) ? cloneElement(node, icon16) : node);

function SidebarList({ items, on, separatorAfter }: { items: [ReactNode, string][]; on: string; separatorAfter?: number }) {
  return (
    <nav style={{ padding: "5px 6px 6px", overflow: "auto" }}>
      {items.map(([icon, name], i) => (
        <div key={name}>
          <button style={row(name === on)}>{sized(icon)}{name}</button>
          {separatorAfter === i && <hr style={{ border: 0, height: 1, margin: "6px 6px 6px", background: "var(--lx-line)" }} />}
        </div>
      ))}
    </nav>
  );
}

function Files() {
  return (
    <div style={{ flex: 1, padding: "12px 20px", overflow: "auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, 104px)", gridAutoRows: 90, alignContent: "start" }}>
      {FOLDERS.map(([name, glyph]) => (
        <button key={name} style={{ ...plain, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 2px", borderRadius: 9, color: "var(--lx-fg)" }}>
          <I.FolderIcon glyph={glyph} width={56} height={56} />{name}
        </button>
      ))}
    </div>
  );
}

const pathBar = (
  <span style={{ flex: "100 1 auto", minWidth: 120, height: 34, margin: "0 6px", padding: "0 4px 0 12px", borderRadius: 9, background: "var(--lx-btn)", display: "flex", alignItems: "center", gap: 6, fontWeight: 700, color: "var(--lx-fg)" }}>
    <I.Home />Home<span style={{ flex: 1 }} /><span style={{ ...hbtn, height: 26, minWidth: 26, padding: 0 }}><I.Kebab /></span>
  </span>
);

function Firefox() {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--lx-bg)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 8px", borderBottom: "1px solid var(--lx-line)", color: "var(--lx-sym)" }}>
        <Btn label="Back">{sized(<I.Back />)}</Btn><Btn label="Forward" dim>{sized(<I.Forward />)}</Btn><Btn label="Reload">{sized(<I.Reload />)}</Btn>
        <input placeholder="Search or enter address" aria-label="Address" style={field} />
        <Btn label="Menu">{sized(<I.Menu />)}</Btn>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: 24 }}>
        <I.FirefoxIcon width={84} height={84} />
        <input placeholder="Search the web" aria-label="Search the web" style={{ ...field, flex: "none", width: "min(560px, 100%)", height: 48, borderRadius: 12, boxShadow: "0 1px 4px rgba(0, 0, 0, .12)" }} />
      </div>
    </div>
  );
}

function Terminal() {
  const prompt = <><b style={{ color: "#8ae234" }}>sam@workstation</b>:<b style={{ color: "#729fcf" }}>~</b>$ </>;
  return (
    <div style={{ flex: 1, padding: "8px 10px", background: "#300a24", color: "#eee", font: '11pt/1.35 "Ubuntu Sans Mono", "Ubuntu Mono", ui-monospace, monospace', whiteSpace: "pre-wrap" }}>
      {"Welcome to Ubuntu 26.04 LTS (GNU/Linux 7.0.0-14-generic x86_64)\n\n"}
      {prompt}ls{"\n" + FOLDERS.map(([f]) => f).join("  ") + "\n"}
      {prompt}<span style={{ display: "inline-block", width: ".6em", height: "1.1em", verticalAlign: "text-bottom", background: "#eee" }} />
    </div>
  );
}

const SETTINGS = ["Wi-Fi", "Network", "Bluetooth", "Displays", "Sound", "Power", "Multitasking", "Appearance", "Ubuntu Desktop", "Apps", "Notifications", "Search", "Online Accounts", "Sharing", "System"];

function Settings({ dark, setDark }: { dark: boolean; setDark: (dark: boolean) => void }) {
  const card: CSSProperties = { background: dark ? "rgba(255, 255, 255, .08)" : "#ffffff", borderRadius: 12, boxShadow: dark ? "none" : "0 0 0 1px rgba(0, 0, 6, .03), 0 1px 3px 1px rgba(0, 0, 6, .07), 0 2px 6px 2px rgba(0, 0, 6, .03)" };
  const style = (name: "Default" | "Dark") => {
    const on = (name === "Dark") === dark;
    return (
      <button key={name} onClick={() => setDark(name === "Dark")} style={{ ...plain, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: "var(--lx-fg)" }}>
        <span style={{ position: "relative", width: 160, height: 100, borderRadius: 9, overflow: "hidden", background: name === "Dark" ? "linear-gradient(135deg, #2f2f2f, #222)" : "linear-gradient(135deg, #6e2a4f, #4a1a36)", boxShadow: on ? "0 0 0 3px var(--lx-bg), 0 0 0 6px var(--lx-accent)" : "0 0 0 1px var(--lx-line)" }}>
          <span style={{ position: "absolute", inset: "22px 30px 0", borderRadius: "6px 6px 0 0", background: name === "Dark" ? "#1d1d20" : "#ffffff" }} />
        </span>
        {name}
      </button>
    );
  };
  const accents = ["#e95420", "#c7162b", "#f99b11", "#0e8420", "#1a73e8", "#77216f", "#7764d8", "#6e6e6e"];
  return (
    <div style={{ flex: 1, overflow: "auto", background: dark ? "#222226" : "#fafafb" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 12px" }}>
        <div style={{ ...card, padding: "18px 12px", display: "flex", justifyContent: "center", gap: 36 }}>{style("Default")}{style("Dark")}</div>
        <h4 style={{ margin: "24px 0 12px", font: "inherit", fontWeight: 700 }}>Accent Color</h4>
        <div style={{ ...card, padding: 14, display: "flex", gap: 12 }}>
          {accents.map((c, i) => (
            <span key={c} style={{ width: 28, height: 28, borderRadius: "50%", background: c, boxShadow: i === 0 ? "0 0 0 2px var(--lx-bg), 0 0 0 4px " + c : "none" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const sidebarHeader = { start: <Btn label="Search"><I.Search /></Btn>, end: <Btn label="Main Menu"><I.Menu /></Btn> };

export function LinuxPreview() {
  const params = new URLSearchParams(location.search);
  const linux = useLinux({ dark: params.get("theme") === "dark", onEvent: (e) => console.debug("linux", e) });
  const apps: LinuxApp[] = [
    { id: "firefox", name: "Firefox", icon: <I.FirefoxIcon />, window: () => ({ width: 1040, height: 680, title: "New Tab - Mozilla Firefox", content: <Firefox /> }) },
    { id: "files", name: "Files", icon: <I.FilesIcon />, window: () => ({
      width: 760, height: 560, title: null, content: <Files />,
      sidebar: { ...sidebarHeader, title: "Files", content: <SidebarList items={[...PLACES, ...BOOKMARKS]} on="Home" separatorAfter={PLACES.length - 1} /> },
      headerStart: <><Btn label="Back" dim><I.Back /></Btn><Btn label="Forward" dim><I.Forward /></Btn>{pathBar}</>,
      headerEnd: <><Btn label="Search Current Folder"><I.FolderSearch /></Btn><span style={{ display: "flex", alignItems: "center" }}><Btn label="View"><I.List /></Btn><span style={{ width: 1, height: 18, background: "var(--lx-line)" }} /><Btn label="View Options"><I.Down /></Btn></span></>,
    }) },
    { id: "editor", name: "Text Editor", icon: <I.TextEditorIcon />, window: () => ({
      width: 720, height: 500, title: "notes.md",
      headerStart: <Btn label="Open">Open<I.Down /></Btn>,
      headerEnd: <Btn label="Main Menu"><I.Menu /></Btn>,
      content: <textarea spellCheck={false} aria-label="notes.md" defaultValue={"# Today\n\n- Review the onboarding flow\n- Reply to the design thread\n- Ship the dock tweaks\n"} style={{ flex: 1, resize: "none", border: 0, outline: 0, padding: "18px 22px", background: "var(--lx-bg)", color: "var(--lx-fg)", font: '11pt/1.6 "Ubuntu Sans Mono", "Ubuntu Mono", ui-monospace, monospace' }} />,
    }) },
    { id: "terminal", name: "Terminal", icon: <I.TerminalIcon />, window: () => ({ width: 720, height: 440, title: "sam@workstation: ~", content: <Terminal /> }) },
    { id: "settings", name: "Settings", icon: <I.SettingsIcon />, window: () => ({
      width: 920, height: 620, title: "Appearance", content: null,
      sidebar: { ...sidebarHeader, title: "Settings", width: 260, content: <SidebarList items={SETTINGS.map((n) => [<I.Gear />, n])} on="Appearance" /> },
    }) },
  ];

  // ?state=: open a window or a shell surface once, as a person would.
  useEffect(() => {
    const state = params.get("state");
    const click = (label: string) => (document.querySelector(`.kit-linux [aria-label="${label}"]`) as HTMLElement | null)?.click();
    if (state === "files") click("Files");
    if (state === "settings") click("Settings");
    if (state === "apps") click("Show Apps");
    if (state === "quick") click("System menu");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ position: "fixed", inset: 0 }}>
      {/* Settings is drawn on every render so it follows Dark Style; the rest show their stored content */}
      <Linux linux={linux} apps={apps} renderWindow={(w) => (w.id === "settings" ? <Settings dark={linux.state.dark} setDark={linux.setDark} /> : w.content)} />
    </div>
  );
}
