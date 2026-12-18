import type { BrowserViewport } from "./types";

// Draws the remote page's pictures onto the window's canvas, outside React:
// pictures arrive many times a second, and a render per picture would make
// the whole window work for each one. The canvas's backing store follows its
// size on screen in device pixels, so the picture stays sharp on a
// high-density screen; the picture keeps its aspect ratio (letterboxed) and
// the same rectangle maps a pointer back to the remote page's pixels.

export interface PageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class FrameDrawer {
  private canvas: HTMLCanvasElement | null = null;
  private observer: ResizeObserver | null = null;
  private bitmap: ImageBitmap | null = null;
  /** The newest frame drawn or being decoded; anything older is dropped. */
  private newest = 0;
  private cssWidth = 0;
  private cssHeight = 0;
  private onDrawn: (() => void) | null = null;

  /** The remote page's size; set from the session, pictures are scaled to it. */
  viewport: BrowserViewport = { width: 1280, height: 800 };

  attach(canvas: HTMLCanvasElement | null) {
    if (canvas === this.canvas) return;
    this.observer?.disconnect();
    this.observer = null;
    this.canvas = canvas;
    if (!canvas) return;
    this.observer = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      const box = entry.contentBoxSize?.[0];
      this.cssWidth = box ? box.inlineSize : canvas.clientWidth;
      this.cssHeight = box ? box.blockSize : canvas.clientHeight;
      // The exact device pixels when the browser reports them, so lines in
      // the picture do not blur across two pixels.
      const device = entry.devicePixelContentBoxSize?.[0];
      const dpr = window.devicePixelRatio || 1;
      const w = device ? device.inlineSize : Math.round(this.cssWidth * dpr);
      const h = device ? device.blockSize : Math.round(this.cssHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      this.paint();
    });
    try {
      this.observer.observe(canvas, { box: "device-pixel-content-box" });
    } catch {
      this.observer.observe(canvas);
    }
  }

  /** Called after each picture is on the canvas (for tests and a first-picture state). */
  set drawn(handler: (() => void) | null) {
    this.onDrawn = handler;
  }

  /** Whether any picture has been drawn since the last reset. */
  get hasPicture() {
    return this.bitmap !== null;
  }

  /** Forgets the frame numbering, for a new session, keeping the last picture on screen. */
  resetNumbering() {
    this.newest = 0;
  }

  /** Decodes and draws frame `n`, unless a newer one has come first. */
  frame(n: number, jpeg: ArrayBuffer) {
    if (n <= this.newest) return;
    this.newest = n;
    createImageBitmap(new Blob([jpeg], { type: "image/jpeg" })).then(
      (bitmap) => {
        // A newer frame started decoding meanwhile and will be drawn instead.
        if (n !== this.newest) {
          bitmap.close();
          return;
        }
        this.bitmap?.close();
        this.bitmap = bitmap;
        this.paint();
        this.onDrawn?.();
      },
      () => {
        // A picture that does not decode is skipped; the next one replaces it.
      },
    );
  }

  /** Where the picture sits in the canvas, in CSS pixels. */
  rect(): PageRect {
    const vw = this.bitmap?.width || this.viewport.width;
    const vh = this.bitmap?.height || this.viewport.height;
    const scale = Math.min(this.cssWidth / vw, this.cssHeight / vh) || 0;
    const width = vw * scale;
    const height = vh * scale;
    return { x: (this.cssWidth - width) / 2, y: (this.cssHeight - height) / 2, width, height };
  }

  /**
   * A point on the canvas (CSS pixels from its top left) in the remote
   * page's pixels, or null when it is outside the picture. `clamp` pins it
   * to the edge instead, so a button let go outside still reaches the page.
   */
  toViewport(cssX: number, cssY: number, clamp = false): { x: number; y: number } | null {
    const r = this.rect();
    if (r.width <= 0 || r.height <= 0) return null;
    let fx = (cssX - r.x) / r.width;
    let fy = (cssY - r.y) / r.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) {
      if (!clamp) return null;
      fx = Math.min(1, Math.max(0, fx));
      fy = Math.min(1, Math.max(0, fy));
    }
    const x = Math.min(this.viewport.width - 1, Math.round(fx * this.viewport.width));
    const y = Math.min(this.viewport.height - 1, Math.round(fy * this.viewport.height));
    return { x, y };
  }

  private paint() {
    const canvas = this.canvas;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!this.bitmap || !this.cssWidth) return;
    const r = this.rect();
    const k = canvas.width / this.cssWidth;
    // Whole device pixels, so a picture shown at its own size is copied
    // pixel for pixel rather than resampled half a pixel off.
    const x = Math.round(r.x * k);
    const y = Math.round(r.y * k);
    const w = Math.round(r.width * k);
    const h = Math.round(r.height * k);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.bitmap, x, y, w, h);
  }

  dispose() {
    this.attach(null);
    this.bitmap?.close();
    this.bitmap = null;
  }
}
