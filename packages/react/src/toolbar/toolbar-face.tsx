import { registerComponent } from "../utils/register-component.util";
import type { IToolbarFace } from "./interface";

const ToolbarFaceBase = ({ icon, label }: Omit<IToolbarFace, "badge">) => {
  return (
    icon ?? (
      <span className="text-[17px] leading-[22px] font-medium tracking-[-0.02em] whitespace-nowrap">
        {label}
      </span>
    )
  );
};

const ToolbarFace = registerComponent("ToolbarFace", ToolbarFaceBase);

export { ToolbarFace };
