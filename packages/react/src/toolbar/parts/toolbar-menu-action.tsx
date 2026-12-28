import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarMenuAction } from "../interface";

const ToolbarMenuActionBase = (_props: IToolbarMenuAction) => {
  return null;
};

const ToolbarMenuAction = registerComponent(
  "Toolbar.MenuAction",
  ToolbarMenuActionBase,
);

export { ToolbarMenuAction };
