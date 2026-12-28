import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarLabel } from "../interface";

const ToolbarLabelBase = (_props: IToolbarLabel) => {
  return null;
};

const ToolbarLabel = registerComponent("Toolbar.Label", ToolbarLabelBase);

export { ToolbarLabel };
