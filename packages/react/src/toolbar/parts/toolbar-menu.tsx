import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarMenu } from "../interface";

const ToolbarMenuBase = (_props: IToolbarMenu) => {
  return null;
};

const ToolbarMenu = registerComponent("Toolbar.Menu", ToolbarMenuBase);

export { ToolbarMenu };
