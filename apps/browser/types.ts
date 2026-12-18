// What the Chrome window and the episode's host say to each other. The host
// is whatever shows the episode's page and holds a real browser beside it;
// the window draws only the browser's chrome (tabs, toolbar, address field)
// and says where the page goes. Every message names one window by `win`, a
// number the episode gives each window it opens (1, 2, ...).

export type BrowserTheme = "light" | "dark";

/** One tab of a window, as the host keeps it. */
export interface BrowserTab {
  id: number;
  /** "" for a new tab page. */
  url: string;
  title: string;
  /** A `data:` URL, or null for none (a globe is drawn). */
  favicon: string | null;
  loading: boolean;
  back: boolean;
  forward: boolean;
}

/** Window to host. */
export type BrowserRequest =
  /** Where the page area is, in the episode page's CSS pixels; `show` is true while the window is in front. The first `show: true` opens the window in the host. */
  | { win: number; show: boolean; x: number; y: number; w: number; h: number; r: number }
  /** The desktop's theme, which the pages follow. */
  | { win: number; theme: BrowserTheme }
  /** The window was closed in the desktop. */
  | { win: number; closed: true }
  | { win: number; tab: "new" }
  | { win: number; tab: "select" | "close"; id: number }
  /** "back", "forward", "reload", "stop" (while the tab in front is loading), or what was typed in the address field. */
  | { win: number; nav: string }
  /** Open the host's menu of the window's tabs or its three-dot menu, at this point. */
  | { win: number; menu: "tabs" | "more"; x: number; y: number };

/** Host to window. Each field is a separate thing the host says; absent fields say nothing. */
export interface BrowserNotice {
  /** The window it is about; absent for `newWindow` and `windowsFull`. */
  win?: number;
  /** The window's tabs in order, and the one in front. */
  tabs?: BrowserTab[];
  active?: number | null;
  /** How many more tabs the whole browser may open, across all its windows; 0 disables the + button. */
  tabsLeft?: number;
  /** The colours under the live page's top-left and top-right corners. */
  corners?: [string, string];
  /** A picture of the window's page (a `data:image/` URL), shown while it is not in front. */
  still?: string;
  /** Bring this window to the front. */
  focus?: true;
  /** Focus and select the address field (a new tab, Cmd-L). */
  focusAddress?: true;
  /** The window's last tab was closed: close the window. */
  closeWindow?: true;
  /** A new tab was refused: the browser holds as many as it can. */
  full?: true;
  /** Open another window (Cmd-N, the three-dot menu). */
  newWindow?: true;
  /** A new window was refused: as many are open as the host allows. */
  windowsFull?: true;
  /** This window has no browser behind it (the browser could not open, or the host allows no more windows): say so at once. */
  unavailable?: true;
  /** Why, with `unavailable`, for logs and tests; never shown to the person. */
  reason?: string;
}

/** The episode's host, as the window reaches it. */
export interface BrowserHost {
  send(request: BrowserRequest): void;
  /** Calls `handler` for every notice; returns the function that stops it. */
  listen(handler: (notice: BrowserNotice) => void): () => void;
  /**
   * True when the host lays a live page over the window's page area while the window is in front.
   * False when it only sends stills, which the window then shows in front too.
   */
  placesPages: boolean;
}
