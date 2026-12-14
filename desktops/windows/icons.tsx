import { useId, type ReactNode, type SVGProps } from "react";

// Windows 11 icons in Fluent style, drawn by hand (as in desktops/windows.html).
// Decorative: the button around each one carries its accessible name.

type IconProps = SVGProps<SVGSVGElement>;

/** A gradient id that is safe inside url(#...) and unique per copy. */
function useGid() {
  return "kw" + useId().replace(/[^a-zA-Z0-9]/g, "");
}
function Lin({ id, from, to, x2 = 1, y2 = 1 }: { id: string; from: string; to: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}
function line(d: string, strokeWidth = 1.1) {
  return function Glyph(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d={d} />
      </svg>
    );
  };
}
const svg = (props: IconProps, viewBox: string, children: ReactNode) => (
  <svg aria-hidden="true" viewBox={viewBox} {...props}>
    {children}
  </svg>
);

export function StartLogo(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={g} from="#3ccbf4" to="#0067c0" /></defs>
    <path fill={`url(#${g})`} d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z" />
  </>);
}
export function ExplorerIcon(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={g} from="#ffd966" to="#f5b52e" x2={0} /></defs>
    <path fill="#e3a21a" d="M2 5.5A1.5 1.5 0 0 1 3.5 4h5.2l2.6 2h9.2A1.5 1.5 0 0 1 22 7.5V18a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18z" />
    <path fill={`url(#${g})`} d="M2 9a1.5 1.5 0 0 1 1.5-1.5h17A1.5 1.5 0 0 1 22 9v9a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18z" />
    <path fill="#1482dc" d="M2 15.5h20V18a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18z" />
  </>);
}
export function EdgeIcon(props: IconProps) {
  const a = useGid(), b = a + "b";
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={a} from="#3fd0f5" to="#0a5fb4" /><Lin id={b} from="#2fa84f" to="#9be15d" y2={0} /></defs>
    <circle cx="12" cy="12" r="10" fill={`url(#${a})`} />
    <path fill={`url(#${b})`} d="M4.2 15.6C5 11 8.6 8.4 12.6 8.4c3.2 0 5.6 1.9 5.6 4.1 0 1.5-1.2 2.2-2.5 2.2h-4.3c.3 2.6 2.6 4.1 5.3 4.1 1.6 0 3.2-.5 4.6-1.4A10 10 0 0 1 4.2 15.6z" />
    <path fill="#fff" fillOpacity=".85" d="M11.3 12.8c.2-1.6 1.2-2.5 2.6-2.5s2.3.9 2.3 2.5z" />
  </>);
}
export function NotepadIcon(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={g} from="#6cc4ff" to="#1f7fd6" x2={0} /></defs>
    <rect x="4" y="3" width="16" height="19" rx="2.2" fill={`url(#${g})`} />
    <rect x="6" y="6.5" width="12" height="13.5" rx="1" fill="#fff" />
    <path d="M8.5 10h7M8.5 13h7M8.5 16h4.5" stroke="#8aa4bd" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M8 2v3M12 2v3M16 2v3" stroke="#0f5aa6" strokeWidth="1.6" strokeLinecap="round" />
  </>);
}
export function TerminalIcon(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={g} from="#4a4a4a" to="#1c1c1c" x2={0} /></defs>
    <rect x="2" y="4" width="20" height="16" rx="3" fill={`url(#${g})`} />
    <path d="M6.5 9l3 3-3 3M11.5 15.5h5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </>);
}
export function SettingsIcon(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><Lin id={g} from="#8d99a8" to="#5a6574" /></defs>
    <g fill={`url(#${g})`}>
      <circle cx="12" cy="12" r="7.4" />
      {[0, 45, 90, 135].map((r) => <rect key={r} x="10.3" y="1.6" width="3.4" height="20.8" rx="1" transform={`rotate(${r} 12 12)`} />)}
    </g>
    <circle cx="12" cy="12" r="3.6" fill="#1f86dc" />
    <circle cx="12" cy="12" r="1.7" fill="#e8f3ff" />
  </>);
}
export function FolderIcon({ color = "#f5b52e", ...props }: IconProps & { color?: string }) {
  return svg(props, "0 0 16 16", <>
    <path fill={color} d="M1.5 4a1 1 0 0 1 1-1h3.3l1.4 1.3h6.3a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />
    <path fill="#fff" fillOpacity=".28" d="M1.5 6h13v6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />
  </>);
}

export const Search = line("M10.4 10.4l4 4M11.6 6.8a4.8 4.8 0 1 1-9.6 0 4.8 4.8 0 0 1 9.6 0z", 1.3);
export const Back = line("M13.5 8h-11M7 3.5L2.5 8 7 12.5");
export const Forward = line("M2.5 8h11M9 3.5L13.5 8 9 12.5");
export const Up = line("M8 13.5v-11M3.5 7L8 2.5 12.5 7");
export const Refresh = line("M13.5 8A5.5 5.5 0 1 1 11.7 3.9M12 1.2v3h-3");
export const Home = line("M2.5 7L8 2.5 13.5 7v6.5h-4v-4h-3v4h-4z");
export const Chevron = line("M6 3.5L10.5 8 6 12.5");
export const Power = line("M8 1.5v6M4.6 3.6a5.6 5.6 0 1 0 6.8 0", 1.2);
export const Mode = line("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 2v12");
export const Picture = line("M1.5 4a1.5 1.5 0 0 1 1.5-1.5h10A1.5 1.5 0 0 1 14.5 4v8a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 12zM1.5 11l4-4 3 3 2-2 4 4");
export const Wifi = line("M1.6 6.2a9.2 9.2 0 0 1 12.8 0M3.8 8.6a6 6 0 0 1 8.4 0M6 11a2.8 2.8 0 0 1 4 0M8 13.2h.01", 1.2);
export const Volume = line("M2 6h2.4L8 3v10L4.4 10H2zM10.5 5.6a3.4 3.4 0 0 1 0 4.8M12.4 3.8a6 6 0 0 1 0 8.4", 1.2);
export function Battery(props: IconProps) {
  return svg(props, "0 0 16 16", <>
    <rect x="1.5" y="4.5" width="11.5" height="7" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <rect x="3" y="6" width="6.4" height="4" rx=".6" fill="currentColor" />
    <path d="M14.4 6.8v2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </>);
}

// Caption buttons (10px, 1px strokes like Segoe Fluent Icons)
const cap = (children: ReactNode) => (props: IconProps) => svg({ fill: "none", stroke: "currentColor", ...props }, "0 0 10 10", children);
export const Minimize = cap(<path d="M0 5.5h10" />);
export const Maximize = cap(<rect x=".5" y=".5" width="9" height="9" rx="1.2" />);
export const RestoreDown = cap(<><rect x=".5" y="2.5" width="7" height="7" rx="1" /><path d="M2.5 2.5v-.8A1.2 1.2 0 0 1 3.7.5h4.6a1.2 1.2 0 0 1 1.2 1.2v4.6a1.2 1.2 0 0 1-1.2 1.2h-.8" /></>);
export const Close = cap(<path d="M.6.6l8.8 8.8M9.4.6L.6 9.4" strokeLinecap="round" />);

// Shell and app glyphs (16px grid, 1px strokes like Segoe Fluent Icons)
export const ChevronDown = line("M3.5 6L8 10.5 12.5 6");
export const ChevronUp = line("M3.5 10L8 5.5 12.5 10");
export const Plus = line("M8 2.5v11M2.5 8h11");
export const More = line("M3 8h.01M8 8h.01M13 8h.01", 1.8);
export const Bell = line("M4 11.5V7a4 4 0 0 1 8 0v4.5l1.2 1.2H2.8zM6.6 14a1.5 1.5 0 0 0 2.8 0");
export const Phone = line("M5 1.5h6a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM7 12.5h2");
export const Cut = line("M5.5 10.5L12 2M10.5 10.5L4 2M4.5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM11.5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z");
export const Copy = line("M5.5 4.5V3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H11M3.5 5h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z");
export const Paste = line("M6 2.5h4v2H6zM10 3.5h1.5a1 1 0 0 1 1 1V7M6 3.5H4.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1H7M8.5 8h5v6h-5z");
export const Rename = line("M2 5h8M2 11h5M12 2.5v11M10.5 2.5h3M10.5 13.5h3");
export const Share = line("M10 2.5l3.5 3.5L10 9.5M13.5 6H8a4.5 4.5 0 0 0-4.5 4.5v1");
export const Delete = line("M2.5 4h11M6 4V2.5h4V4M4 4l.7 9a1 1 0 0 0 1 .9h4.6a1 1 0 0 0 1-.9L12 4M6.8 6.5v5M9.2 6.5v5");
export const Sort = line("M5 2.5v11M2.5 11L5 13.5 7.5 11M11 13.5v-11M8.5 5L11 2.5 13.5 5");
export const View = line("M2.5 3h11v4h-11zM2.5 9.5h4.5v3.5H2.5zM9 9.5h4.5v3.5H9z");
export const Filter = line("M2 3h12l-4.5 5.5v4.5l-3-1.5v-3z");
export const Details = line("M2.5 3.5h11v9h-11zM8 3.5v9M9.5 6h2.5M9.5 8.5h2.5");
export const ListView = line("M2.5 4h11M2.5 8h11M2.5 12h11");
export const TilesView = line("M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5v4.5H9zM2.5 9h4.5v4.5H2.5zM9 9h4.5v4.5H9z");
export const Pin = line("M9.5 2l4.5 4.5-2 1-2.5 2.5-.5 3L5 9 8 6.5 9 4zM6.5 9.5L2 14");
export const Star = line("M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z");
export const Clock = line("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 4.5V8l2.5 1.5");
export const People = line("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM1.5 13.5a4.5 4.5 0 0 1 9 0M11 7a2 2 0 1 0 0-4M12 9.5a3.5 3.5 0 0 1 2.5 3.5");
export const Sparkle = line("M7 2.5l1.1 3 3 1.1-3 1.1L7 10.8 5.9 7.7l-3-1.1 3-1.1zM12 9.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z");

/** The Task View button: two overlapping windows, in the text colour. */
export function TaskView(props: IconProps) {
  return svg(props, "0 0 24 24", <>
    <path d="M8.5 5h10a1.5 1.5 0 0 1 1.5 1.5v9" fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="4" y="8" width="12.5" height="11" rx="1.6" fill="currentColor" />
  </>);
}
/** The weather widget on the taskbar's left: a sun. */
export function Sun(props: IconProps) {
  const g = useGid();
  return svg(props, "0 0 24 24", <>
    <defs><radialGradient id={g} cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#ffe17a" /><stop offset="1" stopColor="#f7a71b" /></radialGradient></defs>
    <circle cx="12" cy="12" r="10.5" fill={`url(#${g})`} />
  </>);
}
/** A file type icon, for lists: doc, sheet, slides, pdf, image, text. */
export function FileIcon({ kind = "doc", ...props }: IconProps & { kind?: "doc" | "sheet" | "slides" | "pdf" | "image" | "text" }) {
  const color = { doc: "#2b78d9", sheet: "#1d8a4e", slides: "#d35230", pdf: "#d13438", image: "#0f9ad8", text: "#6b6b6b" }[kind];
  return svg(props, "0 0 24 24", <>
    <path fill="#fff" stroke="#c8c8c8" d="M5.5 2.5h9l4 4v15h-13z" />
    <path fill="#e8e8e8" d="M14.5 2.5v4h4z" />
    {kind === "image" ? <path fill={color} d="M7.5 18l3.5-4.5 2.5 3 1.5-2 2.5 3.5z" /> : <path d="M8 10.5h8M8 13.5h8M8 16.5h5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />}
    <rect x="3" y="11" width="8" height="8" rx="1.2" fill={color} />
  </>);
}
/** A Quick access tile's folder, large and flat in the current Explorer style. */
export function BigFolder({ tint, ...props }: IconProps & { tint?: string }) {
  const g = useGid();
  return svg(props, "0 0 48 48", <>
    <defs><Lin id={g} from="#ffd75e" to="#f6b32b" x2={0} /></defs>
    <path fill="#e3a21a" d="M3 9.5A2.5 2.5 0 0 1 5.5 7h11.3l4 3.6h21.7A2.5 2.5 0 0 1 45 13.1V38a2.5 2.5 0 0 1-2.5 2.5h-37A2.5 2.5 0 0 1 3 38z" />
    <path fill={`url(#${g})`} d="M3 16a2.5 2.5 0 0 1 2.5-2.5h37A2.5 2.5 0 0 1 45 16v22a2.5 2.5 0 0 1-2.5 2.5h-37A2.5 2.5 0 0 1 3 38z" />
    {tint && <rect x="17" y="21" width="14" height="13" rx="2.5" fill={tint} />}
  </>);
}

/** Colour glyphs for File Explorer's navigation pane (16px). */
export function NavIcon({ kind, ...props }: IconProps & { kind: "home" | "gallery" | "cloud" | "pc" | "network" | "desktop" | "downloads" | "documents" | "pictures" | "music" | "videos" }) {
  const body: Record<typeof kind, ReactNode> = {
    home: <><path fill="#2f8ce6" d="M8 1.6l6.4 5.2v7.1a.9.9 0 0 1-.9.9H2.5a.9.9 0 0 1-.9-.9V6.8z" /><path fill="#fff" fillOpacity=".9" d="M6.3 14.8v-4.1h3.4v4.1z" /></>,
    gallery: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.6" fill="#0f9ad8" /><path fill="#bfe8ff" d="M3 12l3.4-4 2.4 2.6 1.4-1.4L13 12z" /><circle cx="11" cy="5.6" r="1.2" fill="#fff" /></>,
    cloud: <path fill="#0f78d4" d="M4.3 13a3 3 0 0 1-.4-6A4.3 4.3 0 0 1 12.2 6a3.5 3.5 0 0 1 .3 7z" />,
    pc: <><rect x="1.5" y="2.5" width="13" height="8.5" rx="1" fill="#2f8ce6" /><rect x="2.6" y="3.6" width="10.8" height="6.3" fill="#9fd4ff" /><path fill="#6b6b6b" d="M5.5 13.5h5v1h-5zM7.3 11h1.4v2.5H7.3z" /></>,
    network: <><rect x="5.5" y="1.5" width="5" height="4" rx=".6" fill="#2f8ce6" /><rect x="1.5" y="10.5" width="5" height="4" rx=".6" fill="#2f8ce6" /><rect x="9.5" y="10.5" width="5" height="4" rx=".6" fill="#2f8ce6" /><path d="M8 5.5v2.5M4 10.5V8h8v2.5" stroke="#6b6b6b" fill="none" /></>,
    desktop: <><rect x="1.5" y="2.5" width="13" height="9" rx="1" fill="#3a96dd" /><path fill="#6b6b6b" d="M5.5 13.5h5v1h-5zM7.3 11.5h1.4v2H7.3z" /></>,
    downloads: <><path fill="#1f9e5a" d="M7 1.5h2v6.2l2.3-2.3 1.4 1.4L8 11.5 3.3 6.8l1.4-1.4L7 7.7z" /><rect x="2" y="12.5" width="12" height="2" rx=".6" fill="#1f9e5a" /></>,
    documents: <><path fill="#fff" stroke="#8a8a8a" d="M3.5 1.5h6l3 3v10h-9z" /><path d="M5.5 7.5h5M5.5 9.5h5M5.5 11.5h3.5" stroke="#2b78d9" /></>,
    pictures: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.4" fill="#c239b3" /><path fill="#f7c8f1" d="M3 12l3.4-4 2.4 2.6 1.4-1.4L13 12z" /></>,
    music: <path fill="#ca5010" d="M6 3.5l8-2v9.2a2 2 0 1 1-1.4-1.9V4.3L7.4 5.6v6.6a2 2 0 1 1-1.4-1.9z" />,
    videos: <><rect x="1.5" y="3.5" width="9" height="9" rx="1.4" fill="#7a5af8" /><path fill="#7a5af8" d="M11.5 7l3-2v6l-3-2z" /></>,
  };
  return svg(props, "0 0 16 16", body[kind]);
}

/** Colour glyphs for the Settings navigation pane (20px). */
export function SettingsNavIcon({ kind, ...props }: IconProps & { kind: "home" | "system" | "bluetooth" | "network" | "personalization" | "apps" | "accounts" | "time" | "gaming" | "accessibility" | "privacy" | "update" }) {
  const body: Record<typeof kind, ReactNode> = {
    home: <><path fill="#e8873a" d="M10 2.2l7.5 6.1V17a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V8.3z" /><path fill="#fff" fillOpacity=".85" d="M8 18v-5h4v5z" /></>,
    system: <><rect x="2" y="4" width="16" height="10" rx="1.2" fill="#2f8ce6" /><rect x="3.2" y="5.2" width="13.6" height="7.6" fill="#62b4ff" /><path fill="#7a7a7a" d="M7 16.5h6v1.2H7z" /></>,
    bluetooth: <path d="M6 6.5l8 7-4 3.5v-14l4 3.5-8 7" fill="none" stroke="#1b78e0" strokeWidth="1.8" strokeLinejoin="round" />,
    network: <><path fill="#2f8ce6" d="M10 16.5L1.8 8a11.6 11.6 0 0 1 16.4 0z" /><path fill="#9fd4ff" d="M10 16.5L5.2 11.4a6.8 6.8 0 0 1 9.6 0z" /></>,
    personalization: <><path fill="#e8873a" d="M3 17c0-2.2 1.3-3.6 3-3.6s2.4 1.2 2.4 2.4c0 1.6-1.7 2.2-5.4 1.2z" /><path fill="#7a7a7a" d="M7.4 12.2L15.8 3a1.2 1.2 0 0 1 1.7 1.7l-9.1 8.5z" /></>,
    apps: <><rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1" fill="#5b6b7c" /><rect x="11" y="2.5" width="6.5" height="6.5" rx="1" fill="#5b6b7c" /><rect x="2.5" y="11" width="6.5" height="6.5" rx="1" fill="#5b6b7c" /><rect x="11" y="11" width="6.5" height="6.5" rx="1" fill="#2f8ce6" /></>,
    accounts: <><circle cx="10" cy="6.5" r="4" fill="#2ca86e" /><path fill="#2ca86e" d="M2.5 18a7.5 6 0 0 1 15 0z" /></>,
    time: <><circle cx="10" cy="10" r="8" fill="#2f8ce6" /><path d="M2.5 10h15M10 2c2.2 2.4 2.2 13.6 0 16M10 2c-2.2 2.4-2.2 13.6 0 16" stroke="#bfe3ff" fill="none" /></>,
    gaming: <><path fill="#7a7a7a" d="M5.5 5.5h9a4 4 0 0 1 3.9 4.9l-.8 3.6a1.8 1.8 0 0 1-3 .8L12.5 12h-5l-2.1 2.8a1.8 1.8 0 0 1-3-.8l-.8-3.6a4 4 0 0 1 3.9-4.9z" /><path d="M6.5 8v3M5 9.5h3" stroke="#fff" strokeLinecap="round" /><circle cx="13.5" cy="9.5" r="1" fill="#fff" /></>,
    accessibility: <><circle cx="10" cy="3.5" r="1.8" fill="#1b78e0" /><path d="M3.5 6.8l6.5 1.4 6.5-1.4M10 8.2v4.3l-3 5M10 12.5l3 5" fill="none" stroke="#1b78e0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
    privacy: <><path fill="#7a7a7a" d="M10 1.8l7 2.6v5.2c0 4.3-3 7.4-7 8.6-4-1.2-7-4.3-7-8.6V4.4z" /><path fill="#b0b0b0" d="M10 1.8v16.4c-4-1.2-7-4.3-7-8.6V4.4z" /></>,
    update: <><path d="M16.2 8.2A6.5 6.5 0 0 0 4.4 6.4M3.8 11.8a6.5 6.5 0 0 0 11.8 1.8" fill="none" stroke="#1b78e0" strokeWidth="2" strokeLinecap="round" /><path fill="#1b78e0" d="M17 3.5v5.2h-5.2zM3 16.5v-5.2h5.2z" /></>,
  };
  return svg(props, "0 0 20 20", body[kind]);
}
