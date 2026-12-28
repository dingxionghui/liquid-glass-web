import type { IMenuRowItem } from "@liquid-glass/core/menu";
import type { ReactNode } from "react";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type {
  IToolbarMenu,
  IToolbarMenuAction,
  IToolbarMenuDraft,
  IToolbarMenuRows,
} from "../interface";
import { ToolbarMenu } from "../parts/toolbar-menu";
import { ToolbarMenuAction } from "../parts/toolbar-menu-action";
import { faceOf } from "./face.util";

function rowId({ prefix, items }: IToolbarMenuDraft) {
  return `${prefix}row-${items.length}`;
}

function addAction(rows: IToolbarMenuDraft, props: IToolbarMenuAction) {
  const { icon, label } = faceOf(props.children, props.icon);
  const { isOn, subtitle, destructive, disabled, onPress } = props;
  const item: IMenuRowItem = { id: rowId(rows), title: label };
  if (icon) {
    item.iconSlot =
      rows.icons.push({ node: icon, destructive: Boolean(destructive) }) - 1;
  }
  if (subtitle !== undefined) {
    item.subtitle = subtitle;
  }
  if (isOn !== undefined) {
    item.checked = isOn;
  }
  if (destructive) {
    item.destructive = true;
  }
  if (disabled) {
    item.disabled = true;
  }
  if (props.unstable_keepPresented) {
    item.keepOpen = true;
  }
  rows.items.push(item);
  if (onPress) {
    rows.handlers[item.id] = onPress;
  }
}

function addSeparator(rows: IToolbarMenuDraft) {
  const { items } = rows;
  if (items.length > 0 && !items.at(-1)?.separator) {
    items.push({ id: rowId(rows), title: "", separator: true });
  }
}

function addSubmenu(rows: IToolbarMenuDraft, menu: IToolbarMenu) {
  const { icon, label } = faceOf(menu.children, menu.icon);
  const id = rowId(rows);
  const nested = { ...rows, items: [], prefix: `${id}-` };
  addRows(nested, undefined, menu.children);
  const item: IMenuRowItem = {
    id,
    title: label || menu.title || "More",
    items: nested.items,
  };
  if (icon) {
    item.iconSlot = rows.icons.push({ node: icon, destructive: false }) - 1;
  }
  if (menu.disabled) {
    item.disabled = true;
  }
  rows.items.push(item);
}

function addRows(
  rows: IToolbarMenuDraft,
  title: string | undefined,
  children: ReactNode,
) {
  if (title) {
    rows.items.push({
      id: rowId(rows),
      title,
      heading: true,
    });
  }
  let section = false;
  for (const element of flattenChildren(children)) {
    const action = propsOf(element, ToolbarMenuAction);
    const menu = propsOf(element, ToolbarMenu);
    if (action && !action.hidden) {
      if (section) {
        addSeparator(rows);
      }
      section = false;
      addAction(rows, action);
    } else if (menu && !menu.hidden && !menu.inline) {
      if (section) {
        addSeparator(rows);
      }
      section = false;
      addSubmenu(rows, menu);
    } else if (menu && !menu.hidden) {
      addSeparator(rows);
      addRows(rows, menu.title, menu.children);
      section = true;
    }
  }
}

function menuRowsOf({ title, children }: IToolbarMenu): IToolbarMenuRows {
  const items: Array<IMenuRowItem> = [];
  const icons: IToolbarMenuRows["icons"] = [];
  const handlers: IToolbarMenuRows["handlers"] = {};
  addRows({ items, icons, handlers, prefix: "" }, title, children);
  return { items, icons, handlers };
}

export { menuRowsOf };
