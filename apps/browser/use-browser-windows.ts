import { useCallback, useEffect, useRef, useState } from "react";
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
 * three-dot menu's New Window). Each new window gets the next number. At four nothing opens, nor
 * after the host says it allows no more (`windowsFull`), until one of the open windows closes.
 */
export function useBrowserWindows({ open, count, host = frameHost() }: BrowserWindowsOptions) {
  // Counted here as well as in the desktop, so two asks between renders cannot pass four.
  const opened = useRef(count);
  opened.current = count;
  // How many were open when the host said it allows no more; null while it has not said so.
  const [fullAt, setFullAt] = useState<number | null>(null);
  const full = useRef(fullAt);
  full.current = fullAt;
  const next = useRef(0);
  const openRef = useRef(open);
  openRef.current = open;

  // A window closed since then: the host may take another.
  useEffect(() => { if (fullAt !== null && count < fullAt) setFullAt(null); }, [count, fullAt]);

  const openWindow = useCallback(() => {
    if (opened.current >= BROWSER_MAX_WINDOWS) return;
    if (full.current !== null && opened.current >= full.current) return;
    opened.current += 1;
    next.current += 1;
    openRef.current(next.current);
  }, []);

  useEffect(() => host.listen((n) => {
    if (n.windowsFull) { full.current = opened.current; setFullAt(opened.current); }
    else if (n.newWindow) openWindow();
  }), [host, openWindow]);

  return { openWindow, canOpen: count < BROWSER_MAX_WINDOWS && (fullAt === null || count < fullAt) };
}
