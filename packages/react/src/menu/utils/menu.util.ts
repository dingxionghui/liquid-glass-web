import { cloneElement } from "react";
import type { ReactNode } from "react";
import { GLASS_MENU_ICON_COLORS } from "../../constants/menu.const";
import type { IMenuRowItem, TMenuScheme } from "@liquid-glass/core/menu";
import type { TAnyElement } from "../../utils/interface";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type {
  IMenuContent,
  IMenuControlGroup,
  IMenuItem,
  IMenuItemIcon,
  IMenuPicker,
  IParsedMenu,
  TMenuAction,
  TMenuEntry,
  TMenuIconColors,
} from "../interface";
import { MenuContent } from "../menu-content";
import { MenuControlGroup } from "../menu-control-group";
import { MenuItem } from "../menu-item";
import { MenuItemIcon } from "../menu-item-icon";
import { MenuItemSubtitle } from "../menu-item-subtitle";
import { MenuItemTitle } from "../menu-item-title";
import { MenuLabel } from "../menu-label";
import { MenuPicker } from "../menu-picker";
import { MenuSection } from "../menu-section";
import { MenuSeparator } from "../menu-separator";
import { MenuSub } from "../menu-sub";

function findContent(children: ReactNode): IMenuContent | null {
  for (const element of flattenChildren(children)) {
    const props: IMenuContent | null = propsOf(element, MenuContent);
    if (props) {
      return props;
    }
    const nested: IMenuContent | null = findContent(element.props.children);
    if (nested) {
      return nested;
    }
  }
  return null;
}

function fromEntries(
  entries: Array<TMenuEntry>,
  handlers: IParsedMenu["handlers"],
  prefix = "",
): Array<IMenuRowItem> {
  return entries.map((entry, index) => {
    if ("separator" in entry) {
      return { id: `${prefix}separator-${index}`, title: "", separator: true };
    }
    if ("controls" in entry) {
      const { controls, heading = "", variant } = entry;
      return {
        id: `${prefix}group-${index}`,
        title: heading,
        controls: fromEntries(controls, handlers, prefix),
        ...(variant && { variant }),
      };
    }
    if ("section" in entry && entry.section) {
      const id = `${prefix}section-${index}`;
      return {
        id,
        title: entry.heading,
        section: fromEntries(entry.section, handlers, `${id}-`),
      };
    }
    if ("heading" in entry) {
      return {
        id: `${prefix}heading-${index}`,
        title: entry.heading,
        heading: true,
      };
    }
    const { onSelect, items, ...item }: TMenuAction = entry;
    if (items?.length) {
      return {
        ...item,
        items: fromEntries(items, handlers, `${prefix}${item.id}-`),
      };
    }
    if (onSelect) {
      handlers[item.id] = onSelect;
    }
    return item;
  });
}

function fromItem(
  props: IMenuItem,
  index: number,
  scheme: TMenuScheme,
  icons: Array<ReactNode>,
  prefix: string,
): IMenuRowItem {
  const parts: Array<TAnyElement> = flattenChildren(props.children);
  let title: string = "";
  let subtitle: string | undefined;
  let icon: IMenuItemIcon | undefined;
  for (const part of parts) {
    title = propsOf(part, MenuItemTitle)?.children ?? title;
    subtitle = propsOf(part, MenuItemSubtitle)?.children ?? subtitle;
    icon = propsOf(part, MenuItemIcon) ?? icon;
  }
  const item: IMenuRowItem = {
    id: props.id ?? `${prefix}item-${index}`,
    title,
  };
  if (subtitle !== undefined) {
    item.subtitle = subtitle;
  }
  if (props.checked !== undefined) {
    item.checked = props.checked;
  }
  if (props.destructive) {
    item.destructive = true;
  }
  if (props.disabled) {
    item.disabled = true;
  }
  if (props.keepOpen) {
    item.keepOpen = true;
  }
  if (!icon) {
    return item;
  }
  const { name, path, tint, children }: IMenuItemIcon = icon;
  if (tint) {
    item.tint = tint;
  }
  if (children === undefined || children === null) {
    if (name) {
      item.icon = name;
    }
    if (path) {
      item.iconPath = path;
    }
    return item;
  }
  const colors: TMenuIconColors = GLASS_MENU_ICON_COLORS[scheme];
  const color = tint ?? (props.destructive ? colors.destructive : colors.base);
  icons.push(
    typeof children === "function"
      ? children({ color, checked: props.checked ?? false })
      : children,
  );
  item.iconSlot = icons.length - 1;
  return item;
}

function labelIn(children: ReactNode) {
  for (const element of flattenChildren(children)) {
    const label = propsOf(element, MenuLabel);
    if (label) {
      return label.children;
    }
  }
  return "";
}

function withoutLabel(children: ReactNode) {
  return flattenChildren(children).filter(({ type }) => type !== MenuLabel);
}

function pickerItems({
  value,
  keepOpen,
  onValueChange,
  children,
}: IMenuPicker) {
  return withoutLabel(children).map((element) => {
    const item = propsOf(element, MenuItem);
    if (!item?.id) {
      return element;
    }
    const { id, onSelect } = item;
    return cloneElement<IMenuItem>(element, {
      checked: id === value,
      keepOpen: item.keepOpen ?? keepOpen,
      onSelect: () => {
        onSelect?.();
        onValueChange?.(id);
      },
    });
  });
}

function groupItems({ keepOpen, children }: IMenuControlGroup) {
  return withoutLabel(children).map((element) => {
    const item = propsOf(element, MenuItem);
    return item && keepOpen
      ? cloneElement<IMenuItem>(element, { keepOpen: item.keepOpen ?? true })
      : element;
  });
}

function fromChildren(
  children: ReactNode,
  scheme: TMenuScheme,
  { icons, handlers }: Pick<IParsedMenu, "handlers" | "icons">,
  offset = 0,
  prefix = "",
): Array<IMenuRowItem> {
  const items: Array<IMenuRowItem> = [];
  for (const element of flattenChildren(children)) {
    const label = propsOf(element, MenuLabel);
    const entry = propsOf(element, MenuItem);
    const sub = propsOf(element, MenuSub);
    const group = propsOf(element, MenuControlGroup);
    const picker = propsOf(element, MenuPicker);
    const section = propsOf(element, MenuSection);
    const index = offset + items.length;
    const nest = (id: string, children: ReactNode) =>
      fromChildren(children, scheme, { icons, handlers }, 0, `${id}-`);
    if (element.type === MenuSeparator) {
      items.push({
        id: `${prefix}separator-${index}`,
        title: "",
        separator: true,
      });
    } else if (label) {
      items.push({
        id: `${prefix}heading-${index}`,
        title: label.children,
        heading: true,
      });
    } else if (group) {
      const id = `${prefix}group-${index}`;
      const { variant = "menu" } = group;
      items.push({
        id,
        title: labelIn(group.children),
        controls: nest(id, groupItems(group)),
        variant,
      });
    } else if (picker) {
      const id = `${prefix}picker-${index}`;
      const title = labelIn(picker.children);
      const rows = nest(id, pickerItems(picker)).map((row) => ({
        ...row,
        picks: true,
      }));
      items.push(
        picker.variant === "palette"
          ? {
              id,
              title,
              controls: rows,
              variant: "palette",
              fills: picker.selection === "fill",
            }
          : { id, title, section: rows },
      );
    } else if (section) {
      const id = `${prefix}section-${index}`;
      items.push({
        id,
        title: labelIn(section.children),
        section: nest(id, withoutLabel(section.children)),
      });
    } else if (sub) {
      const item = fromItem(sub, index, scheme, icons, prefix);
      items.push({ ...item, items: nest(item.id, sub.children) });
    } else if (entry) {
      const item = fromItem(entry, index, scheme, icons, prefix);
      items.push(item);
      if (entry.onSelect) {
        handlers[item.id] = entry.onSelect;
      }
    }
  }
  return items;
}

function parseContent(
  content: IMenuContent | null,
  scheme: TMenuScheme,
): IParsedMenu {
  const icons: Array<ReactNode> = [];
  const handlers: Record<string, () => void> = {};
  const listed = fromEntries(content?.items ?? [], handlers);
  const nested = fromChildren(
    content?.children,
    scheme,
    { icons, handlers },
    listed.length,
  );
  return { items: [...listed, ...nested], icons, handlers };
}

export { findContent, parseContent };
