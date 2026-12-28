import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SiriAskStage } from "./siri-ask-stage";

const SiriAskDemoBase = () => {
  return (
    <Demo>
      <SiriAskStage />
    </Demo>
  );
};

const SiriAskDemo = registerComponent("SiriAskDemo", SiriAskDemoBase);

export { SiriAskDemo };
