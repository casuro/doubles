import { useEffect } from "react";
import { PLACEHOLDER_APPS, Windows, useWindows, type WindowSpec } from "../desktops/windows";

// desktops/windows.html's desktop, driving the React kit: the same Start,
// taskbar and placeholder windows (File Explorer, Edge, Notepad, Terminal,
// Settings), with Naman signed in.
// For screenshots: &theme=dark, and &state=start, explorer or settings opens that state.

const params = new URLSearchParams(location.search);
const state = params.get("state");

function windowFor(id: string): WindowSpec[] {
  const app = PLACEHOLDER_APPS.find((a) => a.id === id);
  return app?.window ? [{ id: app.id, title: app.name, icon: app.icon, app: app.id, ...app.window() }] : [];
}

export function WindowsPreview() {
  const desktop = useWindows({
    theme: params.get("theme") === "dark" ? "dark" : "light",
    windows: state === "explorer" || state === "settings" ? windowFor(state) : [],
    onEvent(event) {
      if (event.type === "power") console.info("Sleep from Start");
    },
  });
  useEffect(() => {
    if (state === "start") desktop.setStartOpen(true);
  }, [desktop.setStartOpen]);
  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Windows desktop={desktop} apps={PLACEHOLDER_APPS} user={{ name: "Naman Shukla" }} />
    </div>
  );
}
