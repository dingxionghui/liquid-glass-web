import { registerComponent } from "../utils/register-component.util";
import type { IStackScreen } from "./interface";

const StackScreenBase = (_props: IStackScreen) => {
  return null;
};

const StackScreen = registerComponent("Stack.Screen", StackScreenBase);

export { StackScreen };
