import { registerComponent } from "../utils/register-component.util";
import type { IToolbarSizer } from "./interface";
import { ToolbarFace } from "./toolbar-face";

const ToolbarSizerBase = ({ ref, parts }: IToolbarSizer) => {
  return (
    <div
      ref={ref}
      inert
      aria-hidden="true"
      data-glass-ignore=""
      className="pointer-events-none invisible absolute top-0 left-0 flex w-max"
    >
      {parts.map(({ id, icon, label }) => (
        <span key={id} data-toolbar-size={id} className="flex shrink-0">
          <ToolbarFace icon={icon} label={label} />
        </span>
      ))}
    </div>
  );
};

const ToolbarSizer = registerComponent("ToolbarSizer", ToolbarSizerBase);

export { ToolbarSizer };
