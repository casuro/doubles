import { useCallback, useEffect, useRef, useState } from "react";
import { FrameDrawer } from "./canvas";
import type {
  BrowserInput,
  BrowserNavAction,
  BrowserPage,
  BrowserPush,
  BrowserSession,
  BrowserViewport,
  CasuroBrowser,
} from "./types";

// The session behind <Browser>: opens the episode's browser on mount, keeps
// what the host pushes (the page, a refused navigation, where the connection
// stands) in React state, and hands pictures straight to a FrameDrawer so
// they never cause a render. Closed when the window goes away.

/** Where the window stands. `error` means `open` was refused. */
export type BrowserStatus = "connecting" | "open" | "reconnecting" | "closed" | "error";

export interface BrowserOptions {
  /** The page to open first; the episode's start page by default. */
  url?: string;
  /** The remote page's size; the episode's default when left out. */
  width?: number;
  height?: number;
  /** The browser to talk to; `window.casuro.browser` by default. */
  api?: CasuroBrowser;
  /** Every change of the page (its address, title, loading). */
  onPage?: (page: BrowserPage) => void;
}

export interface BrowserBlock {
  url: string;
  reason: string;
}

export interface BrowserApi {
  status: BrowserStatus;
  /** Why it closed, when `status` is `closed`. */
  reason?: string;
  /** The sentence `open` was refused with, when `status` is `error`. */
  error?: string;
  page: BrowserPage;
  /** The last refused navigation, until the next one starts or it is dismissed. */
  blocked: BrowserBlock | null;
  /** Whether a picture of the page has been drawn yet. */
  pictured: boolean;
  viewport: BrowserViewport;
  allow: string[];
  idleMs: number;
  /** Give it to the page's canvas: pictures are drawn there. */
  canvasRef: (canvas: HTMLCanvasElement | null) => void;
  /** Maps canvas positions to the remote page's pixels. */
  drawer: FrameDrawer;
  send(message: BrowserInput): void;
  goto(url: string): void;
  nav(action: Exclude<BrowserNavAction, "goto">): void;
  dismissBlocked(): void;
  /** Opens the browser again after it closed or failed to open. */
  reopen(): void;
}

const NO_PAGE: BrowserPage = { url: "", title: "", loading: false, canGoBack: false, canGoForward: false };

function hostBrowser(): CasuroBrowser | undefined {
  const w = window as unknown as { casuro?: { browser?: CasuroBrowser } };
  return w.casuro?.browser;
}

function sentenceOf(err: unknown): string {
  const text = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  return text.trim() || "The browser could not be opened.";
}

export function useBrowser(options: BrowserOptions = {}): BrowserApi {
  const [status, setStatus] = useState<BrowserStatus>("connecting");
  const [reason, setReason] = useState<string>();
  const [error, setError] = useState<string>();
  const [page, setPage] = useState<BrowserPage>(NO_PAGE);
  const [blocked, setBlocked] = useState<BrowserBlock | null>(null);
  const [pictured, setPictured] = useState(false);
  const [info, setInfo] = useState<{ viewport: BrowserViewport; allow: string[]; idleMs: number }>({
    viewport: { width: 1280, height: 800 },
    allow: [],
    idleMs: 0,
  });

  const [drawer] = useState(() => new FrameDrawer());
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const sessionRef = useRef<BrowserSession | null>(null);
  const offRef = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  const disposed = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const picturedRef = useRef(false);

  useEffect(() => {
    drawer.drawn = () => {
      if (picturedRef.current) return;
      picturedRef.current = true;
      setPictured(true);
    };
  }, [drawer]);

  const handle = useCallback(
    (data: BrowserPush) => {
      switch (data.type) {
        case "frame":
          drawer.frame(data.n, data.jpeg);
          return;
        case "page": {
          const next: BrowserPage = {
            url: data.url,
            title: data.title,
            loading: data.loading,
            canGoBack: data.canGoBack,
            canGoForward: data.canGoForward,
          };
          setPage(next);
          // A navigation has started: whatever was refused before is old news.
          if (next.loading) setBlocked(null);
          optionsRef.current.onPage?.(next);
          return;
        }
        case "blocked":
          setBlocked({ url: data.url, reason: data.reason });
          return;
        case "state":
          // A connection that is open again may be to a new browser, whose
          // frames are numbered from 1 again.
          if (data.state === "open") drawer.resetNumbering();
          if (data.state === "closed") {
            setReason(data.reason);
            setStatus("closed");
          } else {
            setStatus(data.state);
          }
          return;
      }
    },
    [drawer],
  );

  const start = useCallback(() => {
    const gen = ++generation.current;
    offRef.current?.();
    offRef.current = null;
    setStatus("connecting");
    setReason(undefined);
    setError(undefined);
    setBlocked(null);
    const api = optionsRef.current.api ?? hostBrowser();
    if (!api) {
      setError("This episode has no browser.");
      setStatus("error");
      return;
    }
    const { url, width, height } = optionsRef.current;
    const args: { url?: string; width?: number; height?: number } = {};
    if (url) args.url = url;
    if (width) args.width = width;
    if (height) args.height = height;
    api.open(args).then(
      (session) => {
        if (disposed.current) {
          session.close().catch(() => {});
          return;
        }
        if (gen !== generation.current) return;
        sessionRef.current = session;
        drawer.viewport = session.viewport;
        drawer.resetNumbering();
        setInfo({ viewport: session.viewport, allow: session.allow, idleMs: session.idleMs });
        offRef.current = session.on(handle);
        setStatus((s) => (s === "connecting" ? "open" : s));
      },
      (err: unknown) => {
        if (disposed.current || gen !== generation.current) return;
        setError(sentenceOf(err));
        setStatus("error");
      },
    );
  }, [drawer, handle]);

  useEffect(() => {
    // React's development double mount runs this, its cleanup and this
    // again at once: the close is put off a moment so the second mount
    // keeps the session instead of closing and opening a browser.
    if (closeTimer.current !== undefined) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    } else {
      disposed.current = false;
      start();
    }
    return () => {
      closeTimer.current = window.setTimeout(() => {
        closeTimer.current = undefined;
        disposed.current = true;
        offRef.current?.();
        offRef.current = null;
        const session = sessionRef.current;
        sessionRef.current = null;
        session?.close().catch(() => {});
      }, 0);
    };
  }, [start]);

  const send = useCallback((message: BrowserInput) => {
    sessionRef.current?.send(message);
  }, []);
  const goto = useCallback(
    (url: string) => {
      const target = url.trim();
      if (!target) return;
      setBlocked(null);
      send({ t: "nav", action: "goto", url: target });
    },
    [send],
  );
  const nav = useCallback(
    (action: Exclude<BrowserNavAction, "goto">) => {
      if (action !== "stop") setBlocked(null);
      send({ t: "nav", action });
    },
    [send],
  );
  const dismissBlocked = useCallback(() => setBlocked(null), []);
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => drawer.attach(canvas), [drawer]);

  return {
    status,
    reason,
    error,
    page,
    blocked,
    pictured,
    viewport: info.viewport,
    allow: info.allow,
    idleMs: info.idleMs,
    canvasRef,
    drawer,
    send,
    goto,
    nav,
    dismissBlocked,
    reopen: start,
  };
}
