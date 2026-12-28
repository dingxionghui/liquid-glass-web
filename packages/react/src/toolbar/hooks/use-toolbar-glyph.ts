import { useLayoutEffect } from "react";
import type { RefObject } from "react";
import type { IToolbarSlotView } from "../interface";

function useToolbarGlyph(
  element: RefObject<HTMLElement | null>,
  { controller, side, index }: IToolbarSlotView,
  id: string,
) {
  useLayoutEffect(() => {
    if (element.current) {
      return controller.setGlyph(side, index, id, element.current);
    }
  }, [element, controller, side, index, id]);
}

export { useToolbarGlyph };
