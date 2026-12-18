import { useCallback, useEffect, useRef } from "react";
import { frameHost } from "./host";
import type { BrowserHost } from "./types";

/** The most Chrome windows open at once. */
export const BROWSER_MAX_WINDOWS = 4;

export interface BrowserWindowsOptions {
  /** Opens a desktop window holding `<Browser win={win} />`. */
  open: (win: number) => void;
  /** How many browser windows the desktop has open now. */
  count: number;
  host?: BrowserHost;
}

/**
 * Opening Chrome windows: from the Dock (`openWindow`) and when the host asks for one (Cmd-N, the
 * three-dot menu's New Window). Each new window gets the next number; at four nothing opens.
 */
export function useBrowserWindows({ open, count, host = frameHost() }: BrowserWindowsOptions) {
  // Counted here as well as in the desktop, so two asks between renders cannot pass four.
  const opened = useRef(count);
  opened.current = count;
  const next = useRef(0);
  const openRef = useRef(open);
  openRef.current = open;

  const openWindow = useCallback(() => {
    if (opened.current >= BROWSER_MAX_WINDOWS) return;
    opened.current += 1;
    next.current += 1;
    openRef.current(next.current);
  }, []);

  useEffect(() => host.listen((n) => { if (n.newWindow) openWindow(); }), [host, openWindow]);

  return { openWindow, canOpen: count < BROWSER_MAX_WINDOWS };
}
