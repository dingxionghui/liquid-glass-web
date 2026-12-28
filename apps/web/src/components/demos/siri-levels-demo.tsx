import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SiriLevelsStage } from "./siri-levels-stage";

const SiriLevelsDemoBase = () => {
  return (
    <Demo>
      <SiriLevelsStage />
    </Demo>
  );
};

const SiriLevelsDemo = registerComponent("SiriLevelsDemo", SiriLevelsDemoBase);

export { SiriLevelsDemo };
