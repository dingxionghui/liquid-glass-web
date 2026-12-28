import { registerComponent } from "../utils/register-component.util";
import type { IMenuPicker } from "./interface";

const MenuPickerBase = (_props: IMenuPicker) => null;

const MenuPicker = registerComponent("Menu.Picker", MenuPickerBase);

export { MenuPicker };
