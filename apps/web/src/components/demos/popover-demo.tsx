import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { PopoverStage } from "./popover-stage";

const PopoverDemoBase = () => {
  return (
    <Demo className="items-end pb-10">
      <PopoverStage />
    </Demo>
  );
};

const PopoverDemo = registerComponent("PopoverDemo", PopoverDemoBase);

export { PopoverDemo };
