import type { ReactNode, SVGProps } from "react";

// Slack's icons, as drawn in apps/slack.html. Decorative: the button around
// each one carries its accessible name.

type IconProps = SVGProps<SVGSVGElement>;

function outline(d: ReactNode, strokeWidth = 1.6) {
  return function Icon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={strokeWidth} {...props}>
        {d}
      </svg>
    );
  };
}
function rounded(d: ReactNode) {
  return function Icon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" {...props}>
        {d}
      </svg>
    );
  };
}
function solid(d: ReactNode) {
  return function Icon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" {...props}>
        {d}
      </svg>
    );
  };
}

export const Menu = solid(<path d="M3 5h14v1.5H3zm0 4.25h14v1.5H3zM3 13.5h14V15H3z" />);
export const Back = outline(<path d="M12 4l-6 6 6 6" />);
export const Forward = outline(<path d="M8 4l6 6-6 6" />);
export const History = outline(<><circle cx="10" cy="10" r="7" /><path d="M10 6v4l3 2" /></>);
export const Search = outline(<><circle cx="9" cy="9" r="5.5" /><path d="M13 13l4 4" /></>, 1.8);
export const Moon = outline(<path d="M16 12.5A6.5 6.5 0 017.5 4a6.5 6.5 0 108.5 8.5z" />);
export const Help = outline(<><circle cx="10" cy="10" r="7.5" /><path d="M7.8 8a2.3 2.3 0 014.4.8c0 1.5-2.2 1.9-2.2 3.2M10 14.5v.1" /></>);
export const Home = solid(<path d="M10 2.5l7 5.5v9h-5v-5H8v5H3V8z" />);
export const Bubble = outline(<path d="M4 4h12v9H8l-4 3z" />);
export const Bell = outline(<path d="M10 3a5 5 0 015 5v3l1.5 3h-13L5 11V8a5 5 0 015-5zM8 16.5a2 2 0 004 0" />);
export const Dots = outline(<><circle cx="5" cy="10" r="1.3" /><circle cx="10" cy="10" r="1.3" /><circle cx="15" cy="10" r="1.3" /></>);
export const Pencil = outline(<path d="M13.5 3.5l3 3L8 15H5v-3z" />, 1.7);
export const At = outline(<><circle cx="10" cy="10" r="3" /><path d="M13 10v1.5a2 2 0 004 0V10a7 7 0 10-3 5.7" /></>);
export const Bookmark = outline(<path d="M6 3h8v14l-4-3-4 3z" />);
export const Caret = solid(<path d="M5 7l5 6 5-6z" />);
export const MoreV = solid(<><circle cx="10" cy="4.5" r="1.4" /><circle cx="10" cy="10" r="1.4" /><circle cx="10" cy="15.5" r="1.4" /></>);
export const MoreH = solid(<><circle cx="4.5" cy="10" r="1.4" /><circle cx="10" cy="10" r="1.4" /><circle cx="15.5" cy="10" r="1.4" /></>);
export const CanvasDoc = outline(<><rect x="4" y="3" width="12" height="14" rx="2" /><path d="M7 7h6M7 10h6M7 13h4" /></>);
export const Files = outline(<path d="M4 6h12M4 10h12M4 14h8" />);
export const Plus = outline(<path d="M10 4v12M4 10h12" />);
export const PlusBold = outline(<path d="M10 5v10M5 10h10" />, 1.8);
export const Link = outline(<path d="M8.5 11.5a3 3 0 004.2 0l2.5-2.5a3 3 0 00-4.2-4.2L10 5.8M11.5 8.5a3 3 0 00-4.2 0L4.8 11a3 3 0 004.2 4.2l1-1" />);
export const List = outline(<><path d="M8 6h9M8 10h9M8 14h9" /><circle cx="4" cy="6" r=".8" fill="currentColor" /><circle cx="4" cy="10" r=".8" fill="currentColor" /><circle cx="4" cy="14" r=".8" fill="currentColor" /></>);
export const Code = outline(<path d="M7 6l-4 4 4 4M13 6l4 4-4 4" />);
export const CodeBlock = outline(<><rect x="3" y="4" width="14" height="12" rx="2" /><path d="M7 8l-2 2 2 2M13 8l2 2-2 2" /></>);
export const Emoji = outline(<><circle cx="10" cy="10" r="7" /><path d="M7 12a3.5 3.5 0 006 0" /><circle cx="7.5" cy="8" r=".6" fill="currentColor" /><circle cx="12.5" cy="8" r=".6" fill="currentColor" /></>);
export const Video = outline(<><rect x="3" y="6" width="10" height="8" rx="2" /><path d="M13 9l4-2v6l-4-2" /></>);
export const Audio = outline(<><rect x="7.5" y="3" width="5" height="9" rx="2.5" /><path d="M5 10a5 5 0 0010 0M10 15v2" /></>);
export const Send = solid(<path d="M3 3l15 7-15 7 2-7zm2 7h6" />);
export const Close = outline(<path d="M5 5l10 10M15 5L5 15" />, 1.8);

// The frame's newer icons (Slack, 2026): drawn on the 20px grid at 1.5 stroke.
export const Star = rounded(<path d="M10 2.8l2.2 4.5 4.9.7-3.6 3.5.9 4.9L10 14.1l-4.4 2.3.9-4.9L2.9 8l4.9-.7z" />);
export const Person = rounded(<><circle cx="10" cy="6.5" r="3.5" /><path d="M3.5 17c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5" /></>);
export const Hash = rounded(<path d="M8 3l-2 14M14 3l-2 14M3.5 7.5h14M2.5 12.5h14" />);
export const ChevronDown = rounded(<path d="M5.5 8l4.5 4.5L14.5 8" />);
export const Filter = rounded(<path d="M3 5h14M5.5 10h9M8 15h4" />);
export const Compose = rounded(<><path d="M9 3.5H5A1.5 1.5 0 003.5 5v10A1.5 1.5 0 005 16.5h10a1.5 1.5 0 001.5-1.5v-4" /><path d="M14.5 2.8l2.7 2.7L10 12.7H7.3V10z" /></>);
export const Threads = rounded(<><path d="M3 4.5A1.5 1.5 0 014.5 3h11A1.5 1.5 0 0117 4.5v7a1.5 1.5 0 01-1.5 1.5H9l-4 3.5V13h-.5A1.5 1.5 0 013 11.5z" /><path d="M7 7h6M7 9.8h4" /></>);
export const Drafts = rounded(<path d="M3 3.5l14 6.5-14 6.5 2.5-6.5zM5.5 10H11" />);
export const Directory = rounded(<><rect x="3.5" y="3" width="13" height="14" rx="2" /><circle cx="10" cy="8.5" r="2" /><path d="M6.5 14c.6-1.8 2-2.7 3.5-2.7s2.9.9 3.5 2.7" /></>);
export const Lock = rounded(<><rect x="4.5" y="9" width="11" height="8" rx="1.5" /><path d="M7 9V6.5a3 3 0 016 0V9" /></>);
export const FilesRail = rounded(<><path d="M4 5.5A1.5 1.5 0 015.5 4h4l2 2h3A1.5 1.5 0 0116 7.5v7a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 014 14.5z" /></>);
export const HomeRail = solid(<path d="M9.2 2.6a1.3 1.3 0 011.6 0l6 4.8c.3.3.5.6.5 1V16a1.5 1.5 0 01-1.5 1.5h-3.3v-4.7a2.5 2.5 0 00-5 0v4.7H4.2A1.5 1.5 0 012.7 16V8.4c0-.4.2-.7.5-1z" />);
export const DmsRail = rounded(<><path d="M12.5 7.5a4.5 4.5 0 10-8.3 2.4L3.5 13l3.1-.7a4.5 4.5 0 001.3.5" /><path d="M8 12a4.5 4.5 0 108.3 2.4l.7 3.1-3.1-.7A4.5 4.5 0 018 12z" /></>);
export const BellRail = rounded(<path d="M10 2.8a5 5 0 015 5v3.3l1.5 2.9h-13L5 11.1V7.8a5 5 0 015-5zM8 16.8a2 2 0 004 0" />);
export const MoreRail = solid(<><circle cx="4.5" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="15.5" cy="10" r="1.6" /></>);
export const PlusRail = rounded(<path d="M10 4.5v11M4.5 10h11" />);
export const SlackbotRail = rounded(<><rect x="3" y="5" width="14" height="11" rx="4" /><path d="M10 5V2.8" /><circle cx="10" cy="2.5" r=".6" fill="currentColor" /><circle cx="7.3" cy="10.3" r="1" fill="currentColor" stroke="none" /><circle cx="12.7" cy="10.3" r="1" fill="currentColor" stroke="none" /></>);
export const AgentsRail = rounded(<><rect x="3" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="3" y="11" width="6" height="6" rx="1.5" /><path d="M14 11.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" /></>);
export const TodosRail = rounded(<><rect x="3.5" y="3.5" width="13" height="13" rx="3" /><path d="M7 10.2l2.1 2.1L13.3 8" /></>);
export const ChannelsSection = rounded(<><path d="M3 4.5A1.5 1.5 0 014.5 3h11A1.5 1.5 0 0117 4.5v8a1.5 1.5 0 01-1.5 1.5H9l-4 3v-3h-.5A1.5 1.5 0 013 12.5z" /><path d="M8.6 6l-.8 5M11.8 6l-.8 5M6.8 7.6h6.2M6.4 9.4h6.2" /></>);
export const AppsSection = rounded(<><rect x="3" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="3" y="11" width="6" height="6" rx="1.5" /><rect x="11" y="11" width="6" height="6" rx="1.5" /></>);
export const Kebab = solid(<><circle cx="10" cy="4.5" r="1.5" /><circle cx="10" cy="10" r="1.5" /><circle cx="10" cy="15.5" r="1.5" /></>);
export const MessagesTab = solid(<path d="M10 2.5c-4.4 0-7.5 2.9-7.5 6.7 0 1.9.8 3.6 2.2 4.8l-.6 3c-.1.4.3.7.7.5l3.3-1.6c.6.1 1.2.2 1.9.2 4.4 0 7.5-2.9 7.5-6.9S14.4 2.5 10 2.5zM6.5 8.3h7v1.4h-7zm0 2.6h4.5v1.4H6.5z" />);
export const FolderTab = rounded(<path d="M3 5.5A1.5 1.5 0 014.5 4h3.7l1.8 2h5.5A1.5 1.5 0 0117 7.5v7a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 14.5z" />);
export const CanvasTab = rounded(<><path d="M5 3h7l3.5 3.5V16a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" /><path d="M12 3v3.5h3.5M7 10h6M7 13h4" /></>);
export const SearchSmall = rounded(<><circle cx="8.8" cy="8.8" r="5.3" /><path d="M12.8 12.8l4.2 4.2" /></>);
export const Back2 = rounded(<path d="M16 10H4.5M9 5l-5 5 5 5" />);
export const Forward2 = rounded(<path d="M4 10h11.5M11 5l5 5-5 5" />);
export const Clock = rounded(<><circle cx="10" cy="10" r="7" /><path d="M10 6v4.2l2.8 1.8" /></>);
export const HelpCircle = rounded(<><circle cx="10" cy="10" r="7.5" /><path d="M7.9 7.9a2.2 2.2 0 014.2.9c0 1.5-2.1 1.8-2.1 3.2" /><circle cx="10" cy="14.4" r=".4" fill="currentColor" /></>);

/** The top bar's AI assistant button: Slack's four-colour mark as a sparkle. */
export function Assistant(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" {...props}>
      <defs>
        <linearGradient id="slack-assist" x1="3" y1="3" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#36c5f0" /><stop offset=".35" stopColor="#2eb67d" /><stop offset=".65" stopColor="#ecb22e" /><stop offset="1" stopColor="#e01e5a" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="16" height="16" rx="5" fill="url(#slack-assist)" />
      <path d="M10 5.2c.4 2.6 2.2 4.4 4.8 4.8-2.6.4-4.4 2.2-4.8 4.8-.4-2.6-2.2-4.4-4.8-4.8 2.6-.4 4.4-2.2 4.8-4.8z" fill="#fff" />
    </svg>
  );
}

const SLASH = <path d="M3.5 3.5l13 13" />;
export const Headphones = rounded(<><path d="M3.5 12.5V10a6.5 6.5 0 0113 0v2.5" /><rect x="2.5" y="11.5" width="4" height="5.5" rx="1.5" /><rect x="13.5" y="11.5" width="4" height="5.5" rx="1.5" /></>);
export const Mic = rounded(<><rect x="7.5" y="2.5" width="5" height="9.5" rx="2.5" /><path d="M4.5 9.5a5.5 5.5 0 0011 0M10 15v2.5" /></>);
export const MicOff = rounded(<><rect x="7.5" y="2.5" width="5" height="9.5" rx="2.5" /><path d="M4.5 9.5a5.5 5.5 0 0011 0M10 15v2.5" />{SLASH}</>);
export const Cam = rounded(<><rect x="2.5" y="5.5" width="10.5" height="9" rx="2" /><path d="M13 9l4.5-2.5v7L13 11" /></>);
export const CamOff = rounded(<><rect x="2.5" y="5.5" width="10.5" height="9" rx="2" /><path d="M13 9l4.5-2.5v7L13 11" />{SLASH}</>);
export const Screen = rounded(<><rect x="2.5" y="3.5" width="15" height="10.5" rx="1.5" /><path d="M7 17.5h6M10 14v3.5" /></>);
export const Smile = rounded(<><circle cx="10" cy="10" r="7" /><path d="M7 12a3.5 3.5 0 006 0" /><circle cx="7.5" cy="8" r=".5" fill="currentColor" /><circle cx="12.5" cy="8" r=".5" fill="currentColor" /></>);
export const Expand = rounded(<path d="M12 3.5h4.5V8M8 16.5H3.5V12M16.5 3.5l-5.5 5.5M3.5 16.5L9 11" />);
export const Minimize = rounded(<path d="M4.5 10h11" />);
export const LinkRounded = rounded(<path d="M8.5 11.5a3 3 0 004.2 0l2.5-2.5a3 3 0 00-4.2-4.2L10 5.8M11.5 8.5a3 3 0 00-4.2 0L4.8 11a3 3 0 004.2 4.2l1-1" />);

export function SlackLogo(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 2447.6 2452.5" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g clipRule="evenodd" fillRule="evenodd">
        <path d="m897.4 0c-135.3.1-244.8 109.9-244.7 245.2-.1 135.3 109.5 245.1 244.8 245.2h244.8v-245.1c.1-135.3-109.5-245.1-244.9-245.3.1 0 .1 0 0 0m0 654h-652.6c-135.3.1-244.9 109.9-244.8 245.2-.2 135.3 109.4 245.1 244.7 245.3h652.7c135.3-.1 244.9-109.9 244.8-245.2.1-135.4-109.5-245.2-244.8-245.3z" fill="#36c5f0" />
        <path d="m2447.6 899.2c.1-135.3-109.5-245.1-244.8-245.2-135.3.1-244.9 109.9-244.8 245.2v245.3h244.8c135.3-.1 244.9-109.9 244.8-245.3zm-652.7 0v-654c.1-135.2-109.4-245-244.7-245.2-135.3.1-244.9 109.9-244.8 245.2v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.3z" fill="#2eb67d" />
        <path d="m1550.1 2452.5c135.3-.1 244.9-109.9 244.8-245.2.1-135.3-109.5-245.1-244.8-245.2h-244.8v245.2c-.1 135.2 109.5 245 244.8 245.2zm0-654.1h652.7c135.3-.1 244.9-109.9 244.8-245.2.2-135.3-109.4-245.1-244.7-245.3h-652.7c-135.3.1-244.9 109.9-244.8 245.2-.1 135.4 109.4 245.2 244.7 245.3z" fill="#ecb22e" />
        <path d="m0 1553.2c-.1 135.3 109.5 245.1 244.8 245.2 135.3-.1 244.9-109.9 244.8-245.2v-245.2h-244.8c-135.3.1-244.9 109.9-244.8 245.2zm652.7 0v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.2v-653.9c.2-135.3-109.4-245.1-244.7-245.3-135.4 0-244.9 109.8-244.8 245.1 0 0 0 .1 0 0" fill="#e01e5a" />
      </g>
    </svg>
  );
}

// ---------- For a launcher (a desktop's Dock, say) ----------

/** Slack's logo in a square box, for the white tile. No fixed size: it fills the box it is put in. */
export function AppLogo(props: IconProps) {
  return <SlackLogo viewBox="-2.45 0 2452.5 2452.5" {...props} />;
}

/** The Dock tile behind AppLogo: undefined is the plain white tile, a CSS color or gradient is a tile in that color, "full" means AppLogo is itself the whole icon. */
export const appTile: string | undefined = undefined;
