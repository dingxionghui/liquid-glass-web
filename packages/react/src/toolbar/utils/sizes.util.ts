import type {
  IStackRoute,
  IToolbarItemPart,
  TToolbarPlacement,
} from "../interface";
import type { ToolbarStore } from "../toolbar-store";

const PLACEMENTS: Array<TToolbarPlacement> = ["left", "right", "bottom"];

function itemPartsOf(
  store: ToolbarStore,
  routes: Array<IStackRoute>,
  back: IToolbarItemPart,
) {
  const parts = new Map([[back.id, back]]);
  for (const { key } of routes) {
    for (const part of PLACEMENTS.flatMap((at) => store.partsOf(key, at))) {
      if (part.kind === "item") {
        parts.set(part.id, part);
      }
    }
  }
  return [...parts.values()];
}

function sizesOf(sizer: HTMLElement) {
  const sizes = new Map<string, number>();
  const zoom = sizer.getBoundingClientRect().width / sizer.offsetWidth || 1;
  for (const element of sizer.querySelectorAll<HTMLElement>(
    "[data-toolbar-size]",
  )) {
    const { width } = element.getBoundingClientRect();
    sizes.set(element.dataset.toolbarSize ?? "", width / zoom);
  }
  return sizes;
}

export { itemPartsOf, sizesOf };
