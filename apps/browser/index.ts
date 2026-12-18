export { Browser, BROWSER_MAX_TABS, type BrowserProps } from "./Browser";
export { useBrowserWindows, BROWSER_MAX_WINDOWS, type BrowserWindowsOptions } from "./use-browser-windows";
export { frameHost, readNotice } from "./host";
export { createFakeHost } from "./fake-host";
export { AppLogo, appTile } from "./icons";
export type * from "./types";

/** The app's name, as the Dock, the menu bar and the Window menu show it. */
export const BROWSER_NAME = "Chrome";
