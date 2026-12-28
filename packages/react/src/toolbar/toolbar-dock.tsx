import { TOOLBAR_GOO_REST } from "@liquid-glass/core/constants/toolbar";
import { GlassContainerLayer } from "@liquid-glass/core/container";
import { edgeOf } from "@liquid-glass/core/toolbar";
import { useLayoutEffect, useRef, useState } from "react";
import { TOOLBAR_SIDES } from "../constants/toolbar.const";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { IToolbarDock } from "./interface";
import { ToolbarBar } from "./toolbar-bar";

const ToolbarDockBase = (props: IToolbarDock) => {
  const { controller, edge } = props;
  const bar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [layer] = useState(() => new GlassContainerLayer(TOOLBAR_GOO_REST));

  useLayoutEffect(() => {
    const viewport = bar.current?.parentElement;
    if (viewport && bar.current && canvas.current) {
      return controller.mountBar(edge, viewport, {
        bar: bar.current,
        canvas: canvas.current,
        layer,
      });
    }
  }, [controller, edge, layer]);

  return (
    <div
      ref={bar}
      className={cn(
        "pointer-events-none absolute inset-x-0 isolate z-10",
        edge === "top" ? "top-0 h-16" : "bottom-0 h-[76px]",
      )}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        data-glass-canvas=""
        data-glass-ignore=""
        className="pointer-events-none absolute -z-10"
      />
      {TOOLBAR_SIDES.filter((side) => edgeOf(side) === edge).map((side) => (
        <ToolbarBar key={side} {...props} layer={layer} side={side} />
      ))}
    </div>
  );
};

const ToolbarDock = registerComponent("ToolbarDock", ToolbarDockBase);

export { ToolbarDock };
