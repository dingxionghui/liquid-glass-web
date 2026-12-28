import type { TMenuAlignment } from "@liquid-glass/core/menu";
import { TOOLBAR_TINTS } from "../../constants/toolbar.const";
import type { TToolbarAnchor } from "@liquid-glass/core/toolbar";
import type { IToolbarItemPart } from "../interface";

function itemColor(
  { selected, prominent, tint }: IToolbarItemPart,
  dark: boolean,
) {
  if (selected) {
    return TOOLBAR_TINTS[dark ? "dark" : "light"].selected;
  }
  return prominent ? "#FFFFFF" : (tint ?? undefined);
}

function alignmentOf(anchor: TToolbarAnchor): TMenuAlignment {
  if (anchor === "center") {
    return "center";
  }
  return anchor === "left" ? "start" : "end";
}

export { alignmentOf, itemColor };
