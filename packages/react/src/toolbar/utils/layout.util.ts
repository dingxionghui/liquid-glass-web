import type {
  IToolbarEntry,
  IToolbarGroup,
  TToolbarEdge,
} from "@liquid-glass/core/toolbar";
import { slotWidth } from "@liquid-glass/core/toolbar";
import { TOOLBAR_BACK_ID, TOOLBAR_TINTS } from "../../constants/toolbar.const";
import type { IStackRoute, TToolbarPart, TToolbarSlotPart } from "../interface";
import type { ToolbarStore } from "../toolbar-store";

function sectionsOf(parts: Array<TToolbarPart>) {
  const sections: Array<Array<Array<TToolbarSlotPart>>> = [[]];
  let open = false;
  for (const part of parts) {
    if (part.kind === "spacer") {
      open = false;
      if (part.flexible) {
        sections.push([]);
      }
      continue;
    }
    const groups = sections.at(-1);
    const last = groups?.at(-1);
    if (last && open && !part.split) {
      last.push(part);
    } else {
      groups?.push([part]);
    }
    open = !part.split;
  }
  return sections;
}

function groupOf(
  parts: Array<TToolbarSlotPart>,
  edge: TToolbarEdge,
  sizes: Map<string, number>,
  dark: boolean,
): IToolbarGroup {
  const [first] = parts;
  const { accent } = TOOLBAR_TINTS[dark ? "dark" : "light"];
  return {
    glass: first.glass,
    tint:
      first.kind === "item" && first.prominent ? (first.tint ?? accent) : null,
    slots: parts.map((part) => ({
      id: part.id,
      width:
        part.kind === "view"
          ? slotWidth(edge, part.width, { alone: false, text: false })
          : slotWidth(edge, sizes.get(part.id) ?? 0, {
              alone: parts.length === 1,
              text: !part.icon,
            }),
    })),
  };
}

function entryOf(
  { key, back }: IStackRoute,
  store: ToolbarStore,
  sizes: Map<string, number>,
  dark: boolean,
): IToolbarEntry {
  const groups = (
    sections: Array<Array<Array<TToolbarSlotPart>>>,
    edge: TToolbarEdge,
  ) => sections.flat().map((parts) => groupOf(parts, edge, sizes, dark));
  const backPart = back === null ? null : store.partOf(TOOLBAR_BACK_ID);
  const left = sectionsOf(store.partsOf(key, "left"));
  const right = sectionsOf(store.partsOf(key, "right"));
  const bottom = sectionsOf(store.partsOf(key, "bottom"));
  const spread = bottom.length > 1;
  return {
    key,
    bars: {
      leading: groups(backPart ? [[[backPart]], ...left] : left, "top"),
      trailing: groups(right, "top"),
      start: groups(spread ? bottom.slice(0, 1) : [], "bottom"),
      center: groups(spread ? bottom.slice(1, -1) : bottom, "bottom"),
      end: groups(spread ? bottom.slice(-1) : [], "bottom"),
    },
  };
}

export { entryOf };
