import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { SiriVoiceStage } from "./siri-voice-stage";

const SiriVoiceDemoBase = () => {
  return (
    <Demo>
      <SiriVoiceStage />
    </Demo>
  );
};

const SiriVoiceDemo = registerComponent("SiriVoiceDemo", SiriVoiceDemoBase);

export { SiriVoiceDemo };
