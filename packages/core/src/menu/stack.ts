import {
  MENU_SUBMENU_DIM,
  MENU_SUBMENU_LIFT,
  MENU_SUBMENU_MARGIN,
  MENU_SUBMENU_REACH,
  MENU_SUBMENU_SHRINK,
} from "../constants/menu-submenu.const";
import { RectF } from "../primitives/rect";
import { clamp, clamp01, lerp } from "../utils/math.util";
import type { IMenuStackOptions } from "./interface";
import type { MenuList } from "./list";
import type { MenuRow } from "./menu-row";
import { Submenu } from "./submenu";

class MenuStack {
  readonly panels: Array<Submenu> = [];
  readonly root = new RectF();
  rootScale = 1;
  private readonly dropped: Array<Submenu> = [];

  constructor(private readonly options: IMenuStackOptions) {}

  get front() {
    return this.panels.findLast((panel) => panel.opened) ?? null;
  }

  get level() {
    return this.panels.findLastIndex((panel) => panel.opened) + 1;
  }

  get isSettled() {
    return this.panels.every((panel) => panel.isSettled);
  }

  private get margin() {
    return MENU_SUBMENU_MARGIN * this.options.density;
  }

  private get lift() {
    return MENU_SUBMENU_LIFT * this.options.density;
  }

  private get floor() {
    const { target, opensAbove, windowHeight } = this.options;
    return opensAbove ? target.bottom - this.lift : windowHeight - this.margin;
  }

  get maximumHeight() {
    return Math.max(this.floor - this.margin, 1);
  }

  unfold(row: MenuRow, parent: MenuList, build: () => MenuList) {
    const { level } = this;
    const folding = this.panels[level];
    if (folding?.row.index === row.index) {
      folding.toggle(true);
      return;
    }
    this.drop(level);
    parent.lift(row);
    this.panels.push(new Submenu(row, parent, build()));
    this.layout();
  }

  fold(level: number) {
    for (const panel of this.panels.slice(level)) {
      panel.toggle(false);
      panel.list.fade();
    }
  }

  drop(level: number) {
    for (const panel of this.panels.splice(level).reverse()) {
      panel.parent.lift(null);
      this.dropped.push(panel);
    }
  }

  sweep(gl: WebGL2RenderingContext | null) {
    for (const panel of this.dropped.splice(0)) {
      panel.release(gl);
    }
  }

  advance(seconds: number) {
    for (const panel of this.panels) {
      panel.advance(seconds);
    }
    const gone = this.panels.findIndex((panel) => panel.isGone);
    if (gone >= 0) {
      this.drop(gone);
    }
    this.layout();
  }

  dim(level: number) {
    const above = this.panels[level];
    return above ? 1 - MENU_SUBMENU_DIM * above.form : 1;
  }

  levelAt(x: number, y: number) {
    for (let level = this.level; level > 0; level--) {
      if (this.panels[level - 1]?.rect.contains(x, y)) {
        return level;
      }
    }
    return this.root.contains(x, y) ? 0 : -1;
  }

  reach(out: RectF) {
    const { density, target, windowHeight } = this.options;
    const room = MENU_SUBMENU_REACH * density;
    const { left, top, right, bottom } = this.panels.reduce(
      (all, { goal }) => all.union(goal),
      new RectF().copy(target),
    );
    return out.union(
      new RectF(
        left - room,
        Math.max(top - room, 0),
        right + room,
        Math.min(bottom + room, windowHeight),
      ),
    );
  }

  layout() {
    const { panels, options, root, margin, lift, floor } = this;
    const { target, trigger, pivotX, opensAbove, windowWidth } = options;
    const pivotY = Number(opensAbove);
    let scale = 1;
    for (const panel of panels.toReversed()) {
      panel.scale = scale;
      scale *= 1 - MENU_SUBMENU_SHRINK * panel.progress;
    }
    this.rootScale = scale;
    const cornerX = lerp(target.left, target.right, pivotX);
    const cornerY = lerp(target.top, target.bottom, pivotY);
    const rootLeft = cornerX - target.width * scale * pivotX;
    const rootTop = cornerY - target.height * scale * pivotY;
    root.set(
      rootLeft,
      rootTop,
      rootLeft + target.width * scale,
      rootTop + target.height * scale,
    );
    const swayX =
      pivotX - clamp01((trigger.centerX - target.left) / target.width);
    const swayY =
      pivotY - clamp01((trigger.centerY - target.top) / target.height);

    let above = root;
    for (const panel of panels) {
      const { row, parent, list, rect, progress } = panel;
      const rowLeft = above.left + row.rect.left * scale;
      const rowTop = above.top + (row.rect.top - parent.scroll) * scale;
      const rowWidth = row.rect.width * scale;
      const rowHeight = row.rect.height * scale;
      const width = list.width * panel.scale;
      const height = list.height * panel.scale;
      const left = clamp(
        cornerX - width * pivotX,
        margin,
        Math.max(windowWidth - margin - width, margin),
      );
      const top = clamp(
        rowTop - lift,
        margin,
        Math.max(floor - height, margin),
      );
      panel.goal.set(left, top, left + width, top + height);
      const sway = progress * (1 - progress);
      const x =
        lerp(rowLeft, left, progress) + swayX * (width - rowWidth) * sway;
      const y =
        lerp(rowTop, top, progress) + swayY * (height - rowHeight) * sway;
      rect.set(
        x,
        y,
        x + lerp(rowWidth, width, progress),
        y + lerp(rowHeight, height, progress),
      );
      above = rect;
      ({ scale } = panel);
    }
  }

  release(gl: WebGL2RenderingContext | null) {
    this.dropped.push(...this.panels.splice(0));
    this.sweep(gl);
  }
}

export { MenuStack };
