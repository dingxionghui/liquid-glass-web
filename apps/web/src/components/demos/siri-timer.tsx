import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import xmark from "@/assets/symbols/playground/xmark.medium.svg?raw";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  SIRI_DEMO_PAUSE,
  SIRI_DEMO_PLAY,
  SIRI_DEMO_TIMER_MORPH,
  SIRI_DEMO_TIMER_SECONDS,
} from "@/constants/components/siri-demo.const";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ISiriTimer } from "./interface";
import { clockText } from "./utils/clock.util";

const SiriTimerBase = ({ running, onCancel }: ISiriTimer) => {
  const [left, setLeft] = useState(SIRI_DEMO_TIMER_SECONDS);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const ticking = running && !paused;
  const halves = paused ? SIRI_DEMO_PLAY : SIRI_DEMO_PAUSE;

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

  return (
    <div className="flex h-[82px] items-center gap-2 pr-6 pl-4 text-[#ff9230]">
      <button
        type="button"
        aria-label={paused ? "Resume" : "Pause"}
        onClick={() => setPaused(!paused)}
        className="grid size-[46px] shrink-0 place-items-center rounded-full bg-[#ff9230]/30 transition-[scale,background-color] active:scale-95 active:bg-[#ff9230]/40"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinejoin="round"
          className="size-5"
        >
          {halves.map((d, index) => (
            <motion.path
              key={index}
              initial={false}
              animate={{ d }}
              transition={reduced ? { duration: 0 } : SIRI_DEMO_TIMER_MORPH}
            />
          ))}
        </svg>
      </button>
      <button
        type="button"
        aria-label="Cancel timer"
        onClick={onCancel}
        className="grid size-[46px] shrink-0 place-items-center rounded-full bg-white/18 text-white transition-[scale,background-color] active:scale-95 active:bg-white/28"
      >
        <SfSymbol svg={xmark} className="text-[23px]" />
      </button>
      <div
        role="timer"
        className="ml-auto flex items-baseline gap-2 whitespace-nowrap"
      >
        <span className="text-[17px] font-medium tracking-[-0.02em]">
          Timer
        </span>
        <NumericText
          value={left}
          className="text-[45px] leading-none font-light tracking-[-0.05em] tabular-nums"
        >
          {clockText(left)}
        </NumericText>
      </div>
    </div>
  );
};

const SiriTimer = registerComponent("SiriTimer", SiriTimerBase);

export { SiriTimer };
