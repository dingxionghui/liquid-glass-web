import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarButton } from "../interface";

const ToolbarButtonBase = (_props: IToolbarButton) => {
  return null;
};

const ToolbarButton = registerComponent("Toolbar.Button", ToolbarButtonBase);

export { ToolbarButton };
