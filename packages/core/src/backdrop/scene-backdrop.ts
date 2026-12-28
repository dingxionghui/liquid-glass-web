import {
  BACKDROP_SCENE_INTERVAL,
  BACKDROP_SCENE_MARGIN,
} from "../constants/backdrop.const";
import type { IRect } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import { Backdrop } from "./backdrop";
import type { IBackdropImage } from "./interface";
import { groundOf } from "./utils/dom-backdrop.util";

class SceneBackdrop extends Backdrop {
  private readonly canvas = document.createElement("canvas");
  private readonly ctx = this.canvas.getContext("2d");
  private readonly mutations: MutationObserver;
  private region: IRect | null = null;
  private stale = true;
  private paintedAt = 0;
  private timer = 0;

  constructor(
    private readonly host: HTMLElement,
    private readonly cover: () => IRect | null,
    wake: () => void,
  ) {
    super(document.body, wake);
    const mark = () => this.markStale();
    this.mutations = new MutationObserver((records) => {
      if (records.some(({ target }) => !host.contains(target))) {
        mark();
      }
    });
    this.mutations.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
    const options = { capture: true, passive: true, signal: this.stop.signal };
    for (const type of ["scroll", "resize", "load", "transitionend"]) {
      window.addEventListener(type, mark, options);
    }
  }

  get live() {
    return false;
  }

  override invalidate() {
    this.markStale();
  }

  private markStale() {
    this.stale = true;
    this.wake();
  }

  poll() {
    const cover = this.cover();
    if (!cover || !this.stale) {
      return;
    }
    const wait = this.paintedAt + BACKDROP_SCENE_INTERVAL - performance.now();
    if (this.version > 0 && wait > 0) {
      this.timer ||= window.setTimeout(() => {
        this.timer = 0;
        this.wake();
      }, wait);
      return;
    }
    this.region = {
      x: cover.x - BACKDROP_SCENE_MARGIN,
      y: cover.y - BACKDROP_SCENE_MARGIN,
      w: cover.w + BACKDROP_SCENE_MARGIN * 2,
      h: cover.h + BACKDROP_SCENE_MARGIN * 2,
    };
    this.paint(this.region);
  }

  private paint(region: IRect) {
    const { ctx, canvas, host } = this;
    if (!ctx) {
      return;
    }
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.ceil(region.w * scale));
    const height = Math.max(1, Math.ceil(region.h * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = groundOf(document.body);
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const left = region.x - window.scrollX;
    const top = region.y - window.scrollY;
    this.stale = false;
    try {
      DomPainter.paint(ctx, document.body, {
        origin: { left, top },
        region: { left, top, right: left + region.w, bottom: top + region.h },
        skip: (element) => element === host,
        onStale: () => this.markStale(),
      });
    } finally {
      this.paintedAt = performance.now();
      this.version++;
    }
  }

  image(): IBackdropImage | null {
    const { canvas } = this;
    return this.version === 0
      ? null
      : { source: canvas, width: canvas.width, height: canvas.height };
  }

  box(): IRect | null {
    const { region } = this;
    return (
      region && {
        ...region,
        x: region.x - window.scrollX,
        y: region.y - window.scrollY,
      }
    );
  }

  override destroy() {
    super.destroy();
    this.mutations.disconnect();
    window.clearTimeout(this.timer);
  }
}

export { SceneBackdrop };
