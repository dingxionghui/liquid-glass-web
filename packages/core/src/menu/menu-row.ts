import {
  MENU_CONTENT_CELLS,
  MENU_CONTENT_PLATE_RADIUS,
} from "../constants/menu-content.const";
import { MENU_SESSION_MARK_FADE } from "../constants/menu-session.const";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import type { IMenuCell, IMenuRowItem } from "./interface";

class MenuRow {
  readonly rect: RectF = new RectF();
  title: string = "";
  subtitle: string | null = null;
  mark = new Spring(0.004, 0.05);

  constructor(
    readonly item: IMenuRowItem,
    readonly index: number,
    readonly isHeader = false,
    readonly cell: IMenuCell | null = null,
  ) {
    this.mark.reset(Number(item.checked === true));
  }

  matches({ index, item }: MenuRow) {
    return index === this.index && item.id === this.item.id;
  }

  remark({ item }: MenuRow) {
    this.mark.target(Number(item.checked === true), MENU_SESSION_MARK_FADE);
  }

  get isSeparator(): boolean {
    return this.item.separator === true;
  }

  get isHeading(): boolean {
    return this.item.heading === true;
  }

  sharesLine(row: MenuRow) {
    return (
      row === this ||
      (this.cell !== null && this.cell.group === row.cell?.group)
    );
  }

  get radius() {
    return this.cell
      ? MENU_CONTENT_CELLS[this.cell.variant].radius
      : MENU_CONTENT_PLATE_RADIUS;
  }

  get nests() {
    return Boolean(this.item.items?.length);
  }

  get selectable(): boolean {
    const i: IMenuRowItem = this.item;
    return !i.separator && !i.heading && !i.disabled;
  }
}

export { MenuRow };
