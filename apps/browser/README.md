# Browser (React)

A web browser window, in the shape of current Chrome: one tab with the
page's title, Back, Forward, Reload (Stop while loading) and the address
field, and the page. Unlike the other doubles, the page is real: a browser
runs somewhere else and the window shows pictures of it, sending the
person's pointer, wheel, keys and pastes back. The episode's host provides
that browser through `window.casuro.browser`; the window holds no address
or key of its own.

```bash
cp -r apps/browser src/apps/browser
```

It needs only React 19. The styles are plain CSS scoped to `.kit-browser`,
drawn with the system font, coloured from the Casuro Kit variables
(`--ck-*`) when the page defines them.

## Use

```tsx
import { Browser, useBrowser } from "./apps/browser";

function Research() {
  const browser = useBrowser({ url: "https://en.wikipedia.org/wiki/Main_Page" });
  return (
    <div style={{ height: "100vh" }}>
      <Browser browser={browser} />
    </div>
  );
}
```

`<Browser>` fills the box it is in and works from 360px wide.

`useBrowser(options)` opens the browser on mount and closes it on unmount:

| Option | |
| --- | --- |
| `url` | The page to open first; the episode's start page when left out or not allowed. |
| `width`, `height` | The remote page's size; the episode's default when left out. |
| `api` | The browser to talk to; `window.casuro.browser` by default. |
| `onPage(page)` | Every change of the page: `url`, `title`, `loading`, `canGoBack`, `canGoForward`. |

It returns `status` (`connecting`, `open`, `reconnecting`, `closed`,
`error`), `page`, `blocked`, `reason`, `error`, and `goto(url)`,
`nav("back" | "forward" | "reload" | "stop")`, `reopen()`.

## What the host provides

```ts
const session = await casuro.browser.open({ url, width, height }); // all optional
session.viewport          // { width, height }: pointer positions are sent in these pixels
session.allow, session.idleMs, session.expiresAt
session.send(message)     // pointer, wheel, key, text or nav (types.ts, BrowserInput)
const off = session.on(handler)  // frame, page, blocked, state pushes (types.ts, BrowserPush)
await session.close()
```

`open` rejects with a sentence the window shows when the episode has no
browser. A `frame` carries a JPEG; the window draws the newest one and
drops older ones.

## What is recorded, and by whom

The window's own controls (Back, Forward, Reload, the address field, Open
again) are named, so the episode's recorder records them like any other
app's. The page canvas is marked `data-casuro-remote` and is not recorded
by the window: what happens inside the remote page is reported by the
browser behind it, not by this code.

## States

Opening (a loader), open, blocked (the address and why, over the last
picture, until the next navigation or Dismiss), reconnecting (a bar, the
picture kept), closed (why, and Open again), and could not open (the
sentence, and Try again).

## Trying it with nothing behind it

`fake-relay.ts` serves a made-up site on example.org with links, a search
field, a long page, a link to a site that is not allowed and a download.
`fakeCasuroBrowser(createFakeRelay())` gives a `window.casuro.browser` over
it, which `preview/browser.tsx` installs when the page has none.
