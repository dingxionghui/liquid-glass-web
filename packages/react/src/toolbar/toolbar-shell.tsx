import { TOOLBAR_METRICS } from "@liquid-glass/core/constants/toolbar";
import { edgeOf } from "@liquid-glass/core/toolbar";
import { useLayoutEffect, useRef } from "react";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { IToolbarShellView } from "./interface";
import { ToolbarItem } from "./toolbar-item";
import { ToolbarSlot } from "./toolbar-slot";

const ToolbarShellBase = ({
  controller,
  store,
  layer,
  side,
  dark,
  colorScheme,
  shell,
}: IToolbarShellView) => {
  const place = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLDivElement>(null);
  const { index, leaving, glyphs } = shell;
  const edge = edgeOf(side);
  const { height, offset } = TOOLBAR_METRICS[edge];

  useLayoutEffect(() => {
    if (!element.current || !place.current) {
      return;
    }
    const handle = layer.add(element.current, {
      variant: "regular",
      tint: null,
      interactive: true,
      glow: "spot",
      colorScheme,
    });
    const remove = controller.setShell(side, index, {
      place: place.current,
      element: element.current,
      handle,
    });
    return () => {
      remove();
      handle.remove();
    };
  }, [controller, layer, side, index, colorScheme]);

  return (
    <div
      ref={place}
      style={{ height, top: edge === "top" ? offset : 0 }}
      className="absolute left-0"
    >
      <div
        ref={element}
        data-glass-view=""
        data-glass-variant="regular"
        data-toolbar-shell=""
        className={cn(
          "relative size-full touch-none rounded-full select-none contain-[layout_style] [-webkit-touch-callout:none]",
          leaving ? "pointer-events-none" : "pointer-events-auto",
        )}
      >
        <canvas
          width={1}
          height={1}
          aria-hidden="true"
          data-toolbar-ruler=""
          className="pointer-events-none invisible absolute inset-0 size-full"
        />
        {glyphs.map((glyph) => {
          const part = store.partOf(glyph.id);
          const slot = {
            controller,
            side,
            index,
            dark,
            leaving: glyph.leaving,
          };
          if (!part) {
            return null;
          }
          return part.kind === "view" ? (
            <ToolbarSlot key={glyph.id} {...slot} part={part} />
          ) : (
            <ToolbarItem key={glyph.id} {...slot} part={part} />
          );
        })}
      </div>
    </div>
  );
};

const ToolbarShell = registerComponent("ToolbarShell", ToolbarShellBase);

export { ToolbarShell };
