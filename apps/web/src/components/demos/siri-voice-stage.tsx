import { useState } from "react";
import { GlassView } from "@liquid-glass/react";
import { Siri, useMicrophone } from "@liquid-glass/react/siri";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiriVoiceStageBase = () => {
  const microphone = useMicrophone();
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const listen = async (next: boolean) => {
    if (!next) {
      microphone.stop();
      setOpen(false);
      return;
    }
    setOpen(true);
    const heard = await microphone.start();
    setBlocked(!heard);
  };

  return (
    <>
      <Siri
        island={false}
        phase={open ? "listening" : "idle"}
        onPhaseChange={(phase) => void listen(phase === "listening")}
        voice={blocked ? undefined : microphone.read}
      />
      <GlassView
        interactive
        role="button"
        tabIndex={0}
        aria-pressed={open}
        onClick={() => void listen(!open)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            void listen(!open);
          }
        }}
        className="absolute bottom-6 grid h-12 w-32 cursor-pointer place-items-center text-[17px] font-semibold"
      >
        {open ? "Stop" : "Speak"}
      </GlassView>
    </>
  );
};

const SiriVoiceStage = registerComponent("SiriVoiceStage", SiriVoiceStageBase);

export { SiriVoiceStage };
