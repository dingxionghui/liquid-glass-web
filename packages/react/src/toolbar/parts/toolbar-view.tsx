import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarView } from "../interface";

const ToolbarViewBase = (_props: IToolbarView) => {
  return null;
};

const ToolbarView = registerComponent("Toolbar.View", ToolbarViewBase);

export { ToolbarView };
