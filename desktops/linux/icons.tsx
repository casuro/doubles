import { useId, type ReactNode, type SVGProps } from "react";

// Symbolic icons (Adwaita style, 16px grid) for the shell and header bars,
// and app icons drawn in the style of Yaru 26.04 for the dock. Decorative:
// the button around each one carries its accessible name.

type IconProps = SVGProps<SVGSVGElement>;

function symbolic(d: ReactNode) {
  return function Icon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
        {d}
      </svg>
    );
  };
}

export const Wifi = symbolic(<path d="M8 13.6 1.2 5.4a10.6 10.6 0 0 1 13.6 0z" fill="currentColor" stroke="none" />);
export const Volume = symbolic(<><path d="M1.5 5.6h2.6L7.6 2.4v11.2L4.1 10.4H1.5z" fill="currentColor" stroke="none" /><path d="M10.2 5.6a3.4 3.4 0 0 1 0 4.8M12.3 3.6a6.3 6.3 0 0 1 0 8.8" /></>);
export const Battery = symbolic(<><rect x="4.25" y="2.75" width="7.5" height="11.5" rx="1.6" /><path d="M6.6 1.2h2.8" /><rect x="5.9" y="6.6" width="4.2" height="6" rx=".6" fill="currentColor" stroke="none" /></>);
export const Power = symbolic(<path d="M8 1.8v6M4.4 4a5.3 5.3 0 1 0 7.2 0" />);
export const Bluetooth = symbolic(<path d="m4.5 5 7 6L8 14V2l3.5 3-7 6" />);
export const Moon = symbolic(<><circle cx="8" cy="8" r="6" /><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none" /></>);
export const Gear = symbolic(<><circle cx="8" cy="8" r="2.2" /><path d="M6.9 1.6h2.2l.4 1.8 1.2.6 1.6-1 1.5 1.5-1 1.6.6 1.2 1.8.4v2.2l-1.8.4-.6 1.2 1 1.6-1.5 1.5-1.6-1-1.2.6-.4 1.8H6.9l-.4-1.8-1.2-.6-1.6 1-1.5-1.5 1-1.6-.6-1.2-1.8-.4V6.9l1.8-.4.6-1.2-1-1.6 1.5-1.5 1.6 1 1.2-.6z" /></>);
export const Lock = symbolic(<><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5 7V5a3 3 0 0 1 6 0v2" /></>);
export const Minimize = symbolic(<path d="M4.5 10.5h7" />);
export const Maximize = symbolic(<rect x="4.5" y="4.5" width="7" height="7" rx="1" />);
export const Restore = symbolic(<><rect x="4" y="6" width="6" height="6" rx="1" /><path d="M6 4h5a1 1 0 0 1 1 1v5" /></>);
export const Close = symbolic(<path d="m4.5 4.5 7 7m0-7-7 7" />);
export const Search = symbolic(<><circle cx="6.8" cy="6.8" r="4.6" /><path d="m10.3 10.3 3.9 3.9" /></>);
export const Back = symbolic(<path d="m10 3-5 5 5 5" />);
export const Forward = symbolic(<path d="m6 3 5 5-5 5" />);
export const Reload = symbolic(<path d="M13.5 8A5.5 5.5 0 1 1 11.6 3.8M12 1.5v3h-3" />);
export const Menu = symbolic(<path d="M2.5 4h11M2.5 8h11M2.5 12h11" />);
export const Grid = symbolic(<><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></>);
export const Plus = symbolic(<path d="M8 3v10M3 8h10" />);
export const Down = symbolic(<path d="m4 6 4 4 4-4" />);
export const Home = symbolic(<path d="M2.2 7.6 8 2.4l5.8 5.2M3.8 6.4v7.1h3v-4h2.4v4h3V6.4" />);
export const Clock = symbolic(<><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" /></>);
export const Star = symbolic(<path d="m8 1.8 1.9 4 4.3.5-3.2 3 .9 4.3L8 11.4l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" fill="currentColor" />);
export const Doc = symbolic(<><path d="M3.5 1.8h5.6l3.4 3.4v9H3.5z" /><path d="M5.8 7.5h4.4M5.8 10h4.4" /></>);
export const Download = symbolic(<path d="M8 2v8.2m-3.5-3.5L8 10.2l3.5-3.5M3 13.8h10" />);
export const Picture = symbolic(<><rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.4" /><circle cx="10.5" cy="6" r="1.1" fill="currentColor" stroke="none" /><path d="m1.8 11.6 3.8-4.2 3.2 3.4" /></>);
export const Trash = symbolic(<><path d="M2.5 4h11M6 4V2.4h4V4M3.8 4l.8 10h6.8l.8-10" /><path d="M6.6 6.6v5M9.4 6.6v5" /></>);
export const Music = symbolic(<><path d="M6 12.2V3.2l7-1.4v9" /><circle cx="4.2" cy="12.2" r="1.8" fill="currentColor" /><circle cx="11.2" cy="10.8" r="1.8" fill="currentColor" /></>);
export const Film = symbolic(<><rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.2" /><path d="M4.6 2.8v10.4M11.4 2.8v10.4M1.8 5.6h2.8M1.8 8h2.8M1.8 10.4h2.8M11.4 5.6h2.8M11.4 8h2.8M11.4 10.4h2.8" /></>);
export const Network = symbolic(<><rect x="1.8" y="2.4" width="12.4" height="4.6" rx="1.2" /><rect x="1.8" y="9" width="12.4" height="4.6" rx="1.2" /><circle cx="4.4" cy="4.7" r=".6" fill="currentColor" /><circle cx="4.4" cy="11.3" r=".6" fill="currentColor" /></>);
export const Kebab = symbolic(<><circle cx="8" cy="3.4" r="1" fill="currentColor" stroke="none" /><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" /><circle cx="8" cy="12.6" r="1" fill="currentColor" stroke="none" /></>);
export const List = symbolic(<path d="M2.5 3.5h1M6 3.5h7.5M2.5 8h1M6 8h7.5M2.5 12.5h1M6 12.5h7.5" />);
export const FolderSearch = symbolic(<><path d="M14 7V5.2a1 1 0 0 0-1-1H8L6.6 2.8H3a1 1 0 0 0-1 1v8.4a1 1 0 0 0 1 1h3.6" /><circle cx="10.6" cy="10.6" r="2.6" /><path d="m12.5 12.5 2 2" /></>);
export const Screenshot = symbolic(<><path d="M1.8 5V3.2a1.4 1.4 0 0 1 1.4-1.4H5M11 1.8h1.8a1.4 1.4 0 0 1 1.4 1.4V5M14.2 11v1.8a1.4 1.4 0 0 1-1.4 1.4H11M5 14.2H3.2a1.4 1.4 0 0 1-1.4-1.4V11" /><circle cx="8" cy="8" r="2.4" /></>);
export const PowerMode = symbolic(<><path d="M2.4 11.6a6 6 0 1 1 11.2 0" /><path d="m8 9.6 2.6-3.2" /><circle cx="8" cy="10" r=".9" fill="currentColor" stroke="none" /></>);
export const BellOff = symbolic(<><path d="M5 12.2H2.6c1-1 1.6-2 1.6-4.4a3.8 3.8 0 0 1 6.1-3M11.8 7.2c0 2.6.6 4 1.6 5H7.4M6.4 14h3.2" /><path d="m2 14 12-12" /></>);
export const Wired = symbolic(<><rect x="6" y="1.8" width="4" height="3.4" rx=".6" /><rect x="1.8" y="10.8" width="4" height="3.4" rx=".6" /><rect x="10.2" y="10.8" width="4" height="3.4" rx=".6" /><path d="M8 5.2v3H3.8v2.6M8 8.2h4.2v2.6" /></>);

// The Ubuntu Dock's Show Apps button in 26.04: the circle of friends, a
// ring broken by three dots just outside it.
export function ShowApps(props: IconProps) {
  const c = 18, r = 12.6, d = 13.6, gap = 23;
  const at = (deg: number, rad: number) => [c + rad * Math.cos((deg * Math.PI) / 180), c + rad * Math.sin((deg * Math.PI) / 180)];
  const dots = [-58, 62, 182];
  const arcs = dots.map((a, i) => {
    const [x1, y1] = at(a + gap, r), [x2, y2] = at(dots[(i + 1) % 3] + (i === 2 ? 360 : 0) - gap, r);
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" {...props}>
      <path d={arcs.join("")} strokeWidth="3.4" strokeLinecap="butt" />
      {dots.map((a) => { const [x, y] = at(a, d); return <circle key={a} cx={x} cy={y} r="4.6" fill="currentColor" stroke="none" />; })}
    </svg>
  );
}

// An id safe inside url(#...), whatever characters useId() picks.
const useSvgId = () => "g" + useId().replace(/[^\w-]/g, "");

export type FolderGlyph = "home" | "desktop" | "documents" | "downloads" | "music" | "pictures" | "public" | "templates" | "videos";

const GLYPHS: Record<FolderGlyph, ReactNode> = {
  home: <path d="M24 37.5 32 30.5l8 7M26.5 35.5V45h4.5v-5h2v5h4.5v-9.5" />,
  desktop: <><rect x="24" y="31" width="16" height="11" rx="1.2" /><path d="M29 45.5h6M32 42v3.5" /></>,
  documents: <><path d="M26 29.5h8l4 4v13H26z" /><path d="M29 36.5h6M29 39.5h6M29 42.5h4" /></>,
  downloads: <path d="M32 29v12m-4.5-4.5L32 41l4.5-4.5M26.5 45h11" />,
  music: <><path d="M30 43V31.5l7-1.5v11" /><circle cx="28" cy="43" r="2" fill="currentColor" /><circle cx="35" cy="41" r="2" fill="currentColor" /></>,
  pictures: <><path d="m24.5 44.5 6-7.5 4.5 5 2-2.5 3 5z" fill="currentColor" /><circle cx="37" cy="32.5" r="2" fill="currentColor" /></>,
  public: <><circle cx="27.5" cy="38" r="2.4" /><circle cx="36.5" cy="32.5" r="2.4" /><circle cx="36.5" cy="43.5" r="2.4" /><path d="m29.6 36.8 4.8-3M29.6 39.2l4.8 3" /></>,
  templates: <><rect x="26" y="30" width="5" height="15" rx="1" /><path d="M26 33.5h2.5M26 37h2.5M26 40.5h2.5M34.5 30v11.5l1.75 3.5 1.75-3.5V30z" /></>,
  videos: <><rect x="25" y="30" width="14" height="15" rx="1.2" /><path d="M28 30v15M36 30v15M25 34h3M25 37.5h3M25 41h3M36 34h3M36 37.5h3M36 41h3" /></>,
};

// A Yaru 26.04 folder: a red-orange back, an orange front with a light top
// edge, and an optional dark glyph (Home, Documents...).
export function FolderIcon({ glyph, ...props }: IconProps & { glyph?: FolderGlyph }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <path d="M6 15.5a3.5 3.5 0 0 1 3.5-3.5h14l4 4H54.5a3.5 3.5 0 0 1 3.5 3.5V27H6z" style={{ fill: "var(--lx-folder-back, #a22805)" }} />
      <rect x="6" y="20" width="52" height="34" rx="3.5" style={{ fill: "var(--lx-folder, #da5b2a)" }} />
      <path d="M9.5 20h45a3.5 3.5 0 0 1 3.5 3.5V24H6v-.5A3.5 3.5 0 0 1 9.5 20z" style={{ fill: "var(--lx-folder-top, #e17951)" }} />
      <path d="M6 50.5h52a3.5 3.5 0 0 1-3.5 3.5h-45A3.5 3.5 0 0 1 6 50.5z" style={{ fill: "var(--lx-folder-foot, #e07449)" }} />
      {glyph && <g fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--lx-folder-glyph, #731505)", color: "var(--lx-folder-glyph, #731505)" }}>{GLYPHS[glyph]}</g>}
    </svg>
  );
}
export function FilesIcon(props: IconProps) {
  const g = useSvgId();
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <defs><linearGradient id={g} x2="0" y2="1"><stop offset="0" stopColor="#c9c9c9" /><stop offset="1" stopColor="#9b9b9b" /></linearGradient></defs>
      <path d="M8 16a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v6H8z" fill="#e8582a" />
      <rect x="8" y="14" width="48" height="40" rx="6" fill={`url(#${g})`} />
      <rect x="8" y="14" width="48" height="3" fill="#ffffff" fillOpacity=".35" />
      <rect x="26" y="22" width="12" height="3.4" rx="1.7" fill="#fafafa" />
    </svg>
  );
}
export function FirefoxIcon(props: IconProps) {
  const g = useSvgId();
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <defs>
        <radialGradient id={`${g}a`} cx=".35" cy=".35"><stop offset="0" stopColor="#b58cff" /><stop offset="1" stopColor="#3b1d8f" /></radialGradient>
        <linearGradient id={`${g}b`} x2="1" y2="1"><stop offset="0" stopColor="#ffbd4f" /><stop offset=".55" stopColor="#ff7139" /><stop offset="1" stopColor="#e31587" /></linearGradient>
      </defs>
      <circle cx="32" cy="33" r="23" fill={`url(#${g}a)`} />
      <path d="M32 7C21 7 12 13 8.5 22c3-2.5 6.5-3.5 10-3.5-1.5 2-2.3 4.4-2.3 6.8 3.2-3 7.6-4.3 12-3.4 7.4 1.5 12.2 8.6 10.8 16-1.5 7.8-9.2 12.6-17 11 4.6 4.3 11 6.2 17.3 4.8C51 51.3 58.4 41 57 29.7 55.3 16.8 44.6 7 32 7z" fill={`url(#${g}b)`} />
    </svg>
  );
}
export function TextEditorIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <rect x="11" y="7" width="40" height="50" rx="5" fill="#fafafa" />
      <path d="M11 12a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v4H11z" fill="#3584e4" />
      <path d="M18 25h26M18 32h20M18 39h14" stroke="#b0b0b0" strokeWidth="2.6" strokeLinecap="round" />
      <path d="m36.5 50.5 2-7 16-16 5 5-16 16z" fill="#f6c342" />
      <path d="m36.5 50.5 2-7 5 5z" fill="#f2d9a8" />
      <path d="m52.5 29.5 2-2 5 5-2 2z" fill="#e66100" />
    </svg>
  );
}
export function TerminalIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <rect x="7" y="10" width="50" height="45" rx="6" fill="#4a1d3f" />
      <rect x="7" y="10" width="50" height="4" rx="2" fill="#5e2750" />
      <path d="m16 24 7.5 5.5L16 35M27 36h11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function SettingsIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <circle cx="32" cy="32" r="26" fill="#f2f2f2" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#c0bfbc" strokeWidth="1.5" />
      <path d="M29 12.5h6l1.2 6 4 1.7 5-3.4 4.3 4.3-3.4 5 1.7 4 6 1.2v6l-6 1.2-1.7 4 3.4 5-4.3 4.3-5-3.4-4 1.7-1.2 6h-6l-1.2-6-4-1.7-5 3.4-4.3-4.3 3.4-5-1.7-4-6-1.2v-6l6-1.2 1.7-4-3.4-5 4.3-4.3 5 3.4 4-1.7z" fill="#77767b" />
      <circle cx="32" cy="32" r="9" fill="#f2f2f2" />
      <circle cx="32" cy="32" r="5" fill="#77767b" />
    </svg>
  );
}
export function TrashIcon(props: IconProps) {
  const g = useSvgId();
  // Three green arrows chasing round a circle: the recycle mark.
  const arrows = [0, 120, 240].map((rot) => (
    <g key={rot} transform={`rotate(${rot} 32 43) translate(32 43) scale(1.25) translate(-32 -41)`}>
      <path d="M26.2 36.2a7.6 7.6 0 0 1 9.6-2.4" fill="none" stroke="#2ea446" strokeWidth="3.4" />
      <path d="m34.6 30.2 4.6 4.4-6.2 1.2z" fill="#2ea446" />
    </g>
  ));
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <defs><linearGradient id={g} x2="0" y2="1"><stop offset="0" stopColor="#fbfbfb" /><stop offset="1" stopColor="#cfcfcf" /></linearGradient></defs>
      <path d="M12.5 13a6 6 0 0 1 6-6h27a6 6 0 0 1 6 6l-2 42a5 5 0 0 1-5 4.8h-25a5 5 0 0 1-5-4.8z" fill={`url(#${g})`} stroke="#b9b9b9" strokeWidth="1" />
      <rect x="16" y="10" width="32" height="17" rx="5" fill="#939393" />
      <rect x="16.5" y="10" width="31" height="3" rx="1.5" fill="#7a7a7a" />
      {arrows}
    </svg>
  );
}

// The wallpaper, our own: plum in the light style and graphite in the dark
// style, as Ubuntu 26.04 pairs its default wallpaper. Large soft arcs, no
// mascot or vendor artwork.
export function Wallpaper({ dark = false }: { dark?: boolean }) {
  const g = useSvgId();
  const c = dark
    ? { base0: "#2f2f2f", base1: "#282828", deep: "#202020", rim: "#3a3a3a", glow: "#353535", line: "#ffffff" }
    : { base0: "#6e2a4f", base1: "#5e2245", deep: "#44172f", rim: "#a8405f", glow: "#7a3157", line: "#ffd6e4" };
  return (
    <svg aria-hidden="true" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${g}0`} cx="960" cy="560" r="1150" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c.base0} /><stop offset="1" stopColor={c.base1} /></radialGradient>
        <radialGradient id={`${g}1`} cx="1420" cy="420" r="760" gradientUnits="userSpaceOnUse"><stop offset=".55" stopColor={c.deep} stopOpacity=".95" /><stop offset=".86" stopColor={c.deep} stopOpacity=".35" /><stop offset="1" stopColor={c.deep} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${g}3`} cx="560" cy="980" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c.glow} stopOpacity=".9" /><stop offset="1" stopColor={c.glow} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1920" height="1080" fill={`url(#${g}0)`} />
      <rect width="1920" height="1080" fill={`url(#${g}3)`} />
      <circle cx="1420" cy="420" r="760" fill={`url(#${g}1)`} />
      <circle cx="1420" cy="420" r="790" fill="none" stroke={c.rim} strokeOpacity=".22" strokeWidth="3" />
      <circle cx="1420" cy="420" r="830" fill="none" stroke={c.rim} strokeOpacity=".1" strokeWidth="40" />
      <circle cx="380" cy="1320" r="900" fill="none" stroke={c.line} strokeOpacity=".05" strokeWidth="2" />
      <circle cx="380" cy="1320" r="760" fill="none" stroke={c.line} strokeOpacity=".04" strokeWidth="2" />
    </svg>
  );
}
