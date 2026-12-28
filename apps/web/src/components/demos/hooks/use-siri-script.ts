import { useEffect, useState } from "react";
import type { TSiriPhase } from "@liquid-glass/react/siri";
import type { ISiriDemoStep } from "../interface";

function useSiriScript(script: Array<ISiriDemoStep>) {
  const [index, setIndex] = useState(-1);
  const step = script[index];
  const lasts = step?.lasts;

  useEffect(() => {
    if (lasts === undefined) {
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), lasts);
    return () => clearTimeout(timer);
  }, [script, index, lasts]);

  return {
    phase: step?.phase ?? "idle",
    label: step?.label,
    onPhaseChange: (phase: TSiriPhase) =>
      setIndex(script.findIndex((entry) => entry.phase === phase)),
    restart: () => setIndex(0),
  } as const;
}

export { useSiriScript };
