import { MENU_CONTENT_CELLS } from "../../constants/menu-content.const";
import type { IMenuRowItem } from "../interface";
import { MenuRow } from "../menu-row";

function buildRows(items: Array<IMenuRowItem>) {
  const rows: Array<MenuRow> = [];
  let index = 0;
  let divided = false;

  const divide = () => {
    const last = rows.at(-1);
    if (divided && last && !last.isSeparator) {
      const line = { id: "", title: "", separator: true };
      rows.push(new MenuRow(line, -3 - rows.length));
    }
    divided = false;
  };
  const place = (item: IMenuRowItem) => {
    const { controls, section, variant = "menu" } = item;
    const palette = controls !== undefined && variant === "palette";
    const parted = !palette && (section ?? controls) !== undefined;
    if (item.separator) {
      divided = false;
      rows.push(new MenuRow(item, index++));
      return;
    }
    divided = !palette && (divided || parted);
    divide();
    if (!section && !controls) {
      rows.push(new MenuRow(item, index++));
      return;
    }
    if (item.title) {
      const heading = { id: item.id, title: item.title, heading: true };
      rows.push(new MenuRow(heading, index++));
    }
    section?.forEach(place);
    const { limit } = MENU_CONTENT_CELLS[variant];
    const count = Math.min(controls?.length ?? 0, limit);
    controls?.slice(0, count).forEach((control, column) => {
      const cell = { group: item, variant, column, count };
      rows.push(new MenuRow(control, index++, false, cell));
    });
    controls?.slice(count).forEach(place);
    divided = parted;
  };

  items.forEach(place);
  return rows;
}

export { buildRows };
