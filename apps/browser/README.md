# Chrome (React)

A Chrome window for an episode's desktop: Chrome's tab strip (tabs in the
title row, the tab search button, a + button), its toolbar (Back, Forward,
Reload, which is Stop while the page loads, the address field, the three-dot
menu) and the page area, light and
dark. Up to four windows at once, each with its own tabs.

Unlike the other doubles, the pages are real. The episode's host runs a
real Chromium beside the episode and lays the live page of the tab in front
over this window's page area while the window is in front; when another
window covers it, the host sends a still picture of the page, which the
window shows until it comes back to the front. This window draws only the
browser's chrome and says where the page goes: it loads nothing and holds
no address or key of its own.

`apps/browser.html` is the mockup beside it: the same window on its own,
whose pages are drawn (a title and an address) instead of real.

```bash
cp -r apps/browser src/apps/browser
```

It needs only React 19. The styles are plain CSS scoped to `.kit-browser`,
drawn with the system font.

Chrome and the Chrome logo are trademarks of Google LLC. This double draws
them only to depict the app it stands in for; it is not made or endorsed by
Google. The toolbar's glyphs are Material Icons paths (Apache License 2.0).

## The episode's `browser` config

An episode that has a browser says so in its storyboard, and the host reads
it from there, never from this window:

```json
"browser": {
  "default": "block",
  "allow": ["en.wikipedia.org", "*.wikimedia.org"],
  "block": [],
  "start": "https://en.wikipedia.org/wiki/Main_Page"
}
```

| Field | |
| --- | --- |
| `default` | `"block"` (the default): only what `allow` names opens. `"allow"`: everything opens but what `block` names. |
| `allow`, `block` | Rules: a host (`en.wikipedia.org`), `*.` and a host for it and every name under it (`*.wikimedia.org`), or a host and a path (`example.org/docs`). |
| `start` | The first tab's address, an `https` URL the rules let through. Optional: left out, the first tab opens on the host's own welcome page, which must then not be blocked. |

A site the rules refuse shows a short "not available in this episode" page
in its tab. Everything else about the browser (the rules, the record of
what the person does in the pages, an agent's access) is the host's.

## Use, on the macOS desktop

Each window is a desktop window with no title strip (`titlebar: "hidden"`):
the traffic lights sit at the start of the tab strip, and the strip moves
and zooms the window (`data-window-drag`). `useMacWindow()` tells the
window whether it is in front, the desktop's theme, its corner radius and
the room the lights take.

```tsx
import { MacOS, useMacOS, useMacWindow } from "./desktops/macos";
import { AppLogo, BROWSER_NAME, Browser, appTile, useBrowserWindows } from "./apps/browser";

function ChromeWindow({ win }: { win: number }) {
  const w = useMacWindow();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Browser win={win} front={!!w?.focused} theme={w?.theme} radius={w?.radius} controlsInset={w?.controlsWidth}
        onClose={() => w?.close()} onFocus={() => w?.focus()} />
    </div>
  );
}

export function Desktop() {
  const mac = useMacOS();
  const { openWindow } = useBrowserWindows({
    count: mac.state.windows.filter((w) => w.dockId === "browser").length,
    open: (win) => mac.open({
      id: `browser-${win}`, title: BROWSER_NAME, dockId: "browser", titlebar: "hidden",
      width: 1040, height: 660, x: 180 + (win - 1) % 4 * 36, y: 50 + (win - 1) % 4 * 30,
      content: <ChromeWindow win={win} />,
    }),
  });
  return (
    <div style={{ height: "100vh" }}>
      <MacOS mac={mac} dock={[{ id: "browser", name: BROWSER_NAME, icon: <AppLogo />, tile: appTile, onOpen: openWindow }]} />
    </div>
  );
}
```

The windows carry the Dock item's id (`dockId: "browser"`), so the Dock
shows Chrome's running dot while one is open, and a click on it brings the
front one back. `BROWSER_NAME` is "Chrome", the name the Dock, the menu bar
and the Window menu show.

`useBrowserWindows({ open, count, host? })` returns `openWindow()` (for the
Dock) and `canOpen`. It numbers the windows (1, 2, ...) and opens one when
the host asks (Cmd-N, the three-dot menu's New Window), never more than four
(`BROWSER_MAX_WINDOWS`). Once the host says it takes no more windows
(`windowsFull`), `openWindow()` opens none and `canOpen` is false until one of
the open windows closes.

### `<Browser>` props

| Prop | |
| --- | --- |
| `win` | The window's number, unique among the Chrome windows open at once. |
| `front` | The window is in front: the host lays the live page over it. |
| `theme` | `"light"` (default) or `"dark"`; the pages follow it too. |
| `radius` | The window's bottom corner radius, which the live page is cut to (default 16). |
| `controlsInset` | Room at the start of the tab strip for the desktop's window buttons (default 0). |
| `onClose()` | The window's last tab was closed: close the window. |
| `onFocus()` | The host brought the window forward (an agent used one of its tabs). |
| `host` | The host; the parent page by default (`frameHost()`). |

`<Browser>` fills the box it is in.

## Where there is no host

A host that has no browser for a window says so (`unavailable`: the browser
could not open, or the host takes no more windows), and the window's page
area says "The browser is not available here." at once. Outside a host that
offers a browser (a page opened on its own, a host without one, or an
episode with no `browser` config), nothing answers the window: it shows its
strip and toolbar with no tabs, and says the same five seconds after it is
first in front.

`createFakeHost(options?)` is a host with no browser, for trying the chrome:
it keeps each window's tabs and history and draws a still of each page (its
host name and address). Its limits answer as a real host's do:

| Option | |
| --- | --- |
| `start` | The first window's first tab (`https://example.org/`). |
| `maxTabs` | The most tabs across all windows (8); each window is told how many are left. |
| `maxWindows` | The most windows (4). One more is told there is no browser; the three-dot button, which is New Window here, is refused with `windowsFull`. |
| `loadMs` | How long a page loads, while Reload is Stop (1500). |
| `unavailable` | Every window is told at once there is no browser, with this reason. |

`preview/browser.tsx` puts it on the macOS desktop with three windows and
six tabs, to show the limits; `?unavailable` shows a host with no browser.

## The host protocol

The window and its host speak with `postMessage` between the episode's frame
and its parent page. Every message carries `__browserWindow: true` and, but
for the two marked, `win`, the window it is about; the window reads only
messages from its parent. Coordinates are CSS pixels in the frame's
viewport. The types are in `types.ts` (`BrowserRequest`, `BrowserNotice`).

Window to host:

| Message | When |
| --- | --- |
| `{ show, x, y, w, h, r }` | The page area's place and corner radius, whenever any of them changes; `show` is true while the window is in front. The first `show: true` opens the window in the host, with its first tab. |
| `{ theme: "light" \| "dark" }` | The theme, once the window has been shown and whenever it changes. |
| `{ tab: "new" }`, `{ tab: "select" \| "close", id }` | The + button; a press on a tab; a tab's close button or a middle click. |
| `{ nav: "back" \| "forward" \| "reload" \| "stop" }`, `{ nav: text }` | The toolbar (Stop takes Reload's place while the tab in front is loading); Enter in the address field with what was typed. |
| `{ menu: "tabs" \| "more", x, y }` | The tab search button and the three-dot button: the host opens its own menu there. |
| `{ closed: true }` | The window was closed in the desktop. |

Host to window:

| Message | Meaning |
| --- | --- |
| `{ tabs: [{ id, url, title, favicon, loading, back, forward }], active, tabsLeft }` | The window's tabs in order and the one in front; `url` is `""` on a new tab page, `favicon` a `data:` URL or null. `tabsLeft` is how many more tabs the whole browser may open; at 0 the + button is disabled. |
| `{ corners: [left, right] }` | The colours under the live page's top corners, painted behind them so the page meets the toolbar square. |
| `{ still }` | A `data:image/` picture of the page, shown while the window is not in front. |
| `{ focusAddress: true }` | Focus and select the address field (a new tab, Cmd-L). |
| `{ focus: true }` | Bring the window to the front. |
| `{ closeWindow: true }` | Its last tab was closed. |
| `{ full: true }` | A new tab was refused (the browser holds as many as the host allows across its windows). |
| `{ newWindow: true }` | No `win`: open another window. |
| `{ windowsFull: true }` | No `win`: a new window was refused; no more open until one closes. |
| `{ unavailable: true, reason }` | There is no browser for this window: it says so at once. `reason` is for logs, never shown. |

Keys: Enter in the address field goes there (an address gets `https://`; a
host may search for anything else), Escape puts the tab's address back.
Cmd-T, Cmd-W, Cmd-N and Cmd-L are the host's: it reads them wherever they
land and answers with the messages above.

## What is recorded, and by whom

The window's own controls are named for the episode's recorder: each tab
(`role="tab"`, named by its title), "Close <title>", "New tab" ("New tab
(no more tabs can open)" while it is disabled), "Search tabs", "Back",
"Forward", "Reload" ("Stop" while the page loads), the "Address" field and "Menu". The
page area is marked `data-casuro-remote` and is not recorded by the
episode: what happens inside the pages is recorded by the host.
