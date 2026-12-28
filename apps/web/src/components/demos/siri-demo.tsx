import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SiriStage } from "./siri-stage";

const SiriDemoBase = () => {
  return (
    <Demo className="h-[26rem]">
      <SiriStage />
    </Demo>
  );
};

const SiriDemo = registerComponent("SiriDemo", SiriDemoBase);

export { SiriDemo };
