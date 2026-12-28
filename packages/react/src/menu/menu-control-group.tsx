import { registerComponent } from "../utils/register-component.util";
import type { IMenuControlGroup } from "./interface";

const MenuControlGroupBase = (_props: IMenuControlGroup) => null;

const MenuControlGroup = registerComponent(
  "Menu.ControlGroup",
  MenuControlGroupBase,
);

export { MenuControlGroup };
