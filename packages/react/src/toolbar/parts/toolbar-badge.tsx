import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarBadge } from "../interface";

const ToolbarBadgeBase = (_props: IToolbarBadge) => {
  return null;
};

const ToolbarBadge = registerComponent("Toolbar.Badge", ToolbarBadgeBase);

export { ToolbarBadge };
