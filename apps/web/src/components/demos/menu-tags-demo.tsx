import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { MenuTagsStage } from "./menu-tags-stage";

const MenuTagsDemoBase = () => {
  return (
    <Demo className="h-60">
      <MenuTagsStage />
    </Demo>
  );
};

const MenuTagsDemo = registerComponent("MenuTagsDemo", MenuTagsDemoBase);

export { MenuTagsDemo };
