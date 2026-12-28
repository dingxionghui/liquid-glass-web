import { Backdrop } from "../backdrop/backdrop";
import { groundOf, isLeftOut } from "../backdrop/utils/dom-backdrop.util";
import { BACKDROP_IGNORE_SELECTOR } from "../constants/backdrop.const";
import { ENGINE_MAX_DPR } from "../constants/engine.const";
import type { IRect } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import { isElement } from "../utils/dom.util";
import type {
  IStripLayer,
  IStripPage,
  IStripSpan,
  TStripEdge,
} from "./interface";

class StripBackdrop extends Backdrop {
  private readonly canvas = document.createElement("canvas");
  private readonly ctx = this.canvas.getContext("2d");
  private readonly pages: Map<HTMLElement, IStripPage> = new Map();
  private layers: Array<IStripLayer> = [];
  private rect: DOMRect | null = null;
  private whole = false;
  private key = "";

  constructor(
    root: HTMLElement,
    wake: () => void,
    private readonly strip: number,
    private readonly edge: TStripEdge,
  ) {
    super(root, wake);
    const { signal } = this.stop;
    const all = () => this.staleAll();
    const resize = new ResizeObserver(all);
    resize.observe(root);
    const theme = new MutationObserver(all);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    signal.addEventListener("abort", () => {
      resize.disconnect();
      theme.disconnect();
    });
    document.fonts?.addEventListener("loadingdone", all, { signal });
    void document.fonts?.ready.then(all);
    for (const type of ["scroll", "load", "transitionend", "animationend"]) {
      root.addEventListener(type, (e) => this.touched(e.target), {
        capture: true,
        passive: true,
        signal,
      });
    }
  }

  get live() {
    return false;
  }

  watch(element: HTMLElement): () => void {
    const observer = new MutationObserver((records) => {
      const seen = records.some(
        ({ target, type }) =>
          !(target === element && type === "attributes") &&
          !isLeftOut(
            isElement(target) ? target : (target.parentElement ?? element),
            element,
          ),
      );
      if (seen) {
        this.stale(element);
      }
    });
    observer.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
    const stop = () => {
      observer.disconnect();
      this.pages.delete(element);
    };
    this.pages.set(element, {
      canvas: document.createElement("canvas"),
      stale: true,
      stop,
    });
    return stop;
  }

  forget(element: HTMLElement) {
    this.pages.get(element)?.stop();
  }

  expand(whole: boolean) {
    if (whole !== this.whole) {
      this.whole = whole;
      this.staleAll();
      this.wake();
    }
  }

  private spanOf(rect: DOMRect) {
    const height = this.whole ? rect.height : Math.min(this.strip, rect.height);
    return { top: this.edge === "top" ? 0 : rect.height - height, height };
  }

  place(layers: Array<IStripLayer>) {
    this.layers = layers;
  }

  poll() {
    const rect = this.root.getBoundingClientRect();
    this.rect = rect;
    if (
      !this.ctx ||
      rect.width < 1 ||
      rect.bottom < 0 ||
      rect.top > window.innerHeight
    ) {
      return;
    }
    const scale = Math.min(window.devicePixelRatio || 1, ENGINE_MAX_DPR);
    const width = Math.ceil(rect.width * scale);
    const span = this.spanOf(rect);
    const height = Math.ceil(span.height * scale);
    let key = `${width},${height}`;
    let painted = false;
    for (const { element, x, dim } of this.layers) {
      const page = this.pages.get(element);
      if (page?.stale) {
        this.paint(element, page, span, width, height, scale);
        painted = true;
      }
      key += `|${x.toFixed(2)},${dim.toFixed(4)}`;
    }
    if (!painted && key === this.key) {
      return;
    }
    this.key = key;
    this.compose(this.ctx, width, height, scale);
    this.version++;
  }

  private compose(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    scale: number,
  ) {
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    ctx.fillStyle = groundOf(this.root);
    ctx.fillRect(0, 0, width, height);
    for (const { element, x, dim } of this.layers) {
      const page = this.pages.get(element);
      if (!page || page.canvas.width === 0) {
        continue;
      }
      ctx.drawImage(page.canvas, x * scale, 0);
      if (dim > 0) {
        ctx.fillStyle = `rgb(0 0 0 / ${dim})`;
        ctx.fillRect(x * scale, 0, width, height);
      }
    }
  }

  private paint(
    element: HTMLElement,
    page: IStripPage,
    span: IStripSpan,
    width: number,
    height: number,
    scale: number,
  ) {
    const ctx = page.canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    if (page.canvas.width !== width || page.canvas.height !== height) {
      page.canvas.width = width;
      page.canvas.height = height;
    }
    const { left, top: start, right } = element.getBoundingClientRect();
    const top = start + span.top;
    page.stale = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = groundOf(element);
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    DomPainter.paint(ctx, element, {
      origin: { left, top },
      region: { left, top, right, bottom: top + span.height },
      skip: (el) => el.matches(BACKDROP_IGNORE_SELECTOR),
      onStale: () => this.stale(element),
    });
  }

  private stale(element: HTMLElement) {
    const page = this.pages.get(element);
    if (page && !page.stale) {
      page.stale = true;
      this.wake();
    }
  }

  private staleAll() {
    for (const element of this.pages.keys()) {
      this.stale(element);
    }
  }

  private touched(target: EventTarget | null) {
    if (!isElement(target)) {
      return;
    }
    for (const element of this.pages.keys()) {
      if (element.contains(target) && !isLeftOut(target, element)) {
        this.stale(element);
      }
    }
  }

  image() {
    return this.version === 0
      ? null
      : {
          source: this.canvas,
          width: this.canvas.width,
          height: this.canvas.height,
        };
  }

  box(): IRect | null {
    if (!this.rect) {
      return null;
    }
    const { left, top, width } = this.rect;
    const span = this.spanOf(this.rect);
    return { x: left, y: top + span.top, w: width, h: span.height };
  }

  override destroy() {
    super.destroy();
    for (const page of this.pages.values()) {
      page.stop();
    }
  }
}

export { StripBackdrop };
