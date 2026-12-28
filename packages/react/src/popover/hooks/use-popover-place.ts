import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import type { IPopoverPlace, TPopoverSide } from "../interface";
import { placePopover, samePlace } from "../utils/popover.util";

function usePopoverPlace(
  trigger: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  side: TPopoverSide,
  arrow: boolean,
) {
  const [place, setPlace] = useState<IPopoverPlace | null>(null);

  useLayoutEffect(() => {
    const from = trigger.current;
    const to = panel.current;
    if (!from || !to) {
      return;
    }
    const update = () => {
      const { width, height, borderTopLeftRadius } = getComputedStyle(to);
      const next = placePopover(
        from.getBoundingClientRect(),
        {
          width: Number.parseFloat(width),
          height: Number.parseFloat(height),
        },
        side,
        Number.parseFloat(borderTopLeftRadius) || 0,
        arrow,
      );
      setPlace((last) => (samePlace(last, next) ? last : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(from);
    observer.observe(to);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, { capture: true });
    };
  }, [trigger, panel, side, arrow]);

  return place;
}

export { usePopoverPlace };
