import { SIRI_DEMO_SCRIPT } from "@/constants/components/siri-demo.const";
import { Siri } from "@liquid-glass/react/siri";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useSiriScript } from "./hooks/use-siri-script";
import { SiriWeek } from "./siri-week";

const SiriStageBase = () => {
  const { phase, label, onPhaseChange } = useSiriScript(SIRI_DEMO_SCRIPT);

  return (
    <Siri phase={phase} label={label} onPhaseChange={onPhaseChange}>
      <SiriWeek />
    </Siri>
  );
};

const SiriStage = registerComponent("SiriStage", SiriStageBase);

export { SiriStage };
