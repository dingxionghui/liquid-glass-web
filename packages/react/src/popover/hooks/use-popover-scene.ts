import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { GlassEngine } from "@liquid-glass/core";
import type { Backdrop } from "@liquid-glass/core";
import type { IPopoverPlace } from "../interface";

function usePopoverScene(
  host: RefObject<HTMLElement | null>,
  place: IPopoverPlace | null,
) {
  const scene = useRef<Backdrop | null>(null);
  const latest = useRef(place);

  useLayoutEffect(() => {
    latest.current = place;
    scene.current?.invalidate();
  }, [place]);

  useLayoutEffect(() => {
    const engine = GlassEngine.get();
    const element = host.current;
    if (!engine || !element) {
      return;
    }
    const created = engine.createSceneBackdrop(element, () => {
      const at = latest.current;
      return (
        at && {
          x: at.left,
          y: at.top,
          w: at.size.width,
          h: at.size.height,
        }
      );
    });
    scene.current = created;
    engine.wake();
    return () => {
      scene.current = null;
      engine.releaseBackdrop(created);
    };
  }, [host]);

  return scene;
}

export { usePopoverScene };
