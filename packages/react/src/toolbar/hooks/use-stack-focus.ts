import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { isFocusable } from "@liquid-glass/core/utils/dom";

function useStackFocus(
  viewport: RefObject<HTMLDivElement | null>,
  top: string | undefined,
) {
  const last = useRef(top);
  const origins = useRef(new Map<string, Element>());

  useLayoutEffect(() => {
    const root = viewport.current;
    const active = document.activeElement;
    const from = last.current;
    last.current = top;
    if (!root || !active || !from || !top || from === top) {
      return;
    }
    if (!root.contains(active)) {
      return;
    }
    origins.current.set(from, active);
    const origin = origins.current.get(top);
    origins.current.delete(top);
    const page = root.querySelector("[data-stack-screen]:not([inert])");
    const target = origin?.isConnected ? origin : page;
    if (isFocusable(target)) {
      target.focus({ preventScroll: true });
    }
  }, [viewport, top]);
}

export { useStackFocus };
