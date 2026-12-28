import type { IToolbarHandlers } from "@liquid-glass/core/toolbar";
import { ToolbarController } from "@liquid-glass/core/toolbar";
import type { FrameData } from "motion/react";
import { cancelFrame, frame } from "motion/react";
import { useEffect, useLayoutEffect, useReducer, useState } from "react";

function useToolbarController(handlers: IToolbarHandlers) {
  const [, redraw] = useReducer((count: number) => count + 1, 0);

  const [{ controller, tick }] = useState(() => {
    const run = ({ delta }: FrameData) => {
      if (!created.tick(delta / 1000)) {
        cancelFrame(run);
      }
    };
    const created = new ToolbarController({
      wake: () => frame.update(run, true),
      layout: redraw,
    });
    return { controller: created, tick: run };
  });

  useLayoutEffect(() => {
    controller.listen(handlers);
  });

  useEffect(() => () => cancelFrame(tick), [tick]);

  return controller;
}

export { useToolbarController };
