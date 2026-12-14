import { useState } from "react";
import * as I from "./icons";
import type { Launcher } from "./types";
import { useDesktop, useDesktopUser } from "./Windows";

// The placeholder apps from desktops/windows.html: File Explorer, Edge,
// Notepad, Terminal and Settings. Use them as they are, mix them with your
// own launchers, or read them as examples of window content. File Explorer
// and Settings draw their own title areas (`titleBar: "content"`), as the
// real apps do.

type NavKind = Parameters<typeof I.NavIcon>[0]["kind"];
const KNOWN: [string, NavKind, string][] = [
  ["Desktop", "desktop", "#3a96dd"],
  ["Downloads", "downloads", "#1f9e5a"],
  ["Documents", "documents", "#6b7b8c"],
  ["Pictures", "pictures", "#c239b3"],
  ["Music", "music", "#ca5010"],
  ["Videos", "videos", "#7a5af8"],
];
const RECENT_FILES: [string, "doc" | "sheet" | "slides" | "pdf" | "image" | "text", string, string][] = [
  ["Q4 roadmap draft", "doc", "12/13/2026 1:42 PM", "Documents"],
  ["Hiring budget 2027", "sheet", "12/12/2026 4:12 PM", "Documents"],
  ["Episode builder demo", "slides", "12/11/2026 10:05 AM", "Desktop"],
  ["Interview notes", "text", "12/10/2026 3:30 PM", "Documents"],
  ["Vendor agreement signed", "pdf", "12/9/2026 9:18 AM", "Downloads"],
  ["Screenshot 2026-12-08", "image", "12/8/2026 5:47 PM", "Pictures"],
];

export function Explorer() {
  const [tab, setTab] = useState<"recent" | "favorites" | "shared">("recent");
  return (
    <div className="kw-app kw-explorer">
      <div className="kw-tabrow" data-kw-drag data-kw-caption="40">
        <div className="kw-tab on">
          <I.NavIcon kind="home" />
          <span>Home</span>
          <button className="kw-btn" aria-label="Close tab"><I.Close /></button>
        </div>
        <button className="kw-btn kw-newtab" aria-label="New tab"><I.Plus /></button>
      </div>
      <div className="kw-xbody">
        <div className="kw-addr">
          <button className="kw-btn" disabled aria-label="Back"><I.Back /></button>
          <button className="kw-btn" disabled aria-label="Forward"><I.Forward /></button>
          <button className="kw-btn" disabled aria-label="Up"><I.Up /></button>
          <button className="kw-btn" aria-label="Refresh"><I.Refresh /></button>
          <div className="kw-field"><I.NavIcon kind="home" /><I.Chevron className="kw-crumb-chev" /><span>Home</span></div>
          <div className="kw-field kw-xsearch"><span style={{ flex: 1 }}>Search Home</span><I.Search /></div>
        </div>
        <div className="kw-cmd">
          <button className="kw-btn kw-new"><I.Plus />New<I.ChevronDown /></button>
          <span className="kw-sep" />
          <button className="kw-btn" disabled aria-label="Cut"><I.Cut /></button>
          <button className="kw-btn" disabled aria-label="Copy"><I.Copy /></button>
          <button className="kw-btn" disabled aria-label="Paste"><I.Paste /></button>
          <button className="kw-btn" disabled aria-label="Rename"><I.Rename /></button>
          <button className="kw-btn" disabled aria-label="Share"><I.Share /></button>
          <button className="kw-btn" disabled aria-label="Delete"><I.Delete /></button>
          <span className="kw-sep" />
          <button className="kw-btn"><I.Sort />Sort<I.ChevronDown /></button>
          <button className="kw-btn"><I.View />View<I.ChevronDown /></button>
          <button className="kw-btn"><I.Filter />Filter<I.ChevronDown /></button>
          <button className="kw-btn" aria-label="See more"><I.More /></button>
          <button className="kw-btn kw-right"><I.Details />Details</button>
        </div>
        <div className="kw-split">
          <nav className="kw-nav" aria-label="Navigation pane">
            <button className="kw-nav-item kw-btn on"><I.NavIcon kind="home" />Home</button>
            <button className="kw-nav-item kw-btn"><I.NavIcon kind="gallery" />Gallery</button>
            <button className="kw-nav-item kw-btn exp"><I.NavIcon kind="cloud" />OneDrive - Personal</button>
            <hr />
            {KNOWN.map(([name, kind]) => (
              <button key={name} className="kw-nav-item kw-btn"><I.NavIcon kind={kind} />{name}<I.Pin className="kw-pin" /></button>
            ))}
            <hr />
            <button className="kw-nav-item kw-btn exp"><I.NavIcon kind="pc" />This PC</button>
            <button className="kw-nav-item kw-btn exp"><I.NavIcon kind="network" />Network</button>
          </nav>
          <div className="kw-main">
            <div className="kw-xsect"><I.ChevronDown />Quick access</div>
            <div className="kw-qa">
              {KNOWN.map(([name, , tint]) => (
                <button key={name} className="kw-qa-tile kw-btn">
                  <I.BigFolder tint={tint} />
                  <span>{name}<small>Stored locally<I.Pin /></small></span>
                </button>
              ))}
            </div>
            <div className="kw-seg" role="tablist">
              <button role="tab" aria-selected={tab === "recent"} className={"kw-btn" + (tab === "recent" ? " on" : "")} onClick={() => setTab("recent")}><I.Clock />Recent</button>
              <button role="tab" aria-selected={tab === "favorites"} className={"kw-btn" + (tab === "favorites" ? " on" : "")} onClick={() => setTab("favorites")}><I.Star />Favorites</button>
              <button role="tab" aria-selected={tab === "shared"} className={"kw-btn" + (tab === "shared" ? " on" : "")} onClick={() => setTab("shared")}><I.People />Shared</button>
            </div>
            <table className="kw-list">
              <thead><tr><th>Name</th><th>Date modified</th><th>File location</th></tr></thead>
              <tbody>
                {(tab === "recent" ? RECENT_FILES : tab === "favorites" ? RECENT_FILES.slice(0, 2) : []).map(([name, kind, date, where]) => (
                  <tr key={name}>
                    <td><span><I.FileIcon kind={kind} />{name}</span></td>
                    <td>{date}</td>
                    <td>{where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="kw-status kw-xstatus">
          {KNOWN.length + RECENT_FILES.length} items
          <span>
            <button className="kw-btn on" aria-label="Details view"><I.ListView /></button>
            <button className="kw-btn" aria-label="Tiles view"><I.TilesView /></button>
          </span>
        </div>
      </div>
    </div>
  );
}

export function Edge() {
  return (
    <div className="kw-app">
      <div className="kw-bar">
        <button className="kw-btn" disabled aria-label="Back"><I.Back /></button>
        <button className="kw-btn" aria-label="Refresh"><I.Refresh /></button>
        <div className="kw-field"><I.Search /><span>Search or enter web address</span></div>
      </div>
      <div className="kw-page">
        <label className="kw-web-search"><I.Search /><input placeholder="Search the web" /></label>
      </div>
    </div>
  );
}

export function Notepad({ text = "Casuro - notes for this week\n\n- Review the Q4 roadmap draft\n- Record the episode builder demo\n- Send the hiring plan to the team\n\nAnything typed here stays in this window." }: { text?: string }) {
  return (
    <div className="kw-app">
      <div className="kw-menubar">{["File", "Edit", "View"].map((m) => <button key={m} className="kw-btn">{m}</button>)}</div>
      <textarea className="kw-notepad" spellCheck={false} aria-label="Text editor" defaultValue={text} />
      <div className="kw-status"><span>Ln 1, Col 1</span><span>100%</span><span>Windows (CRLF)</span><span>UTF-8</span></div>
    </div>
  );
}

export function Terminal({ prompt = "PS C:\\Users\\naman> " }: { prompt?: string }) {
  return (
    <div className="kw-app kw-term">
      <div className="kw-tabs"><span className="kw-tab"><I.TerminalIcon />Windows PowerShell</span></div>
      <pre tabIndex={0} aria-label="Terminal">{"Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.\n\n" + prompt}<span className="kw-caret" /></pre>
    </div>
  );
}

type SettingsKind = Parameters<typeof I.SettingsNavIcon>[0]["kind"];
const SETTINGS_NAV: [SettingsKind, string][] = [
  ["home", "Home"], ["system", "System"], ["bluetooth", "Bluetooth & devices"], ["network", "Network & internet"],
  ["personalization", "Personalization"], ["apps", "Apps"], ["accounts", "Accounts"], ["time", "Time & language"],
  ["gaming", "Gaming"], ["accessibility", "Accessibility"], ["privacy", "Privacy & security"], ["update", "Windows Update"],
];
const PERSONALIZATION: [string, string][] = [
  ["Themes", "Install, create, manage"],
  ["Lock screen", "Lock screen images, apps, animations"],
  ["Text input", "Touch keyboard, voice typing, emoji and more, input method editor"],
  ["Start", "Recent apps and items, folders"],
  ["Taskbar", "Taskbar behaviors, system pins"],
  ["Fonts", "Install, manage"],
];
const THEMES = ["linear-gradient(135deg, #c6d9ec, #1f78f0 60%, #0a3fc4)", "linear-gradient(135deg, #0b1a3a, #0d47c2 60%, #3c8cf0)", "linear-gradient(135deg, #f6e3c9, #e0915a)", "linear-gradient(135deg, #cfe7d6, #3f8f64)", "linear-gradient(135deg, #e9dcf5, #8a5cc7)", "linear-gradient(135deg, #3b3b3b, #121212)"];

export function Settings() {
  const desktop = useDesktop();
  const user = useDesktopUser();
  const [page, setPage] = useState("Personalization");
  const [theme, setThemeThumb] = useState(desktop.theme === "dark" ? 1 : 0);
  const initials = user.initials ?? user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="kw-app kw-settings">
      <div className="kw-s-title" data-kw-drag data-kw-caption="48">
        <span>
          <button className="kw-btn" disabled aria-label="Back"><I.Back /></button>
          <I.SettingsIcon />Settings
        </span>
        <label className="kw-s-search"><I.Sparkle /><span>Get help with changing your settings</span></label>
        <span />
      </div>
      <div className="kw-s-split">
        <nav className="kw-s-nav" aria-label="Settings">
          <div className="kw-s-me">
            <span className="kw-avatar">{user.photo ? <img src={user.photo} alt="" /> : initials}</span>
            <span><b>{user.name}</b><small>Local account</small></span>
          </div>
          {SETTINGS_NAV.map(([kind, name]) => (
            <button key={name} className={"kw-s-item kw-btn" + (page === name ? " on" : "")} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>
              <I.SettingsNavIcon kind={kind} />{name}
            </button>
          ))}
        </nav>
        <main className="kw-s-page">
          <h1>{page}</h1>
          {page === "Personalization" && (
            <>
              <div className="kw-s-hero">
                <span className="kw-s-thumb" style={{ background: THEMES[theme] }} />
                <div>
                  <p>Select a theme to apply</p>
                  <div className="kw-s-themes">
                    {THEMES.map((bg, i) => (
                      <button key={i} className={theme === i ? "on" : ""} style={{ background: bg }} aria-label={`Theme ${i + 1}`} onClick={() => setThemeThumb(i)} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="kw-card kw-btn"><I.Picture /><div>Background<small>Background image, color, slideshow</small></div><I.Chevron className="kw-go" /></div>
              <div className="kw-card open"><I.Mode /><div>Colors<small>Accent color, transparency effects, color theme</small></div><I.ChevronUp className="kw-go" /></div>
              <div className="kw-card sub last">
                <div>Choose your mode<small>Change the colors that appear in Windows and your apps</small></div>
                <span className="kw-combo">
                  <select aria-label="Choose your mode" value={desktop.theme} onChange={(e) => desktop.setTheme(e.target.value === "dark" ? "dark" : "light")}>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                  <I.ChevronDown />
                </span>
              </div>
              {PERSONALIZATION.map(([name, detail]) => (
                <div key={name} className="kw-card kw-btn"><I.Picture /><div>{name}<small>{detail}</small></div><I.Chevron className="kw-go" /></div>
              ))}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export const PLACEHOLDER_APPS: Launcher[] = [
  { id: "explorer", name: "File Explorer", icon: <I.ExplorerIcon />, category: "Utilities & tools", window: () => ({ content: <Explorer />, width: 1040, height: 640, titleBar: "content" }) },
  { id: "edge", name: "Microsoft Edge", icon: <I.EdgeIcon />, window: () => ({ content: <Edge />, width: 1040, height: 660 }) },
  { id: "notepad", name: "Notepad", icon: <I.NotepadIcon />, category: "Utilities & tools", window: () => ({ content: <Notepad />, width: 720, height: 480 }) },
  { id: "terminal", name: "Terminal", icon: <I.TerminalIcon />, category: "Utilities & tools", window: () => ({ content: <Terminal />, width: 760, height: 460 }) },
  { id: "settings", name: "Settings", icon: <I.SettingsIcon />, category: "Utilities & tools", window: () => ({ content: <Settings />, width: 1040, height: 700, titleBar: "content" }) },
];
