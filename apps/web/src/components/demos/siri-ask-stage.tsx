import { useState } from "react";
import { SIRI_DEMO_QUESTIONS } from "@/constants/components/siri-demo.const";
import { GlassView } from "@liquid-glass/react";
import { Siri } from "@liquid-glass/react/siri";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useSiriScript } from "./hooks/use-siri-script";
import type { ISiriAsked, ISiriQuestion } from "./interface";
import { SiriPhrase } from "./siri-phrase";
import { SiriTimer } from "./siri-timer";
import { SiriWeek } from "./siri-week";

const SiriAskStageBase = () => {
  const [asked, setAsked] = useState<ISiriAsked>({
    topic: "weather",
    script: [],
    run: 0,
  });
  const [shown, setShown] = useState(asked);
  const { phase, label, onPhaseChange, restart } = useSiriScript(asked.script);

  if (phase === "thinking" && shown !== asked) {
    setShown(asked);
  }

  const ask = ({ topic, script }: ISiriQuestion) => {
    setAsked({ topic, script: [...script], run: asked.run + 1 });
    restart();
  };

  return (
    <>
      <Siri
        island={false}
        phase={phase}
        label={label}
        onPhaseChange={onPhaseChange}
        contentClassName={shown.topic === "timer" ? "p-0" : undefined}
      >
        {shown.topic === "weather" ? <SiriWeek /> : null}
        {shown.topic === "timer" ? (
          <SiriTimer
            key={shown.run}
            running={phase === "answer"}
            onCancel={() => onPhaseChange("idle")}
          />
        ) : null}
        {shown.topic === "translate" ? <SiriPhrase /> : null}
      </Siri>
      <div className="absolute bottom-6 flex gap-2.5">
        {SIRI_DEMO_QUESTIONS.map((question) => (
          <GlassView
            key={question.topic}
            interactive
            className="text-[15px] font-semibold"
          >
            <button
              type="button"
              onClick={() => ask(question)}
              className="grid h-11 touch-none place-items-center rounded-full px-5"
            >
              {question.title}
            </button>
          </GlassView>
        ))}
      </div>
    </>
  );
};

const SiriAskStage = registerComponent("SiriAskStage", SiriAskStageBase);

export { SiriAskStage };
