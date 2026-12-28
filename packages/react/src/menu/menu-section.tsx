import { registerComponent } from "../utils/register-component.util";
import type { TMenuSection } from "./interface";

const MenuSectionBase = (_props: TMenuSection) => null;

const MenuSection = registerComponent("Menu.Section", MenuSectionBase);

export { MenuSection };
