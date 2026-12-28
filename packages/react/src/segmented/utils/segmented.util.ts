import type { ReactNode } from "react";
import type { TAnyElement } from "../../utils/interface";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type { ISegmentedControlItem } from "../interface";
import { SegmentedControlItem } from "../segmented-control-item";

function segmentsOf(children: ReactNode): Array<ISegmentedControlItem> {
  return flattenChildren(children).flatMap(
    (child: TAnyElement): Array<ISegmentedControlItem> => {
      const segment: ISegmentedControlItem | null = propsOf(
        child,
        SegmentedControlItem,
      );
      return segment ? [segment] : [];
    },
  );
}

function nextSegmentIndex(
  key: string,
  selected: number,
  count: number,
): number {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return Math.min(selected + 1, count - 1);
    case "ArrowLeft":
    case "ArrowUp":
      return Math.max(selected - 1, 0);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return -1;
  }
}

export { nextSegmentIndex, segmentsOf };
