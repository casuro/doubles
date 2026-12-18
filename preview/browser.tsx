import { useState } from "react";
import { Browser, createFakeRelay, fakeCasuroBrowser, useBrowser, type CasuroBrowser } from "../apps/browser";

// The Browser window over the fake relay, which serves a made-up site on
// example.org, so the window can be tried with no Casuro behind it. When the
// page already has a `window.casuro.browser` (inside an episode), that one is
// used instead. The two buttons above show the closed and lost states.

const relay = createFakeRelay({ token: "fake" });
const host = window as unknown as { casuro?: { browser?: CasuroBrowser } };
if (!host.casuro) host.casuro = { browser: fakeCasuroBrowser(relay, "fake") };

export function BrowserPreview() {
  const browser = useBrowser();
  const [, bump] = useState(0);
  const bar = { display: "flex", gap: 8, padding: 8, font: "13px system-ui", background: "#f6f8fa" } as const;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={bar}>
        <button type="button" onClick={() => (relay.close("idle"), bump((n) => n + 1))}>Close for being idle</button>
        <button type="button" onClick={() => (relay.drop(), bump((n) => n + 1))}>Drop the connection</button>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Browser browser={browser} />
      </div>
    </div>
  );
}
