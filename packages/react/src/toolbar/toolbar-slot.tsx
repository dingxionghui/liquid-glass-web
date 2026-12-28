import { useRef } from "react";
import { registerComponent } from "../utils/register-component.util";
import { useToolbarGlyph } from "./hooks/use-toolbar-glyph";
import type { IToolbarViewView } from "./interface";

const ToolbarSlotBase = ({ part, ...slot }: IToolbarViewView) => {
  const element = useRef<HTMLDivElement>(null);
  useToolbarGlyph(element, slot, part.id);

  return (
    <div
      ref={element}
      inert={slot.leaving}
      data-toolbar-view=""
      className="absolute inset-y-0 left-0 grid place-items-center"
    >
      {part.content}
    </div>
  );
};

const ToolbarSlot = registerComponent("ToolbarSlot", ToolbarSlotBase);

export { ToolbarSlot };
