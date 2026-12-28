import {
  MENU_SESSION_CAPTURE_MARGIN,
  MENU_SESSION_CENTRED,
  MENU_SESSION_CORNER_RADIUS,
  MENU_SESSION_FIELD_CELLS,
  MENU_SESSION_FIELD_CELLS_PER_SIGMA,
  MENU_SESSION_GLIDE,
  MENU_SESSION_LIFT,
  MENU_SESSION_LIGHT_RADIUS,
  MENU_SESSION_MINIMUM_ROWS_SCALE,
  MENU_SESSION_NECK_SIGMA,
  MENU_SESSION_PLATE_INSET,
  MENU_SESSION_POOL,
  MENU_SESSION_RIM_LIFT,
  MENU_SESSION_SURFACE_GUARD,
} from "../constants/menu-session.const";
import { MENU_CONTENT_CONTENT_INSET_Y } from "../constants/menu-content.const";
import {
  MENU_SUBMENU_HOLD,
  MENU_SUBMENU_ROW_RADIUS,
} from "../constants/menu-submenu.const";
import { BlurTarget } from "../primitives/blur-target";
import { LayerTexture } from "../primitives/layer-texture";
import { RectF } from "../primitives/rect";
import type { IGlassLayerSource } from "../engine/interface";
import type { IPosition, TRgba } from "../interface";
import { clamp, clamp01, lerp, radiusToSigma } from "../utils/math.util";
import type { MenuAnchor } from "./anchor";
import type { IMenuAnchorOptions, IMenuSessionHost } from "./interface";
import { Jelly } from "./jelly";
import { MenuList } from "./list";
import type { MenuRow } from "./menu-row";
import type { MorphFrame } from "./morph-frame";
import { MorphTuning } from "./morph-tuning";
import { MenuMotion } from "./motion";
import { MenuPull } from "./pull";
import type { MenuRenderer } from "./renderer";
import { MenuStack } from "./stack";
import type { Submenu } from "./submenu";
import { SurfaceState } from "./surface-state";

class MenuSession {
  readonly motion: MenuMotion = new MenuMotion();
  readonly list: MenuList;
  private readonly stack: MenuStack;
  readonly target: RectF = new RectF();
  readonly source: RectF = new RectF();
  private readonly throughRect: RectF = new RectF();
  private readonly state: SurfaceState = new SurfaceState();
  private readonly base = new RectF();
  private readonly shown: RectF = new RectF();
  private readonly captureBounds: RectF = new RectF();
  private readonly reach = new RectF();
  private lockedFieldStep: number = 0;
  readonly surface: RectF = new RectF();

  readonly jelly: Jelly = new Jelly();
  private readonly pull: MenuPull;

  private touchStartY: number = 0;
  private touchStartScroll: number = 0;
  private scrolling: boolean = false;
  private touchInside: boolean = false;
  private animating: boolean = true;
  private dismissOnUp: boolean = false;
  private foldOnUp: number | null = null;
  private lastY = 0;
  private holdTimer = 0;
  private lingering: MenuRow | null = null;
  private sprung = false;
  private held: IPosition | null = null;
  private gliding: boolean = false;
  private readonly availableWidth: number;
  private readonly maximumHeight: number;
  private readonly opensAbove: boolean;
  private readonly opensFromRight: boolean;

  readonly triggerTexture: LayerTexture = new LayerTexture();
  readonly blurTarget: BlurTarget = new BlurTarget();
  readonly detailTarget: BlurTarget = new BlurTarget();
  private triggerCanvas: HTMLCanvasElement;
  private triggerVersion: number = 0;
  private triggerDirty: boolean = false;
  private readonly rightToLeft: boolean;
  private readonly unwatch: () => void;
  private readonly live: RectF = new RectF();

  expanded: boolean = true;

  constructor(
    private readonly host: IMenuSessionHost,
    readonly anchor: MenuAnchor,
    private readonly density: number,
    private readonly through: RectF | null,
    windowWidth: number,
    windowHeight: number,
  ) {
    const margin: number = 16 * density;
    this.availableWidth = windowWidth - margin * 2;
    const options: IMenuAnchorOptions = anchor.options;
    this.list = new MenuList(host, density, options.iconElement);
    this.maximumHeight = windowHeight - margin;
    this.list.setItems(
      options.items,
      options,
      anchor.dark,
      this.availableWidth,
      this.maximumHeight,
    );
    host.anchorRect(anchor, this.source);
    this.throughRect.copy(through ?? this.source);
    this.triggerCanvas = anchor.snapshot(density, this.repaintTrigger);
    this.unwatch = anchor.watch(this.repaintTrigger);
    this.rightToLeft = anchor.rightToLeft;

    const top = 0;
    const bottom: number = windowHeight;
    const { width, height } = this.list;
    const offCentre: number = this.throughRect.centerX - windowWidth / 2;
    const alignment: string =
      options.alignment === "auto"
        ? Math.abs(offCentre) < windowWidth * MENU_SESSION_CENTRED
          ? "center"
          : offCentre > 0
            ? "end"
            : "start"
        : options.alignment;
    this.opensFromRight = alignment === "end";
    const left: number = Math.round(
      clamp(
        alignment === "center"
          ? this.throughRect.centerX - width / 2
          : this.opensFromRight
            ? this.source.right - width
            : this.source.left,
        margin,
        Math.max(windowWidth - width - margin, margin),
      ),
    );
    const roomBelow: number = bottom - this.source.top;
    const roomAbove: number = this.source.bottom - top;
    this.opensAbove = roomBelow < height && roomAbove > roomBelow;
    const menuTop: number = Math.round(
      clamp(
        this.opensAbove ? this.source.bottom - height : this.source.top,
        top,
        Math.max(bottom - height, top),
      ),
    );
    this.target.set(left, menuTop, left + width, menuTop + height);
    const pivotX = alignment === "center" ? 0.5 : this.opensFromRight ? 1 : 0;
    this.stack = new MenuStack({
      density,
      target: this.target,
      trigger: this.throughRect,
      pivotX,
      opensAbove: this.opensAbove,
      windowWidth,
      windowHeight,
    });
    this.pull = new MenuPull(pivotX, this.opensAbove ? 1 : 0);
    this.updateCaptureBounds();

    this.motion.initialize(
      this.source,
      this.target,
      MENU_SESSION_CORNER_RADIUS * density,
      density,
      this.throughRect,
      anchor.followsPress,
      new MorphTuning(
        options.triggerConfig.shrink,
        options.triggerConfig.absorb,
      ),
    );
    this.motion.retarget(true);
    this.stack.layout();
  }

  private readonly repaintTrigger = () => {
    this.triggerDirty = true;
    this.host.invalidate();
  };

  get needsFrame(): boolean {
    return (
      this.animating ||
      !this.list.isSettled ||
      !this.stack.isSettled ||
      !this.jelly.isSettled ||
      !this.pull.isSettled
    );
  }

  private get front() {
    return this.stack.front?.list ?? this.list;
  }

  private get frontRect() {
    return this.stack.front?.rect ?? this.stack.root;
  }

  get rows(): Array<MenuRow> {
    return this.front.rows;
  }

  get title() {
    return this.stack.front?.row.item.title ?? null;
  }

  private remark() {
    let fresh = this.list.remark(this.anchor.options.items);
    for (const { row, list } of this.stack.panels) {
      const parent = fresh.find((candidate) => candidate.matches(row));
      fresh = list.remark(parent?.item.items ?? []);
    }
    this.host.invalidate();
  }

  refreshItems() {
    if (!this.expanded) {
      this.remark();
      return;
    }
    const { options, dark } = this.anchor;
    const { list, target } = this;
    list.setItems(
      options.items,
      options,
      dark,
      this.availableWidth,
      this.maximumHeight,
    );
    const { width, height } = list;
    if (height !== target.height || width !== target.width) {
      const left: number = this.opensFromRight
        ? target.right - width
        : target.left;
      const top: number = this.opensAbove ? target.bottom - height : target.top;
      target.set(left, top, left + width, top + height);
      this.motion.updateTarget(
        target,
        MENU_SESSION_CORNER_RADIUS * this.density,
      );
      this.animating = true;
    }
    this.stack.panels.forEach((panel, level) => {
      const row = panel.parent.rows.find(
        (candidate) =>
          candidate.nests &&
          !candidate.isHeader &&
          candidate.item.id === panel.row.item.id,
      );
      if (row) {
        panel.row = row;
        panel.parent.lift(row);
        this.load(panel.list, row, panel.parent);
      } else {
        this.stack.drop(level);
      }
    });
    this.stack.layout();
    this.updateCaptureBounds();
    this.host.invalidate();
  }

  private load(list: MenuList, row: MenuRow, parent: MenuList) {
    const { options, dark } = this.anchor;
    list.setItems(
      row.item.items ?? [],
      options,
      dark,
      this.availableWidth,
      this.stack.maximumHeight,
      { item: row.item, checks: parent.content.reservesCheck },
    );
    return list;
  }

  private unfold(row: MenuRow) {
    const { host, density, front: parent } = this;
    this.cancelHold();
    parent.highlight(null, false, false);
    this.stack.unfold(row, parent, () =>
      this.load(
        new MenuList(host, density, this.anchor.options.iconElement),
        row,
        parent,
      ),
    );
    this.touchStartY = this.lastY;
    this.touchStartScroll = 0;
    this.scrolling = false;
    this.updateCaptureBounds();
    host.onLevelChange();
    host.invalidate();
  }

  fold(level = this.stack.level - 1) {
    if (level < 0 || level >= this.stack.level) {
      return false;
    }
    this.cancelHold();
    this.stack.fold(level);
    this.host.onLevelChange();
    this.host.invalidate();
    return true;
  }

  reopen() {
    this.expanded = true;
    this.animating = true;
    this.motion.retarget(true);
  }

  close() {
    this.expanded = false;
    this.animating = true;
    this.cancelHold();
    this.front.fade();
    this.letGo();
    this.followTrigger();
    this.motion.retarget(false);
  }

  private followTrigger() {
    this.host.anchorRect(this.anchor, this.live);
    if (this.live.isEmpty || this.live.equals(this.source)) {
      return;
    }
    if (
      this.live.width !== this.source.width ||
      this.live.height !== this.source.height
    ) {
      this.triggerDirty = true;
    }
    this.source.copy(this.live);
    if (!this.through) {
      this.throughRect.copy(this.source);
    }
    this.updateCaptureBounds();
    this.motion.updateSource(this.source, this.throughRect);
  }

  tick(seconds: number): boolean {
    if (!this.expanded) {
      this.followTrigger();
    }
    const settled: boolean = this.animating
      ? this.motion.advanceBy(seconds)
      : true;
    if (settled) {
      this.animating = false;
    }
    this.list.advance(seconds);
    this.stack.advance(seconds);
    this.jelly.advance(seconds);
    this.pull.advance(seconds);
    return settled && !this.expanded;
  }

  private updateCaptureBounds() {
    const { density } = this;
    this.captureBounds.copy(this.source).union(this.target);
    this.captureBounds.inset(
      -MENU_SESSION_CAPTURE_MARGIN * density,
      -MENU_SESSION_CAPTURE_MARGIN * density,
    );
    this.lockedFieldStep = Math.max(
      (MENU_SESSION_NECK_SIGMA * density) / MENU_SESSION_FIELD_CELLS_PER_SIGMA,
      Math.max(this.captureBounds.width, this.captureBounds.height) /
        MENU_SESSION_FIELD_CELLS,
    );
    const guard: number = MENU_SESSION_SURFACE_GUARD * density;
    this.surface.guarded(
      this.stack.reach(this.reach.copy(this.captureBounds)),
      guard,
      new RectF(
        0,
        0,
        window.innerWidth * density,
        window.innerHeight * density,
      ),
    );
  }

  private liveBounds() {
    const { base, shown, stack } = this;
    base.copy(this.motion.frame.bounds);
    this.pull.deform(base, this.anchor.options.config.jelly);
    this.project(stack.root, shown);
    for (const panel of stack.panels) {
      this.project(panel.rect, panel.shown);
    }
  }

  private project(rect: RectF, out: RectF) {
    const { base, target } = this;
    const scaleX = base.width / target.width;
    const scaleY = base.height / target.height;
    out.set(
      base.left + (rect.left - target.left) * scaleX,
      base.top + (rect.top - target.top) * scaleY,
      base.left + (rect.right - target.left) * scaleX,
      base.top + (rect.bottom - target.top) * scaleY,
    );
  }

  draw(
    renderer: MenuRenderer,
    gl: WebGL2RenderingContext,
    source: IGlassLayerSource,
  ) {
    const { state, density, anchor } = this;
    const frame: MorphFrame = this.motion.frame;
    const options: IMenuAnchorOptions = anchor.options;
    const { rootScale } = this.stack;
    this.liveBounds();
    state.incoming.copy(this.shown);
    state.captureBounds.copy(this.captureBounds);
    state.lockedFieldStep = this.lockedFieldStep;
    state.radiusX = frame.radiusX * rootScale;
    state.radiusY = frame.radiusY * rootScale;
    state.hasSource = options.glass;
    state.source.copy(frame.sourceLobe);
    const swell: number =
      anchor.jelly.swell(
        anchor.height * density,
        density,
        options.triggerConfig.jelly,
      ) - 1;
    state.source.inset(
      (-state.source.width * swell) / 2,
      (-state.source.height * swell) / 2,
    );
    state.sourceRadius = anchor.cornerRadiusPx(state.source, density);
    state.smoothing = frame.smoothing;
    state.lensHeight = frame.lensHeight;
    state.lensAmount = frame.lensAmount;
    state.materialProgress = frame.contentProgress;
    state.surfaceOpacity = options.glass ? 1 : frame.contentProgress;
    state.clarity = frame.clarity;
    state.dark = this.list.content.dark;
    state.size = Math.min(this.target.width, this.target.height) / density;
    state.config = options.config;
    state.trigger = options.triggerConfig;
    this.applyLight(state, frame.contentProgress, this.stack.level === 0);
    renderer.prepare(state);
    renderer.drawRegular(state, source, this.blurTarget, this.detailTarget);

    const width: number = this.target.width;
    const height: number = this.target.height;
    if (this.triggerDirty && frame.sourceOpacity > 0.001) {
      this.triggerDirty = false;
      this.triggerCanvas = anchor.snapshot(density, this.repaintTrigger);
      this.triggerVersion++;
    }
    this.triggerTexture.upload(gl, this.triggerCanvas, this.triggerVersion);
    const zoom: number = frame.contentZoom;
    const shown: RectF = this.shown;
    const rowsScaleX: number = (shown.width / width) * zoom;
    const rowsScaleY: number = (shown.height / height) * zoom;
    const rowsScale: number = Math.max(
      Math.min(rowsScaleX, rowsScaleY),
      MENU_SESSION_MINIMUM_ROWS_SCALE,
    );
    const morphBlur: number = options.config.morphBlur;
    const portal: number = radiusToSigma(frame.portalBlur * morphBlur);
    const rowsLocal: number = radiusToSigma(
      (frame.contentBlur * morphBlur) / rowsScale,
    );

    const lobe: RectF = state.source;
    const triggerScale: number =
      (lobe.height / Math.max(this.triggerCanvas.height, 1)) * frame.sourceZoom;
    const triggerWidth: number = this.triggerCanvas.width * triggerScale;
    const triggerHeight: number = this.triggerCanvas.height * triggerScale;
    const slack: number = lobe.width - triggerWidth;
    const lead: number =
      slack > 0 || !options.glass
        ? slack / 2
        : (state.sourceRadius * slack) / triggerWidth;
    const triggerLeft: number = this.rightToLeft
      ? lobe.right - lead - triggerWidth
      : lobe.left + lead;
    const triggerLocal: number = radiusToSigma(frame.sourceBlur);

    const plate = this.list.plate(
      options.config.highlightOpacity,
      options.config.shine,
      this.jelly.lightPositionX - this.target.left,
    );

    renderer.drawForeground(state, {
      warp: this.animating,
      rows: this.list.upload(gl),
      rowsMap: [
        shown.left + shown.width * 0.5 * (1 - zoom),
        shown.top + shown.height * 0.5 * (1 - zoom),
        rowsScaleX,
        rowsScaleY,
      ],
      rowsAlpha: frame.rowsOpacity * this.stack.dim(0),
      rowsSigma: Math.hypot(rowsLocal * rowsScale, portal),
      plate,
      trigger: this.triggerTexture,
      triggerMap: [
        triggerLeft,
        lobe.centerY - triggerHeight / 2,
        triggerScale,
        triggerScale,
      ],
      triggerAlpha: frame.sourceOpacity,
      triggerSigma: Math.hypot(
        triggerLocal * triggerScale,
        options.glass ? portal : 0,
      ),
      triggerInside: options.glass,
    });
    this.stack.sweep(gl);
    this.stack.panels.forEach((panel, index) =>
      this.drawPanel(renderer, gl, source, panel, index + 1),
    );
  }

  private get presence() {
    const { width, height } = this.source;
    const side = Math.min(width, height, this.target.width - 1);
    return clamp01((this.base.width - side) / (this.target.width - side));
  }

  private contentMap(panel: Submenu): [number, number, number, number] {
    const { density, base, target } = this;
    const { shown, scale, progress } = panel;
    const scaleX = (scale * base.width) / target.width;
    const scaleY = (scale * base.height) / target.height;
    const tuck = (1 - progress) * density;
    return [
      shown.left - MENU_SESSION_PLATE_INSET * tuck * scaleX,
      shown.top - MENU_CONTENT_CONTENT_INSET_Y * tuck * scaleY,
      scaleX,
      scaleY,
    ];
  }

  private radiusOf({ shown, scale, progress }: Submenu) {
    return Math.min(
      lerp(MENU_SUBMENU_ROW_RADIUS, MENU_SESSION_CORNER_RADIUS, progress) *
        scale *
        this.density,
      shown.width / 2,
      shown.height / 2,
    );
  }

  private drawPanel(
    renderer: MenuRenderer,
    gl: WebGL2RenderingContext,
    source: IGlassLayerSource,
    panel: Submenu,
    level: number,
  ) {
    const { density } = this;
    const { options } = this.anchor;
    const { contentProgress } = this.motion.frame;
    const { state, shown, list } = panel;
    const behind = renderer.compose(panel.scene, source);
    if (!behind) {
      return;
    }
    const radius = this.radiusOf(panel);
    state.incoming.copy(shown);
    state.captureBounds.copy(shown);
    state.radiusX = radius;
    state.radiusY = radius;
    state.materialProgress = 1;
    state.surfaceOpacity = contentProgress;
    state.form = panel.form;
    state.dark = list.content.dark;
    state.size = Math.min(shown.width, shown.height) / density;
    state.config = options.config;
    state.trigger = options.triggerConfig;
    this.applyLight(state, contentProgress, level === this.stack.level);
    renderer.prepare(state);
    renderer.drawRegular(state, behind, panel.blurTarget, panel.detailTarget);
    renderer.drawForeground(state, {
      warp: true,
      rows: list.upload(gl),
      rowsMap: this.contentMap(panel),
      rowsAlpha: this.presence * this.stack.dim(level),
      rowsSigma: 0,
      plate: list.plate(
        options.config.highlightOpacity,
        options.config.shine,
        this.jelly.lightPositionX - panel.rect.left,
      ),
      trigger: null,
      triggerMap: [0, 0, 1, 1],
      triggerAlpha: 0,
      triggerSigma: 0,
      triggerInside: true,
    });
  }

  drawFallback(ctx: CanvasRenderingContext2D) {
    const { surface, target, shown, stack } = this;
    const { frame } = this.motion;
    this.liveBounds();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    ctx.translate(-surface.left, -surface.top);
    this.drawPlain(
      ctx,
      this.list,
      shown,
      Math.min(frame.radiusX, frame.radiusY),
      [
        shown.left,
        shown.top,
        shown.width / target.width,
        shown.height / target.height,
      ],
      stack.dim(0),
    );
    stack.panels.forEach((panel, index) =>
      this.drawPlain(
        ctx,
        panel.list,
        panel.shown,
        this.radiusOf(panel),
        this.contentMap(panel),
        stack.dim(index + 1),
      ),
    );
    ctx.restore();
    stack.sweep(null);
  }

  private drawPlain(
    ctx: CanvasRenderingContext2D,
    list: MenuList,
    shown: RectF,
    radius: number,
    [x, y, scaleX, scaleY]: [number, number, number, number],
    dim: number,
  ) {
    const opacity = this.motion.frame.contentProgress;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = list.content.dark
      ? "rgb(30, 30, 32)"
      : "rgb(245, 245, 247)";
    ctx.beginPath();
    ctx.roundRect(shown.left, shown.top, shown.width, shown.height, radius);
    ctx.fill();
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);
    ctx.globalAlpha = opacity * dim;
    const plate = list.plate(this.anchor.options.config.highlightOpacity, 0, 0);
    if (plate) {
      const [r, g, b, a]: TRgba = plate.outer;
      const { left, top, width, height } = plate.rect;
      ctx.fillStyle = `rgba(${r * 255}, ${g * 255}, ${b * 255}, ${a})`;
      ctx.beginPath();
      ctx.roundRect(left, top, width, height, height / 2);
      ctx.fill();
    }
    ctx.drawImage(list.paint(), 0, 0);
    ctx.restore();
  }

  private applyLight(state: SurfaceState, progress: number, front: boolean) {
    const { density, anchor } = this;
    const shine: number = anchor.options.config.shine;
    const glow: number = front ? this.jelly.glowValue * shine * progress : 0;
    if (glow > anchor.jelly.glowValue * (1 - progress)) {
      state.pressX = this.jelly.lightPositionX;
      state.pressY = this.jelly.lightPositionY;
      state.pressRadius = MENU_SESSION_LIGHT_RADIUS * density;
      state.poolGain = MENU_SESSION_POOL * glow;
      state.pressLift = MENU_SESSION_LIFT * glow;
      state.rimLift = MENU_SESSION_RIM_LIFT * glow;
      state.touch = 0;
    } else {
      anchor.applyLight(state, this.source, 1 - progress, density);
    }
  }

  private grab(x: number, y: number) {
    this.jelly.down(x, y);
    this.pull.down(x, y, this.frontRect, this.density);
  }

  private drag(x: number, y: number) {
    const { left, top, right, bottom } = this.frontRect;
    this.jelly.move(clamp(x, left, right), clamp(y, top, bottom));
    this.pull.move(x, y, this.frontRect, this.density);
  }

  private letGo() {
    this.cancelHold();
    this.jelly.release();
    this.pull.release();
  }

  touchDown(x: number, y: number) {
    const level = this.stack.levelAt(x, y);
    this.touchInside = level === this.stack.level;
    this.dismissOnUp = level < 0;
    this.foldOnUp = level < 0 || this.touchInside ? null : level;
    this.touchStartY = y;
    this.lastY = y;
    this.touchStartScroll = this.front.scroll;
    this.sprung = false;
    this.scrolling = false;
    if (this.touchInside) {
      this.grab(x, y);
      this.highlight(this.rowFor(x, y), true, true);
    }
  }

  touchMove(x: number, y: number) {
    if (!this.touchInside) {
      return;
    }
    this.lastY = y;
    const dy: number = y - this.touchStartY;
    if (
      this.front.maximumScroll > 0 &&
      (this.scrolling || Math.abs(dy) > 10 * this.density)
    ) {
      if (!this.scrolling) {
        this.highlight(null, false, true);
        this.pull.release();
      }
      this.scrolling = true;
      this.front.scrollTo(this.touchStartScroll - dy);
      return;
    }
    this.drag(x, y);
    this.highlight(this.rowFor(x, y), false, true);
  }

  touchUp(x: number, y: number) {
    this.letGo();
    const row = this.rowAt(x, y);
    if (this.dismissOnUp) {
      this.host.requestClose();
    } else if (this.foldOnUp !== null) {
      this.fold(this.foldOnUp);
    } else if (row && !this.scrolling && !(this.sprung && row.isHeader)) {
      this.select(row.index);
    } else {
      this.highlight(null, false, true);
    }
  }

  hold() {
    this.held = null;
    this.gliding = false;
    this.sprung = false;
    this.dismissOnUp = false;
  }

  holdMove(x: number, y: number) {
    this.held ??= { x, y };
    const moved: number = Math.hypot(x - this.held.x, y - this.held.y);
    this.gliding ||= moved > MENU_SESSION_GLIDE * this.density;
    if (!this.gliding) {
      return;
    }
    this.lastY = y;
    const inside = this.frontRect.contains(x, y);
    if (this.touchInside) {
      this.drag(x, y);
    } else if (inside) {
      this.touchInside = true;
      this.grab(x, y);
    }
    this.highlight(inside ? this.rowFor(x, y) : null, false, true);
  }

  holdUp(x: number, y: number) {
    this.letGo();
    this.touchInside = false;
    const row = this.gliding ? this.rowAt(x, y) : null;
    if (row && !(this.sprung && row.isHeader)) {
      this.select(row.index);
    } else {
      this.highlight(null, false, true);
    }
  }

  touchCancel() {
    this.letGo();
    this.highlight(null, false, true);
  }

  hover(x: number, y: number) {
    if (this.frontRect.contains(x, y)) {
      this.jelly.hover(x, y);
      this.highlight(this.rowFor(x, y), false, false);
    } else {
      this.hoverEnd();
    }
  }

  hoverEnd() {
    this.jelly.leave();
    this.highlight(null, false, false);
  }

  wheel(deltaY: number) {
    this.front.scrollTo(this.front.scroll + deltaY);
  }

  step(direction: 1 | -1) {
    this.front.step(direction);
  }

  across(direction: 1 | -1) {
    return this.front.across(direction);
  }

  jump(direction: 1 | -1) {
    this.front.highlight(null, false, false);
    this.front.step(direction);
  }

  activate() {
    const row = this.front.activeRow;
    if (row?.nests && !row.isHeader) {
      this.enter();
    } else if (row) {
      this.select(row.index);
    }
  }

  enter() {
    const row = this.front.activeRow;
    if (row?.nests && !row.isHeader) {
      this.unfold(row);
      this.front.step(1);
    }
  }

  leave() {
    const row = this.stack.front?.row;
    if (!row || !this.fold()) {
      return false;
    }
    this.front.highlight(row, false, false);
    return true;
  }

  private rowAt(x: number, y: number) {
    const { left, top } = this.frontRect;
    return this.front.rowAt(x - left, y - top);
  }

  private rowFor(x: number, y: number) {
    const { left, top } = this.frontRect;
    return this.front.rowNear(x - left, y - top);
  }

  private highlight(row: MenuRow | null, immediate: boolean, touch: boolean) {
    const { front } = this;
    if (touch) {
      this.linger(row);
    }
    if (row === front.activeRow) {
      return;
    }
    if (row && !row.isHeader) {
      this.sprung = false;
    }
    front.highlight(row, immediate, touch);
  }

  private linger(row: MenuRow | null) {
    if (row === this.lingering) {
      return;
    }
    this.cancelHold();
    this.lingering = row;
    if (row?.nests && !row.isHeader) {
      this.holdTimer = window.setTimeout(() => {
        this.unfold(row);
        this.sprung = true;
      }, MENU_SUBMENU_HOLD);
    }
  }

  private cancelHold() {
    window.clearTimeout(this.holdTimer);
    this.lingering = null;
  }

  select(index: number) {
    const row: MenuRow | undefined = this.rows.find(
      (r: MenuRow): boolean => r.index === index,
    );
    if (!row?.selectable) {
      return;
    }
    if (row.isHeader) {
      this.fold();
      return;
    }
    if (row.nests) {
      this.unfold(row);
      return;
    }
    this.anchor.notifySelect(row.item, row.index);
    if (row.item.keepOpen) {
      this.highlight(null, false, false);
    } else {
      this.host.requestClose();
    }
  }

  release(gl: WebGL2RenderingContext | null) {
    this.unwatch();
    this.cancelHold();
    this.list.release(gl);
    this.stack.release(gl);
    if (gl) {
      this.blurTarget.release(gl);
      this.detailTarget.release(gl);
      gl.deleteTexture(this.triggerTexture.texture);
    }
    this.triggerTexture.forget();
  }
}

export { MenuSession };
