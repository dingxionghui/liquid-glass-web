import {
  MENU_CONTENT_CELLS,
  MENU_CONTENT_CELL_CHECKED_DARK,
  MENU_CONTENT_CELL_CHECKED_LIGHT,
  MENU_CONTENT_CELL_GAP,
  MENU_CONTENT_CELL_ICON_CENTER,
  MENU_CONTENT_CELL_INSET,
  MENU_CONTENT_CELL_LABEL_CENTER,
  MENU_CONTENT_CELL_LABEL_SIZE,
  MENU_CONTENT_CELL_LABEL_TRACKING,
  MENU_CONTENT_CHECK_CENTER,
  MENU_CONTENT_CHEVRON_CENTER,
  MENU_CONTENT_CHEVRON_ROOM,
  MENU_CONTENT_CHEVRON_WEIGHT,
  MENU_CONTENT_CHEVRON_WIDTH,
  MENU_CONTENT_CONTENT_INSET_Y,
  MENU_CONTENT_DEFAULT_FONT_FAMILY,
  MENU_CONTENT_FONT_FIT,
  MENU_CONTENT_HEADER_GROWTH,
  MENU_CONTENT_HEADER_SEPARATOR_BLOCK,
  MENU_CONTENT_HEADING_BASELINE,
  MENU_CONTENT_HEADING_HEIGHT,
  MENU_CONTENT_ICON_CENTER_PLAIN,
  MENU_CONTENT_ICON_CENTER_WITH_CHECK,
  MENU_CONTENT_ICON_SIZE,
  MENU_CONTENT_LEADING_PLAIN,
  MENU_CONTENT_LEADING_WITH_CHECK,
  MENU_CONTENT_MINIMUM_WIDTH,
  MENU_CONTENT_PALETTE_EVEN,
  MENU_CONTENT_PALETTE_GAP,
  MENU_CONTENT_PALETTE_INSET,
  MENU_CONTENT_PALETTE_LIFT,
  MENU_CONTENT_PALETTE_MARGIN,
  MENU_CONTENT_PLATE_DARK,
  MENU_CONTENT_PLATE_INSET_X,
  MENU_CONTENT_PLATE_LIGHT,
  MENU_CONTENT_PLATE_SHINE,
  MENU_CONTENT_ROW_HEIGHT,
  MENU_CONTENT_SEPARATOR_BLOCK,
  MENU_CONTENT_SEPARATOR_INSET,
  MENU_CONTENT_SUBTITLE_EXTRA,
  MENU_CONTENT_SUBTITLE_RISE,
  MENU_CONTENT_SUBTITLE_DROP,
  MENU_CONTENT_SUBTITLE_SIZE,
  MENU_CONTENT_TEXT_AFTER_ICON_PLAIN,
  MENU_CONTENT_TEXT_AFTER_ICON_WITH_CHECK,
  MENU_CONTENT_TITLE_SIZE,
  MENU_CONTENT_TITLE_TRACKING,
  MENU_CONTENT_TRAILING_INSET,
} from "../constants/menu-content.const";
import type { TRgba } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import { cssRgba } from "../utils/color.util";
import { clamp01, lerp } from "../utils/math.util";
import type {
  IMenuCell,
  IMenuHeader,
  IMenuRowItem,
  IPlateColors,
} from "./interface";
import { MenuRow } from "./menu-row";
import { ellipsize, hasIcon, setTracking } from "./utils/content.util";
import { iconPath } from "./utils/icons.util";
import { buildRows } from "./utils/rows.util";

class MenuContent {
  rows: Array<MenuRow> = [];
  width: number = 0;
  height: number = 0;
  dark: boolean = true;
  readonly canvas: HTMLCanvasElement = document.createElement("canvas");
  version: number = 0;
  lifted: number | null = null;
  turn = 0;
  private readonly ctx: CanvasRenderingContext2D | null;
  reservesCheck: boolean = false;
  private headerChecks = false;
  private titleFont: string = "";
  private headerFont = "";
  private subtitleFont: string = "";
  private labelFont = "";
  private labelRise = 0;
  private titleSize: number = 0;
  private titleAscent: number = 0;
  private titleDescent: number = 0;
  private scratch: HTMLCanvasElement | null = null;

  constructor(
    private readonly density: number,
    private readonly iconElement: (slot: number) => HTMLElement | null,
    private readonly onStale: () => void,
  ) {
    this.ctx = this.canvas.getContext("2d");
  }

  setItems(
    items: Array<IMenuRowItem>,
    requestedWidth: number | undefined,
    maximumWidth: number,
    fontFamily: string | undefined,
    header?: IMenuHeader,
  ) {
    const { density, ctx } = this;
    const family: string = fontFamily ?? MENU_CONTENT_DEFAULT_FONT_FAMILY;
    this.titleSize = MENU_CONTENT_TITLE_SIZE * density * MENU_CONTENT_FONT_FIT;
    this.titleFont = `400 ${this.titleSize}px ${family}`;
    this.headerFont = `600 ${this.titleSize}px ${family}`;
    this.headerChecks = header?.checks ?? false;
    this.subtitleFont = `400 ${MENU_CONTENT_SUBTITLE_SIZE * density * MENU_CONTENT_FONT_FIT}px ${family}`;
    if (
      typeof document !== "undefined" &&
      document.fonts &&
      !document.fonts.check(this.titleFont)
    ) {
      void document.fonts.load(this.titleFont).then(() => this.onStale());
    }
    this.labelFont = `500 ${MENU_CONTENT_CELL_LABEL_SIZE * density}px ${family}`;
    const built = buildRows(items);
    this.reservesCheck = built.some(
      ({ cell, item }) => !cell && item.checked !== undefined,
    );
    if (header) {
      built.unshift(
        new MenuRow(header.item, -1, true),
        new MenuRow({ id: "", title: "", separator: true }, -2, true),
      );
    }

    let widest: number = MENU_CONTENT_MINIMUM_WIDTH * density;
    if (ctx) {
      this.useTitle(ctx);
      const metrics: TextMetrics = ctx.measureText("Hg");
      this.titleAscent = metrics.fontBoundingBoxAscent;
      this.titleDescent = metrics.fontBoundingBoxDescent;
      this.useLabel(ctx);
      const label = ctx.measureText("Hg");
      this.labelRise =
        (label.fontBoundingBoxAscent - label.fontBoundingBoxDescent) / 2;
      this.useTitle(ctx);
      for (const row of built) {
        if (row.isSeparator || row.cell) {
          continue;
        }
        const text: number = ctx.measureText(row.item.title).width;
        widest = Math.max(
          widest,
          (this.leading(row) + this.trailing(row)) * density + text,
        );
      }
    }
    this.width = Math.round(
      Math.min(
        requestedWidth === undefined
          ? Math.ceil(widest)
          : requestedWidth * density,
        maximumWidth,
      ),
    );

    let y: number = MENU_CONTENT_CONTENT_INSET_Y * density;
    for (const [position, row] of built.entries()) {
      const { cell } = row;
      if (!cell?.column) {
        const above = built[position - 1];
        y += this.spaceAbove(row, above, built[position + 1]) * density;
      }
      if (cell) {
        this.placeCell(row, cell, y);
        y += cell.column === cell.count - 1 ? row.rect.height : 0;
        continue;
      }
      const rowHeight: number =
        (row.isSeparator
          ? row.isHeader
            ? MENU_CONTENT_HEADER_SEPARATOR_BLOCK
            : MENU_CONTENT_SEPARATOR_BLOCK
          : row.isHeading
            ? MENU_CONTENT_HEADING_HEIGHT
            : row.item.subtitle !== undefined
              ? MENU_CONTENT_ROW_HEIGHT + MENU_CONTENT_SUBTITLE_EXTRA
              : MENU_CONTENT_ROW_HEIGHT) * density;
      row.rect.set(
        MENU_CONTENT_PLATE_INSET_X * density,
        y,
        this.width - MENU_CONTENT_PLATE_INSET_X * density,
        y + rowHeight,
      );
      y += rowHeight;
      if (!row.isSeparator && ctx) {
        const available: number =
          this.width - (this.leading(row) + this.trailing(row)) * density;
        this.useTitle(ctx);
        row.title = ellipsize(ctx, row.item.title, available);
        if (row.item.subtitle !== undefined) {
          ctx.font = this.subtitleFont;
          setTracking(ctx, 0);
          row.subtitle = ellipsize(ctx, row.item.subtitle, available);
        }
      }
    }
    if (built.at(-1)?.cell?.variant === "palette") {
      y -= MENU_CONTENT_PALETTE_LIFT * density;
    }
    this.height = Math.round(y + MENU_CONTENT_CONTENT_INSET_Y * density);
    this.rows = built;
  }

  private useTitle(ctx: CanvasRenderingContext2D) {
    ctx.font = this.titleFont;
    setTracking(ctx, MENU_CONTENT_TITLE_TRACKING * this.titleSize);
  }

  private useLabel(ctx: CanvasRenderingContext2D) {
    ctx.font = this.labelFont;
    setTracking(
      ctx,
      MENU_CONTENT_CELL_LABEL_TRACKING *
        MENU_CONTENT_CELL_LABEL_SIZE *
        this.density,
    );
  }

  private paletteSpan(count: number) {
    const width = this.width / this.density;
    const { height } = MENU_CONTENT_CELLS.palette;
    if (count <= MENU_CONTENT_PALETTE_EVEN) {
      return width / (count + 1);
    }
    return Math.min(
      Math.max(
        (width - MENU_CONTENT_PALETTE_INSET * 2 - height) / (count - 1),
        height,
      ),
      (width - MENU_CONTENT_PALETTE_MARGIN * 2) / count,
    );
  }

  private placeCell(
    row: MenuRow,
    { variant, column, count }: IMenuCell,
    top: number,
  ) {
    const { density, width, ctx } = this;
    const palette = variant === "palette";
    const height = MENU_CONTENT_CELLS[variant].height * density;
    const span = palette
      ? this.paletteSpan(count) * density
      : (width - MENU_CONTENT_PLATE_INSET_X * 2 * density) / count;
    const plate = palette
      ? Math.min(height, span)
      : span - MENU_CONTENT_CELL_INSET * 2 * density;
    const center = width / 2 + (column - (count - 1) / 2) * span;
    row.rect.set(center - plate / 2, top, center + plate / 2, top + height);
    if (ctx) {
      this.useLabel(ctx);
      row.title = ellipsize(ctx, row.item.title, plate);
    }
  }

  private spaceAbove(row: MenuRow, above?: MenuRow, below?: MenuRow) {
    const opens = !above || above.isSeparator || above.isHeading;
    if (row.cell?.variant === "palette") {
      return opens ? -MENU_CONTENT_PALETTE_LIFT : MENU_CONTENT_PALETTE_GAP;
    }
    if (opens || row.isSeparator) {
      return 0;
    }
    if (above.cell?.variant === "palette") {
      return MENU_CONTENT_PALETTE_GAP;
    }
    return above.cell || (row.isHeading && below?.cell)
      ? MENU_CONTENT_CELL_GAP
      : 0;
  }

  private checksFor(row: MenuRow) {
    return row.isHeader ? this.headerChecks : this.reservesCheck;
  }

  private trailing(row: MenuRow) {
    return (
      MENU_CONTENT_TRAILING_INSET + (row.nests ? MENU_CONTENT_CHEVRON_ROOM : 0)
    );
  }

  private leading(row: MenuRow): number {
    const entry = row.item;
    const checks = this.checksFor(row);
    if (entry.heading) {
      return checks
        ? MENU_CONTENT_LEADING_WITH_CHECK
        : MENU_CONTENT_LEADING_PLAIN;
    }
    if (checks) {
      return hasIcon(entry)
        ? MENU_CONTENT_TEXT_AFTER_ICON_WITH_CHECK
        : MENU_CONTENT_LEADING_WITH_CHECK;
    }
    return hasIcon(entry)
      ? MENU_CONTENT_TEXT_AFTER_ICON_PLAIN
      : MENU_CONTENT_LEADING_PLAIN;
  }

  rowAt(x: number, y: number): MenuRow | null {
    return (
      this.rows.find(
        (r: MenuRow): boolean =>
          r.selectable &&
          y >= r.rect.top &&
          y < r.rect.bottom &&
          x >= (r.cell ? r.rect.left : 0) &&
          x <= (r.cell ? r.rect.right : this.width),
      ) ?? null
    );
  }

  nearestRow(x: number, y: number, slack: number): MenuRow | null {
    if (
      x < -slack ||
      x > this.width + slack ||
      y < -slack ||
      y > this.height + slack
    ) {
      return null;
    }
    let best: MenuRow | null = null;
    let distance: number = Number.MAX_VALUE;
    for (const row of this.rows) {
      if (!row.selectable) {
        continue;
      }
      const { left, top, right, bottom } = row.rect;
      const gap = Math.hypot(
        row.cell ? Math.max(left - x, x - right, 0) : 0,
        Math.max(top - y, y - bottom, 0),
      );
      if (gap < distance) {
        distance = gap;
        best = row;
      }
    }
    return best;
  }

  plateColors(alpha: number, strength: number, shine: number): IPlateColors {
    const dark: boolean = this.dark;
    const base: number = dark
      ? MENU_CONTENT_PLATE_DARK
      : MENU_CONTENT_PLATE_LIGHT;
    const edge: number = clamp01(base * alpha * strength);
    const center: number = clamp01(
      (base + (dark ? MENU_CONTENT_PLATE_SHINE : 0) * shine) * alpha * strength,
    );
    const tone: number = dark ? 235 / 255 : 60 / 255;
    const blue: number = dark ? 245 / 255 : 67 / 255;
    return {
      inner: [tone, tone, blue, center],
      outer: [tone, tone, blue, edge],
    };
  }

  draw(width: number, height: number, scroll: number) {
    const { ctx, canvas, density, dark } = this;
    if (!ctx) {
      return;
    }
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
    const foreground: TRgba = dark
      ? [255, 255, 255, 245 / 255]
      : [0, 0, 0, 235 / 255];
    const muted: TRgba = dark ? [235, 235, 245, 0.6] : [60, 60, 67, 0.6];
    const destructive: TRgba = dark ? [255, 82, 84, 1] : [220, 30, 48, 1];
    ctx.save();
    ctx.translate(0, -scroll);
    ctx.textBaseline = "alphabetic";
    for (const row of this.rows) {
      if (
        row.index === this.lifted ||
        row.rect.bottom < scroll ||
        row.rect.top > scroll + height
      ) {
        continue;
      }
      if (row.isSeparator) {
        ctx.fillStyle = dark
          ? "rgba(255, 255, 255, 0.0667)"
          : "rgba(0, 0, 0, 0.102)";
        const y: number = row.isHeader
          ? row.rect.centerY + density / 2
          : row.rect.centerY;
        const half: number = density / 2;
        ctx.fillRect(
          MENU_CONTENT_SEPARATOR_INSET * density,
          y - half,
          this.width - MENU_CONTENT_SEPARATOR_INSET * 2 * density,
          half * 2,
        );
        continue;
      }
      const alpha: number = row.item.disabled ? 0.38 : 1;
      const base: TRgba = row.item.destructive ? destructive : foreground;
      const color: TRgba = [base[0], base[1], base[2], base[3] * alpha];
      const left: number = this.leading(row) * density;
      if (row.isHeading) {
        ctx.font = this.subtitleFont;
        setTracking(ctx, 0);
        ctx.fillStyle = cssRgba(muted);
        ctx.fillText(
          row.title,
          left,
          row.rect.top + MENU_CONTENT_HEADING_BASELINE * density,
        );
        continue;
      }
      if (row.cell) {
        this.drawCell(ctx, row, row.cell, color, alpha);
        continue;
      }
      const centerY: number = row.rect.centerY;
      const mark = row.mark.value;
      if (mark > 0.002) {
        ctx.save();
        ctx.globalAlpha = clamp01(mark);
        this.drawIcon(
          ctx,
          iconPath("check"),
          MENU_CONTENT_CHECK_CENTER * density,
          centerY,
          13.5,
          cssRgba(color),
          1.9,
          false,
        );
        ctx.restore();
      }
      if (hasIcon(row.item)) {
        const center: number =
          (this.checksFor(row)
            ? MENU_CONTENT_ICON_CENTER_WITH_CHECK
            : MENU_CONTENT_ICON_CENTER_PLAIN) * density;
        this.drawRowIcon(ctx, row, center, centerY, color, alpha);
      }
      if (row.nests) {
        this.drawChevron(ctx, centerY, color, row.isHeader ? this.turn : 0);
      }
      this.useTitle(ctx);
      ctx.fillStyle = cssRgba(color);
      if (row.subtitle === null) {
        const baseline: number =
          centerY + (this.titleAscent - this.titleDescent) / 2;
        this.drawTitle(ctx, row, left, baseline);
      } else {
        this.drawTitle(
          ctx,
          row,
          left,
          centerY - MENU_CONTENT_SUBTITLE_RISE * density,
        );
        ctx.font = this.subtitleFont;
        setTracking(ctx, 0);
        ctx.fillStyle = cssRgba([
          muted[0],
          muted[1],
          muted[2],
          muted[3] * alpha,
        ]);
        ctx.fillText(
          row.subtitle,
          left,
          centerY + MENU_CONTENT_SUBTITLE_DROP * density,
        );
      }
    }
    ctx.restore();
    this.version++;
  }

  private drawCell(
    ctx: CanvasRenderingContext2D,
    row: MenuRow,
    { group, variant }: IMenuCell,
    color: TRgba,
    alpha: number,
  ) {
    const { density } = this;
    const { left, top, width, height, centerX, centerY } = row.rect;
    const mark = clamp01(row.mark.value);
    if (mark > 0.002 && !group.fills) {
      ctx.save();
      ctx.globalAlpha = mark;
      ctx.beginPath();
      ctx.roundRect(left, top, width, height, row.radius * density);
      ctx.fillStyle = cssRgba(
        this.dark
          ? MENU_CONTENT_CELL_CHECKED_DARK
          : MENU_CONTENT_CELL_CHECKED_LIGHT,
      );
      ctx.fill();
      ctx.restore();
    }
    const drawn = hasIcon(row.item);
    const labelled = variant === "menu" && row.title !== "";
    if (drawn) {
      const y = labelled
        ? top + MENU_CONTENT_CELL_ICON_CENTER * density
        : centerY;
      this.drawRowIcon(ctx, row, centerX, y, color, alpha);
    }
    if (labelled || !drawn) {
      const y = drawn
        ? top + MENU_CONTENT_CELL_LABEL_CENTER * density
        : centerY;
      this.useLabel(ctx);
      ctx.fillStyle = cssRgba(color);
      ctx.textAlign = "center";
      ctx.fillText(row.title, centerX, y + this.labelRise);
      ctx.textAlign = "start";
    }
  }

  private drawRowIcon(
    ctx: CanvasRenderingContext2D,
    { item, cell, mark }: MenuRow,
    x: number,
    y: number,
    color: TRgba,
    alpha: number,
  ) {
    if (item.iconSlot !== undefined) {
      this.drawIconElement(ctx, item.iconSlot, x, y, alpha);
      return;
    }
    const path = item.iconPath
      ? new Path2D(item.iconPath)
      : item.icon && iconPath(item.icon);
    if (!path) {
      return;
    }
    const size = MENU_CONTENT_ICON_SIZE;
    const solid = item.iconPath !== undefined;
    const ink = item.tint ?? cssRgba(color);
    const strength = item.tint ? alpha : 1;
    const fill = solid ? 1 : cell?.group.fills ? clamp01(mark.value) : 0;
    ctx.save();
    if (fill > 0.002) {
      ctx.globalAlpha = strength * fill;
      this.drawIcon(ctx, path, x, y, size, ink, 0, true);
    }
    if (!solid) {
      ctx.globalAlpha = strength;
      this.drawIcon(ctx, path, x, y, size, ink, 1.45, false);
    }
    ctx.restore();
  }

  private drawTitle(
    ctx: CanvasRenderingContext2D,
    row: MenuRow,
    x: number,
    y: number,
  ) {
    if (!row.isHeader) {
      ctx.fillText(row.title, x, y);
      return;
    }
    const layers = [
      [this.titleFont, 1 - this.turn, 1, 1 + MENU_CONTENT_HEADER_GROWTH],
      [this.headerFont, this.turn, 1 - MENU_CONTENT_HEADER_GROWTH, 1],
    ] as const;
    for (const [font, alpha, from, to] of layers) {
      if (alpha > 0.002) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = font;
        ctx.translate(x, y);
        ctx.scale(lerp(from, to, this.turn), 1);
        ctx.fillText(row.title, 0, 0);
        ctx.restore();
      }
    }
  }

  private drawChevron(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    color: TRgba,
    turn: number,
  ) {
    const { density } = this;
    const reach = MENU_CONTENT_CHEVRON_WIDTH * density;
    ctx.save();
    ctx.translate(this.width - MENU_CONTENT_CHEVRON_CENTER * density, centerY);
    ctx.rotate((turn * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(-reach / 2, -reach);
    ctx.lineTo(reach / 2, 0);
    ctx.lineTo(-reach / 2, reach);
    ctx.strokeStyle = cssRgba(color);
    ctx.lineWidth = MENU_CONTENT_CHEVRON_WEIGHT * density;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  private drawIcon(
    ctx: CanvasRenderingContext2D,
    path: Path2D,
    centerX: number,
    centerY: number,
    size: number,
    color: string,
    weight: number,
    fill: boolean,
  ) {
    const pixels: number = size * this.density;
    const scale: number = pixels / 24;
    ctx.save();
    ctx.translate(centerX - pixels / 2, centerY - pixels / 2);
    ctx.scale(scale, scale);
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill(path);
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = (weight * this.density) / scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(path);
    }
    ctx.restore();
  }

  private drawIconElement(
    ctx: CanvasRenderingContext2D,
    slot: number,
    centerX: number,
    centerY: number,
    alpha: number,
  ) {
    const element: HTMLElement | null = this.iconElement(slot);
    if (!element) {
      return;
    }
    const rect: DOMRect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const { density } = this;
    const w: number = rect.width * density;
    const h: number = rect.height * density;
    let target: CanvasRenderingContext2D = ctx;
    if (alpha < 1) {
      this.scratch ??= document.createElement("canvas");
      this.scratch.width = Math.ceil(w);
      this.scratch.height = Math.ceil(h);
      const scratch: CanvasRenderingContext2D | null =
        this.scratch.getContext("2d");
      if (!scratch) {
        return;
      }
      target = scratch;
    }
    target.save();
    if (target === ctx) {
      target.translate(centerX - w / 2, centerY - h / 2);
    }
    target.scale(density, density);
    DomPainter.paint(target, element, { origin: rect, onStale: this.onStale });
    target.restore();
    if (target !== ctx && this.scratch) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.scratch, centerX - w / 2, centerY - h / 2);
      ctx.restore();
    }
  }
}

export { MenuContent };
