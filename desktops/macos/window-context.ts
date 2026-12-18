import { createContext, useContext } from "react";
import type { MacTheme } from "./types";

// What a window's content can know about the window it is in, and do to it:
// for content that draws its own top bar (a browser's tab strip) or lays
// something over itself that must follow the window.

export interface MacWindowContext {
  id: string;
  /** In front and not minimized: the window keys go to. */
  focused: boolean;
  minimized: boolean;
  maximized: boolean;
  theme: MacTheme;
  /** The window's corner radius in CSS pixels: 16, or 0 when maximized or in the phone layout. */
  radius: number;
  /**
   * Width kept free at the left of the content's top bar for the traffic lights, in CSS pixels:
   * 84 for a window opened with `titlebar: "hidden"`, 0 otherwise and in the phone layout.
   */
  controlsWidth: number;
  /** Closes the window, as its close button does (reported as `close`). */
  close: () => void;
  /** Brings the window to the front (reported as `focus` when it was not). */
  focus: () => void;
  /** Zooms or unzooms the window, as its green button does (reported as `maximize`). */
  zoom: () => void;
}

export const MacWindowContextValue = createContext<MacWindowContext | null>(null);

/** The window this content is drawn in, or null outside a <MacOS> window. */
export function useMacWindow(): MacWindowContext | null {
  return useContext(MacWindowContextValue);
}
