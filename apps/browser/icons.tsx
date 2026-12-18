import type { SVGProps } from "react";

// Chrome's logo for a launcher, and the toolbar's glyphs. The glyphs are
// Material Icons paths, as Chrome draws its own toolbar. Decorative: the
// control around each one carries its accessible name.

type IconProps = SVGProps<SVGSVGElement>;

const GLYPHS = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  forward: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
  reload: "M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
  more: "M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z",
  chevron: "M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z",
  close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  globe: "M12 2a10 10 0 100 20 10 10 0 000-20zm6.93 6h-2.95a15.65 15.65 0 00-1.38-3.56A8.03 8.03 0 0118.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 010-4h3.38a16.5 16.5 0 000 4H4.26zm.81 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 015.07 16zm2.95-8H5.07a7.99 7.99 0 014.33-3.56A15.65 15.65 0 008.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.7 14.7 0 010-4h4.68a14.7 14.7 0 010 4zm.26 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14a16.5 16.5 0 000-4h3.38a8.2 8.2 0 010 4h-3.38z",
};

export type GlyphName = keyof typeof GLYPHS;

/** One toolbar glyph, filled with the current text colour. */
export function Glyph({ name, size = 18, ...props }: IconProps & { name: GlyphName; size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor" {...props}>
      <path d={GLYPHS[name]} />
    </svg>
  );
}

/** The site controls at the start of the address field: two sliders. */
export function SiteControls(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...props}>
      <circle cx="7.5" cy="8" r="2.5" />
      <path d="M13 8h7" />
      <circle cx="16.5" cy="16" r="2.5" />
      <path d="M4 16h7" />
    </svg>
  );
}

/**
 * Chrome's logo: red, yellow and green around a white ring and a blue centre,
 * with no fixed size, filling the box it is put in. Each colour's edge toward
 * the centre is the tangent of the ring, turned a third of the way round for
 * the next. A red disc under the three keeps their shared edges from showing
 * the tile through at small sizes.
 */
export function AppLogo(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" {...props}>
      <circle cx="24" cy="24" r="23.25" fill="#ea4335" />
      <path fill="#ea4335" d="M24 24V13h21.331A24 24 0 0 0 3.808 11.027L14.474 29.5z" />
      <path fill="#fbbc04" d="M24 24l9.526 5.5-10.665 18.473A24 24 0 0 0 45.331 13H24z" />
      <path fill="#34a853" d="M24 24l-9.526 5.5-10.666-18.473A24 24 0 0 0 22.861 47.973L33.526 29.5z" />
      <circle cx="24" cy="24" r="11" fill="#fff" />
      <circle cx="24" cy="24" r="8.75" fill="#1a73e8" />
    </svg>
  );
}

/** The Dock tile under AppLogo: the plain white tile, as Chrome's icon on macOS 26 and later. */
export const appTile: string | undefined = undefined;
