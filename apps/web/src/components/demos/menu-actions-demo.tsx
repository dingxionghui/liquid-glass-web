import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MenuActionsStage } from "./menu-actions-stage";

const MenuActionsDemoBase = () => {
  return (
    <Demo className="pb-14">
      <MenuActionsStage />
    </Demo>
  );
};

const MenuActionsDemo = registerComponent(
  "MenuActionsDemo",
  MenuActionsDemoBase,
);

export { MenuActionsDemo };
