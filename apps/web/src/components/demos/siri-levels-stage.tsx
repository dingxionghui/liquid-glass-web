import { useInView } from "motion/react";
import { useRef, useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { SIRI_DEMO_VOICES } from "@/constants/components/siri-demo.const";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { Siri } from "@liquid-glass/react/siri";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiriLevelsStageBase = () => {
  const [style, setStyle] = useState("talk");
  const [open, setOpen] = useState(true);
  const scheme = useDemoScheme();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { amount: 0.6 });

  return (
    <div ref={stage} className="absolute inset-0">
      <Siri
        island={false}
        phase={open && seen ? "listening" : "idle"}
        onPhaseChange={() => setOpen(false)}
        voice={SIRI_DEMO_VOICES.find(({ id }) => id === style)?.voice}
      />
      <SegmentedControl
        aria-label="Voice"
        value={style}
        onValueChange={(next) => {
          setStyle(next);
          setOpen(true);
        }}
        colorScheme={scheme}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
      >
        {SIRI_DEMO_VOICES.map(({ id, title }) => (
          <SegmentedControl.Item key={id} value={id}>
            {title}
          </SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </div>
  );
};

const SiriLevelsStage = registerComponent(
  "SiriLevelsStage",
  SiriLevelsStageBase,
);

export { SiriLevelsStage };
