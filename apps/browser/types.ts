// The Browser double's messages, as the episode's host speaks them through
// `window.casuro.browser`. The window sends input; the host pushes pictures
// and page details back. Kept here, not in a global declaration, so the
// folder can be copied into any episode without clashing with its own types.

/** The remote page's size in pixels. Pointer positions are sent in these. */
export interface BrowserViewport {
  width: number;
  height: number;
}

/** Modifier keys, as one bitmask: Alt 1, Ctrl 2, Meta 4, Shift 8. */
export type BrowserMods = number;

export type BrowserButton = "none" | "left" | "middle" | "right";

export type BrowserNavAction = "goto" | "back" | "forward" | "reload" | "stop";

/** What the window sends: one pointer, wheel, key, text or nav message. */
export type BrowserInput =
  | {
      t: "pointer";
      kind: "move" | "down" | "up";
      x: number;
      y: number;
      button: BrowserButton;
      /** Buttons held, as a bitmask: left 1, right 2, middle 4. */
      buttons: number;
      clicks: number;
      mods: BrowserMods;
    }
  | { t: "wheel"; x: number; y: number; dx: number; dy: number; mods: BrowserMods }
  | { t: "key"; kind: "down" | "up"; key: string; code: string; text?: string; mods: BrowserMods; repeat?: boolean }
  | { t: "text"; text: string }
  | { t: "nav"; action: BrowserNavAction; url?: string };

/** What the page is now. */
export interface BrowserPage {
  url: string;
  title: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

/** Why a navigation was refused. */
export type BrowserBlockedReason = "not_a_url" | "not_https" | "not_allowed" | "download" | "popup";

/** Where the connection to the browser stands. */
export type BrowserConnection = "connecting" | "open" | "reconnecting" | "closed";

/** Why the browser closed. Unknown reasons are shown as a plain "closed". */
export type BrowserClosedReason = "idle" | "limit" | "lost" | "replaced" | "crashed" | (string & {});

/** What the host pushes to the window. */
export type BrowserPush =
  | { type: "frame"; n: number; width: number; height: number; jpeg: ArrayBuffer }
  | ({ type: "page" } & BrowserPage)
  | { type: "blocked"; url: string; reason: BrowserBlockedReason | (string & {}) }
  | { type: "state"; state: BrowserConnection; reason?: BrowserClosedReason };

export interface BrowserOpenOptions {
  /** The page to start on; the episode's own start page when left out or not allowed. */
  url?: string;
  width?: number;
  height?: number;
}

/** An open browser session. */
export interface BrowserSession {
  viewport: BrowserViewport;
  /** The hosts the candidate can visit. */
  allow: string[];
  /** How long the browser stays open without input. */
  idleMs: number;
  /** When the browser closes, whatever happens (ms since the epoch). */
  expiresAt: number;
  /** Dropped when the session is closed. */
  send(message: BrowserInput): void;
  /** Called with every push; returns a function that stops it. */
  on(handler: (data: BrowserPush) => void): () => void;
  close(): Promise<void>;
}

/** `window.casuro.browser`. */
export interface CasuroBrowser {
  /** Rejects with a sentence that can be shown when the episode has no browser. */
  open(options?: BrowserOpenOptions): Promise<BrowserSession>;
}
