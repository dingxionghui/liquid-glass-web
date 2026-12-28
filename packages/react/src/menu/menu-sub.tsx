import { registerComponent } from "../utils/register-component.util";
import type { TMenuSub } from "./interface";

const MenuSubBase = (_props: TMenuSub) => null;

const MenuSub = registerComponent("Menu.Sub", MenuSubBase);

export { MenuSub };
