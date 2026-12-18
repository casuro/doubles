import type { ReactNode, SVGProps } from "react";

// The toolbar's icons, drawn in the shape of Chrome's current outlined set.
// Decorative: the button around each one carries its accessible name.

type IconProps = SVGProps<SVGSVGElement>;

function S(d: ReactNode, strokeWidth = 1.8) {
  return function Icon(props: IconProps) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
        {d}
      </svg>
    );
  };
}

export const Back = S(<path d="M19 12H5m6-6-6 6 6 6" />);
export const Forward = S(<path d="M5 12h14m-6-6 6 6-6 6" />);
export const Reload = S(<><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></>);
export const Stop = S(<path d="M6.5 6.5l11 11m0-11-11 11" />);
export const Plus = S(<path d="M12 5.5v13M5.5 12h13" />);
export const Close = S(<path d="M7 7l10 10M17 7 7 17" />, 2);
export const Lock = S(<><rect x="5.5" y="10.5" width="13" height="9" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>);
export const Globe = S(<><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.2 2.2 3.2 5 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-5-3.2-8s1-5.8 3.2-8Z" /></>, 1.6);
export const Blocked = S(<><circle cx="12" cy="12" r="8" /><path d="M6.4 6.4l11.2 11.2" /></>);
export const Offline = S(<><path d="M3 9.5a13 13 0 0 1 18 0M6.5 13a8 8 0 0 1 11 0M10 16.5a3 3 0 0 1 4 0" /><path d="M4 4l16 16" /></>);

/** The launcher logo: a globe on a blue tile, filling the box it is put in. */
export function AppLogo(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <circle cx="32" cy="32" r="20" fill="none" stroke="#fff" strokeWidth="3.5" />
      <path d="M12 32h40M32 12c5.5 5.5 8 12.5 8 20s-2.5 14.5-8 20c-5.5-5.5-8-12.5-8-20s2.5-14.5 8-20Z" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

/** The Dock tile under AppLogo. */
export const appTile = "linear-gradient(180deg, #4b8df8 0%, #1a66e8 100%)";
