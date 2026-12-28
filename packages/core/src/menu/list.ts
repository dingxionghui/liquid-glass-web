import {
  MENU_SESSION_PLATE_FADE,
  MENU_SESSION_PLATE_SLIDE,
  MENU_SESSION_SCRUB_SLACK,
} from "../constants/menu-session.const";
import { LayerTexture } from "../primitives/layer-texture";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import { clamp } from "../utils/math.util";
import { MenuContent } from "./content";
import type {
  IMenuAnchorOptions,
  IMenuHeader,
  IMenuRowItem,
  IMenuSessionHost,
  IPlate,
} from "./interface";
import type { MenuRow } from "./menu-row";
import { buildRows } from "./utils/rows.util";

class MenuList {
  readonly content: MenuContent;
  readonly texture = new LayerTexture();
  activeRow: MenuRow | null = null;
  height = 0;
  scroll = 0;
  maximumScroll = 0;
  private readonly plateTop = new Spring(0.25, 8);
  private readonly plateHeight = new Spring(0.25, 8);
  private readonly plateLeft = new Spring(0.25, 8);
  private readonly plateWidth = new Spring(0.25, 8);
  private readonly plateRadius = new Spring(0.25, 8);
  private readonly plateAlpha = new Spring(0.004, 0.05);
  private readonly plateRect = new RectF();
  private plateVisible = false;
  private dirty = true;

  constructor(
    private readonly host: IMenuSessionHost,
    private readonly density: number,
    iconElement: IMenuAnchorOptions["iconElement"],
  ) {
    this.content = new MenuContent(density, iconElement, () => {
      this.invalidate();
      host.invalidate();
    });
  }

  get rows() {
    return this.content.rows;
  }

  get width() {
    return this.content.width;
  }

  get isSettled() {
    return (
      this.plateAlpha.isSettled &&
      this.plateTop.isSettled &&
      this.plateHeight.isSettled &&
      this.plateLeft.isSettled &&
      this.plateWidth.isSettled &&
      this.plateRadius.isSettled &&
      this.rows.every(({ mark }) => mark.isSettled)
    );
  }

  invalidate() {
    this.dirty = true;
  }

  setItems(
    items: Array<IMenuRowItem>,
    options: IMenuAnchorOptions,
    dark: boolean,
    maximumWidth: number,
    maximumHeight: number,
    header?: IMenuHeader,
  ) {
    const { content } = this;
    const { width, height, rows } = this;
    content.dark = dark;
    content.setItems(
      items,
      options.menuWidth,
      maximumWidth,
      options.fontFamily,
      header,
    );
    for (const row of this.rows) {
      const before = rows.find((old) => old.matches(row));
      if (before) {
        row.mark = before.mark;
        row.remark(row);
      }
    }
    this.height = Math.min(content.height, maximumHeight);
    this.maximumScroll = Math.max(content.height - this.height, 0);
    this.scroll = Math.min(this.scroll, this.maximumScroll);
    this.dirty = true;
    const active = this.activeRow;
    this.activeRow = null;
    if (this.width !== width || this.height !== height) {
      this.plateVisible = false;
      this.plateAlpha.reset(0);
    } else if (active) {
      this.activeRow =
        this.rows.find((row) => row.index === active.index && row.selectable) ??
        null;
      if (!this.activeRow) {
        this.fade();
      }
    }
  }

  remark(items: Array<IMenuRowItem>) {
    const fresh = buildRows(items);
    for (const row of this.rows) {
      const next = fresh.find((candidate) => candidate.matches(row));
      if (next) {
        row.remark(next);
      }
    }
    return fresh;
  }

  lift(row: MenuRow | null) {
    this.content.lifted = row?.index ?? null;
    this.dirty = true;
  }

  turn(value: number) {
    if (this.content.turn !== value) {
      this.content.turn = value;
      this.dirty = true;
    }
  }

  advance(seconds: number) {
    this.plateTop.advance(seconds);
    this.plateHeight.advance(seconds);
    this.plateLeft.advance(seconds);
    this.plateWidth.advance(seconds);
    this.plateRadius.advance(seconds);
    this.plateAlpha.advance(seconds);
    for (const { mark } of this.rows) {
      if (!mark.isSettled) {
        mark.advance(seconds);
        this.dirty = true;
      }
    }
  }

  paint() {
    const { content, width, height } = this;
    if (this.dirty || content.canvas.width !== width) {
      this.dirty = false;
      content.draw(width, height, this.scroll);
    }
    return content.canvas;
  }

  upload(gl: WebGL2RenderingContext) {
    this.paint();
    this.texture.upload(gl, this.content.canvas, this.content.version);
    return this.texture;
  }

  plate(strength: number, shine: number, lightX: number): IPlate | null {
    if (this.plateAlpha.value <= 0.001) {
      return null;
    }
    const left = this.plateLeft.value;
    const top = this.plateTop.value - this.scroll;
    const rect = this.plateRect.set(
      left,
      top,
      left + this.plateWidth.value,
      top + this.plateHeight.value,
    );
    return {
      rect,
      radius: Math.min(this.plateRadius.value, rect.width / 2, rect.height / 2),
      lightX: clamp(lightX, rect.left, rect.right),
      reach: rect.width * 0.62,
      ...this.content.plateColors(this.plateAlpha.value, strength, shine),
    };
  }

  rowAt(x: number, y: number) {
    return this.content.rowAt(x, y + this.scroll);
  }

  rowNear(x: number, y: number) {
    return this.content.nearestRow(
      x,
      y + this.scroll,
      MENU_SESSION_SCRUB_SLACK * this.density,
    );
  }

  highlight(row: MenuRow | null, immediate: boolean, touch: boolean) {
    if (row === this.activeRow) {
      return;
    }
    const hadRow = this.activeRow !== null;
    this.activeRow = row;
    this.host.onHighlight(row);
    if (!row) {
      this.fade();
      return;
    }
    if (!this.plateVisible && !hadRow) {
      this.plateTop.reset(row.rect.top);
      this.plateHeight.reset(row.rect.height);
      this.plateLeft.reset(row.rect.left);
      this.plateWidth.reset(row.rect.width);
      this.plateRadius.reset(row.radius * this.density);
    } else {
      this.plateTop.target(row.rect.top, MENU_SESSION_PLATE_SLIDE);
      this.plateHeight.target(row.rect.height, MENU_SESSION_PLATE_SLIDE);
      this.plateLeft.target(row.rect.left, MENU_SESSION_PLATE_SLIDE);
      this.plateWidth.target(row.rect.width, MENU_SESSION_PLATE_SLIDE);
      this.plateRadius.target(
        row.radius * this.density,
        MENU_SESSION_PLATE_SLIDE,
      );
      if (touch) {
        this.host.haptic();
      }
    }
    this.plateVisible = true;
    if (immediate) {
      this.plateAlpha.reset(1);
    } else {
      this.plateAlpha.target(1, MENU_SESSION_PLATE_FADE);
    }
  }

  fade() {
    this.plateVisible = false;
    this.plateAlpha.target(0, MENU_SESSION_PLATE_FADE);
  }

  step(direction: 1 | -1) {
    const rows = this.rows.filter(
      (row, index, all) =>
        row.selectable &&
        !row.isHeader &&
        !all
          .slice(0, index)
          .some((other) => other.selectable && other.sharesLine(row)),
    );
    const active = this.activeRow;
    const current = active
      ? rows.findIndex((row) => row.sharesLine(active))
      : -1;
    const next =
      current < 0
        ? direction > 0
          ? 0
          : rows.length - 1
        : (current + direction + rows.length) % rows.length;
    const row = rows[next];
    if (row) {
      this.reveal(row);
      this.highlight(row, false, false);
    }
  }

  across(direction: 1 | -1) {
    const active = this.activeRow;
    if (!active?.cell) {
      return false;
    }
    const line = this.rows.filter(
      (row) => row.selectable && row.sharesLine(active),
    );
    const next = line[line.indexOf(active) + direction];
    if (next) {
      this.highlight(next, false, false);
    }
    return true;
  }

  private reveal(row: MenuRow) {
    const room = 10 * this.density;
    if (row.rect.top < this.scroll) {
      this.scrollTo(row.rect.top - room);
    } else if (row.rect.bottom > this.scroll + this.height) {
      this.scrollTo(row.rect.bottom - this.height + room);
    }
  }

  scrollTo(value: number) {
    const next = clamp(value, 0, this.maximumScroll);
    if (next !== this.scroll) {
      this.scroll = next;
      this.dirty = true;
      this.host.invalidate();
    }
  }

  release(gl: WebGL2RenderingContext | null) {
    gl?.deleteTexture(this.texture.texture);
    this.texture.forget();
  }
}

export { MenuList };
