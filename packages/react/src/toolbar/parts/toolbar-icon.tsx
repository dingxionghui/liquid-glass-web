import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarIcon } from "../interface";

const ToolbarIconBase = (_props: IToolbarIcon) => {
  return null;
};

const ToolbarIcon = registerComponent("Toolbar.Icon", ToolbarIconBase);

export { ToolbarIcon };
