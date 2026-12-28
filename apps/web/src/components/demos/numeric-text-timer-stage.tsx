import { useEffect, useState } from "react";
import { DEMOS_TIMER_SECONDS } from "@/constants/components/demos.const";
import { GlassView } from "@liquid-glass/react";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { clockText } from "./utils/clock.util";

const NumericTextTimerStageBase = () => {
  const [left, setLeft] = useState(DEMOS_TIMER_SECONDS);
  const [running, setRunning] = useState(false);
  const done = left === 0;
  const ticking = running && !done;

  useEffect(() => {
    if (!ticking) {
      return;
    }
    const timer = window.setInterval(
      () => setLeft((seconds) => Math.max(seconds - 1, 0)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [ticking]);

  const press = () => {
    if (done) {
      setLeft(DEMOS_TIMER_SECONDS);
    }
    setRunning(!ticking);
  };

  return (
    <>
      <div
        role="timer"
        data-glass-ignore=""
        className="flex flex-1 items-center"
      >
        <NumericText
          value={left}
          className="text-[96px] leading-none font-light tracking-[-0.04em] tabular-nums"
        >
          {clockText(left)}
        </NumericText>
      </div>
      <GlassView interactive className="text-[17px] font-medium">
        <button
          type="button"
          onClick={press}
          className="grid h-12 w-32 touch-none place-items-center rounded-full"
        >
          <NumericText countsDown={!ticking}>
            {ticking ? "Pause" : done ? "Restart" : "Start"}
          </NumericText>
        </button>
      </GlassView>
    </>
  );
};

const NumericTextTimerStage = registerComponent(
  "NumericTextTimerStage",
  NumericTextTimerStageBase,
);

export { NumericTextTimerStage };
