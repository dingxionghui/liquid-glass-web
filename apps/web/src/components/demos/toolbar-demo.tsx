import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ToolbarStage } from "./toolbar-stage";

const ToolbarDemoBase = () => {
  return (
    <Demo plain className="mx-auto h-[38rem] max-w-[402px] rounded-[40px]">
      <ToolbarStage />
    </Demo>
  );
};

const ToolbarDemo = registerComponent("ToolbarDemo", ToolbarDemoBase);

export { ToolbarDemo };
