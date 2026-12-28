import {
  TOOLBAR_BAR_HEIGHT,
  TOOLBAR_DIM,
  TOOLBAR_MAX_FRAME,
  TOOLBAR_METRICS,
  TOOLBAR_PAGE,
  TOOLBAR_PAGE_RELEASE,
  TOOLBAR_PAGE_TRACKING,
  TOOLBAR_PARALLAX,
  TOOLBAR_STRIP_REACH,
} from "../constants/toolbar.const";
import { GlassEngine } from "../engine/engine";
import { clamp01 } from "../utils/math.util";
import { reducedMotionQuery } from "../utils/media-query.util";
import type {
  IToolbarEntry,
  IToolbarDock,
  IToolbarEvents,
  IToolbarHandlers,
  IToolbarMenu,
  IToolbarMount,
  IToolbarPage,
  IToolbarShell,
  IStripLayer,
  TToolbarBars,
  TToolbarEdge,
  TToolbarSide,
} from "./interface";
import { StripBackdrop } from "./strip-backdrop";
import { SwipeBack } from "./swipe-back";
import { ToolbarMotion } from "./toolbar-motion";
import { ToolbarPress } from "./toolbar-press";
import { Track } from "./track";
import {
  anchorOf,
  edgeOf,
  glyphKey,
  outward,
  shellKey,
} from "./utils/toolbar.util";

const SIDES: Array<TToolbarSide> = [
  "leading",
  "trailing",
  "start",
  "center",
  "end",
];

class ToolbarController {
  readonly bars: Record<TToolbarSide, ToolbarMotion> = {
    leading: new ToolbarMotion("leading"),
    trailing: new ToolbarMotion("trailing"),
    start: new ToolbarMotion("start"),
    center: new ToolbarMotion("center"),
    end: new ToolbarMotion("end"),
  };
  private readonly pages: Map<string, IToolbarPage> = new Map();
  private readonly shells: Map<string, IToolbarShell> = new Map();
  private readonly glyphs: Map<string, HTMLElement> = new Map();
  private readonly menus: Map<HTMLElement, IToolbarMenu> = new Map();
  private readonly veiled: Set<HTMLElement> = new Set();
  private readonly docks: Map<TToolbarEdge, IToolbarDock> = new Map();
  private readonly cover = new Track(1, 0.0004, 0.004);
  private readonly engine = GlassEngine.get();
  private handlers: IToolbarHandlers | null = null;
  private readonly known: Map<string, TToolbarBars> = new Map();
  private entries: Array<IToolbarEntry> = [];
  private over: string | null = null;
  private under: string | null = null;
  private tracking = false;
  private width = 0;

  constructor(private readonly events: IToolbarEvents) {}

  listen(handlers: IToolbarHandlers) {
    this.handlers = handlers;
  }

  mount(viewport: HTMLElement) {
    const measure = () => {
      this.width = viewport.clientWidth;
      this.apply();
    };
    const resize = new ResizeObserver(measure);
    const swipe = new SwipeBack(viewport, {
      enabled: () => this.entries.length > 1 && !this.tracking && !this.over,
      begin: () => this.beginSwipe(),
      move: (progress) => this.moveSwipe(progress),
      end: (commit) => this.endSwipe(commit),
    });
    resize.observe(viewport);
    measure();
    return () => {
      resize.disconnect();
      swipe.destroy();
    };
  }

  mountBar(
    edge: TToolbarEdge,
    viewport: HTMLElement,
    { bar, canvas, layer }: IToolbarMount,
  ) {
    const { engine } = this;
    const backdrop = engine
      ? new StripBackdrop(
          viewport,
          () => engine.wake(),
          TOOLBAR_BAR_HEIGHT + TOOLBAR_STRIP_REACH,
          edge,
        )
      : null;
    for (const { element } of this.pages.values()) {
      backdrop?.watch(element);
    }
    const unmount = layer.mount(bar, canvas, () => backdrop);
    this.docks.set(edge, { layer, backdrop });
    this.apply();
    return () => {
      unmount();
      if (backdrop) {
        engine?.releaseBackdrop(backdrop);
      }
      this.docks.delete(edge);
    };
  }

  backdropOf(side: TToolbarSide) {
    return this.docks.get(edgeOf(side))?.backdrop ?? null;
  }

  setMenu(item: HTMLElement, menu: IToolbarMenu) {
    this.menus.set(item, menu);
    return () => {
      this.menus.delete(item);
    };
  }

  openMenu(item: HTMLElement, pointer?: number) {
    const menu = this.menus.get(item);
    menu?.open(pointer);
    return menu !== undefined;
  }

  veil(side: TToolbarSide, element: HTMLElement, hidden: boolean) {
    if (hidden) {
      this.veiled.add(element);
    } else {
      this.veiled.delete(element);
      this.backdropOf(side)?.expand(false);
    }
    this.applyBar(side);
  }

  setPage(key: string, page: IToolbarPage) {
    this.pages.set(key, page);
    for (const { backdrop } of this.docks.values()) {
      backdrop?.watch(page.element);
    }
    return () => {
      for (const { backdrop } of this.docks.values()) {
        backdrop?.forget(page.element);
      }
      this.pages.delete(key);
    };
  }

  setShell(side: TToolbarSide, index: number, shell: IToolbarShell) {
    const key = shellKey(side, index);
    this.shells.set(key, shell);
    this.applyBar(side);
    const press = new ToolbarPress(shell.element, {
      hold: (item, pointer) => this.openMenu(item, pointer),
      near: (item) => {
        if (this.menus.has(item)) {
          this.backdropOf(side)?.expand(true);
        }
      },
      leave: () => {
        if (!this.veiled.has(shell.element)) {
          this.backdropOf(side)?.expand(false);
        }
      },
    });
    return () => {
      press.destroy();
      this.shells.delete(key);
    };
  }

  setGlyph(
    side: TToolbarSide,
    index: number,
    id: string,
    element: HTMLElement,
  ) {
    const key = glyphKey(side, index, id);
    this.glyphs.set(key, element);
    this.applyBar(side);
    return () => {
      this.glyphs.delete(key);
    };
  }

  barsOf(key: string) {
    return this.known.get(key);
  }

  pop() {
    this.handlers?.pop();
  }

  sync(entries: Array<IToolbarEntry>) {
    const before = this.entries;
    const last = before.at(-1);
    const top = entries.at(-1);
    this.entries = entries;
    for (const { key, bars } of entries) {
      this.known.set(key, bars);
    }
    if (!top) {
      return;
    }
    const jump = !last || (reducedMotionQuery?.matches ?? false);
    if (last && last.key !== top.key) {
      const popping = before.some(({ key }) => key === top.key);
      if (popping) {
        this.travel(last.key, top.key, 1);
      } else {
        this.travel(top.key, last.key, 0);
      }
      if (jump) {
        this.cover.reset(popping ? 0 : 1);
      } else if (this.cover.goal !== (popping ? 0 : 1)) {
        this.cover.to(popping ? 0 : 1, TOOLBAR_PAGE);
      }
    }
    if (!this.tracking) {
      this.setBars(top, jump ? "jump" : "animate");
    }
    this.apply();
    this.events.wake();
  }

  tick(delta: number) {
    const seconds = Math.min(delta, TOOLBAR_MAX_FRAME);
    this.cover.advance(seconds);
    for (const bar of this.sides) {
      bar.advance(seconds);
    }
    this.apply();
    if (this.over && !this.tracking && this.cover.settled) {
      this.arrive();
    }
    const moving = !this.sides.every((bar) => bar.settled);
    if (!moving && !this.tracking) {
      const pruned = this.sides.map((bar) => bar.prune());
      if (pruned.includes(true)) {
        this.events.layout();
      }
      if (!this.over) {
        this.handlers?.rest();
      }
    }
    return moving || this.over !== null;
  }

  private get sides() {
    return SIDES.map((side) => this.bars[side]);
  }

  private travel(over: string, under: string, cover: number) {
    if (this.over === over && this.under === under) {
      return;
    }
    this.over = over;
    this.under = under;
    this.cover.reset(cover);
  }

  private arrive() {
    const top = this.entries.at(-1);
    if (top && this.cover.goal === 0 && top.key === this.over) {
      this.cover.to(1, TOOLBAR_PAGE);
      this.setBars(top, "animate");
      return;
    }
    this.over = null;
    this.under = null;
    this.cover.reset(1);
    this.apply();
    this.handlers?.settle();
  }

  private setBars({ bars }: IToolbarEntry, mode: "animate" | "jump" | "scrub") {
    for (const side of SIDES) {
      this.bars[side].set(outward(bars[side], side), mode);
    }
    this.events.layout();
  }

  private beginSwipe() {
    const [under, over] = this.entries.slice(-2);
    this.travel(over.key, under.key, 1);
    this.tracking = true;
    this.setBars(under, "scrub");
    this.events.wake();
  }

  private moveSwipe(progress: number) {
    this.cover.to(1 - progress, TOOLBAR_PAGE_TRACKING);
    for (const bar of this.sides) {
      bar.scrub(progress);
    }
    this.events.wake();
  }

  private endSwipe(commit: boolean) {
    this.tracking = false;
    this.cover.to(commit ? 0 : 1, TOOLBAR_PAGE_RELEASE);
    if (commit) {
      for (const bar of this.sides) {
        bar.release();
      }
      this.handlers?.pop();
    } else {
      const top = this.entries.at(-1);
      if (top) {
        this.setBars(top, "animate");
      }
    }
    this.events.wake();
  }

  private apply() {
    const cover = clamp01(this.cover.value);
    const top = this.entries.at(-1)?.key;
    const layers: Array<IStripLayer> = [];
    for (const key of [this.under, this.over ?? top]) {
      const page = key ? this.pages.get(key) : undefined;
      if (page) {
        const x = this.snap(
          key === this.under
            ? -TOOLBAR_PARALLAX * cover * this.width
            : this.over
              ? (1 - cover) * this.width
              : 0,
        );
        const dim = key === this.under ? TOOLBAR_DIM * cover : 0;
        layers.push({ element: page.element, x, dim });
      }
    }
    for (const [key, { element, dim }] of this.pages) {
      const placed = layers.find((item) => item.element === element);
      const { style } = element;
      const moving = this.over !== null && placed !== undefined;
      style.visibility = placed ? "visible" : "hidden";
      style.zIndex = key === this.over ? "2" : "1";
      style.transform = moving ? `translate3d(${placed.x}px, 0, 0)` : "";
      style.willChange = moving ? "transform" : "";
      style.pointerEvents = moving ? "none" : "";
      dim.style.opacity = placed ? String(placed.dim) : "0";
    }
    for (const side of SIDES) {
      this.applyBar(side);
    }
    for (const [edge, { layer, backdrop }] of this.docks) {
      backdrop?.place(layers);
      const goo = SIDES.map((side) =>
        edgeOf(side) === edge ? this.bars[side].goo : 0,
      );
      layer.setSpacing(Math.max(...goo));
    }
    this.engine?.wake();
  }

  private leftOf(side: TToolbarSide, center: number, width: number) {
    const { margin } = TOOLBAR_METRICS[edgeOf(side)];
    const anchor = anchorOf(side);
    if (anchor === "center") {
      return this.width / 2 + center - width / 2;
    }
    const inset = margin + center;
    return (anchor === "left" ? inset : this.width - inset) - width / 2;
  }

  private applyBar(side: TToolbarSide) {
    const bar = this.bars[side];
    const { settled } = bar;
    for (const { index, glyphs } of bar.layout) {
      const shell = this.shells.get(shellKey(side, index));
      const frame = bar.shellFrame(index);
      if (!shell || !frame) {
        continue;
      }
      const { width, center, scaleX, scaleY, opacity, tint } = frame;
      const left = this.leftOf(side, center, width);
      const { style } = shell.place;
      style.width = `${width.toFixed(3)}px`;
      style.transform = `translate3d(${left.toFixed(3)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
      shell.element.style.overflow = settled ? "" : "clip";
      shell.handle.fade(this.veiled.has(shell.element) ? 0 : opacity);
      shell.handle.tint(tint);
      for (const { id } of glyphs) {
        const element = this.glyphs.get(glyphKey(side, index, id));
        const glyph = bar.glyphFrame(index, id);
        if (element && glyph) {
          element.style.width = `${glyph.width.toFixed(3)}px`;
          element.style.transform = `translate3d(${glyph.left.toFixed(3)}px, 0, 0)`;
          element.style.opacity = glyph.opacity.toFixed(4);
          element.style.filter =
            glyph.blur > 0.05 ? `blur(${glyph.blur.toFixed(2)}px)` : "";
        }
      }
    }
  }

  private snap(x: number) {
    const density = window.devicePixelRatio || 1;
    return Math.round(x * density) / density;
  }
}

export { ToolbarController };
