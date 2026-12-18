import { MacOS, useMacOS, useMacWindow } from "../desktops/macos";
import { AppLogo, BROWSER_NAME, Browser, appTile, createFakeHost, useBrowserWindows } from "../apps/browser";

// Chrome windows on the macOS desktop, wired as an episode wires them, over
// the fake host: tabs, history and a drawn still of each page, no real
// browser. The toolbar and tabs work, the page area shows the still the fake
// host draws, and a page takes a moment to load (Reload is Stop meanwhile).
// The fake host takes three windows and six tabs, short of the window's own
// four, to show a host's limits: a fourth window from the Dock is told at once
// that there is no browser, the three-dot button (New Window here) is refused
// once three are open and the Dock then opens no more, and the + button is
// disabled once six tabs are open. ?theme=dark for dark; ?unavailable for a
// host that has no browser at all.

const query = new URLSearchParams(location.search);
const host = createFakeHost({ maxWindows: 3, maxTabs: 6, unavailable: query.has("unavailable") ? "no_browser" : undefined });

/** One Chrome window's content: the window it is in, told to the browser. */
function ChromeWindow({ win }: { win: number }) {
  const w = useMacWindow();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Browser win={win} host={host} front={!!w?.focused} theme={w?.theme} radius={w?.radius} controlsInset={w?.controlsWidth}
        onClose={() => w?.close()} onFocus={() => w?.focus()} />
    </div>
  );
}

export function BrowserPreview() {
  const mac = useMacOS({ theme: query.get("theme") === "dark" ? "dark" : "light" });
  const count = mac.state.windows.filter((w) => w.dockId === "browser").length;
  const { openWindow } = useBrowserWindows({
    host,
    count,
    open: (win) => {
      const step = (win - 1) % 4;
      mac.open({ id: `browser-${win}`, title: BROWSER_NAME, dockId: "browser", titlebar: "hidden", width: 1040, height: 660, x: 120 + step * 36, y: 50 + step * 30, content: <ChromeWindow win={win} /> });
    },
  });
  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <MacOS mac={mac} dock={[{ id: "browser", name: BROWSER_NAME, icon: <AppLogo />, tile: appTile, onOpen: openWindow }]} />
    </div>
  );
}
