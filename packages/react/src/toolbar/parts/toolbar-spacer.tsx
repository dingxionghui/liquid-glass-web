import { registerComponent } from "../../utils/register-component.util";
import type { IToolbarSpacer } from "../interface";

const ToolbarSpacerBase = (_props: IToolbarSpacer) => {
  return null;
};

const ToolbarSpacer = registerComponent("Toolbar.Spacer", ToolbarSpacerBase);

export { ToolbarSpacer };
