import { useLayoutEffect, useRef, useState } from "react";
import { reducedMotionQuery } from "@liquid-glass/core/utils/media-query";
import {
  SIRI_SHIMMER_FRAMES,
  SIRI_SHIMMER_MASK,
  SIRI_SHIMMER_TIMING,
} from "../constants/siri.const";
import { NumericText } from "../numeric-text";
import { registerComponent } from "../utils/register-component.util";
import type { ISiriLabel } from "./interface";

const SiriLabelBase = ({ text }: ISiriLabel) => {
  const shine = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState({ text, last: text ?? "", run: 0 });

  if (text !== shown.text) {
    setShown({
      text,
      last: text ?? shown.last,
      run: shown.text === undefined ? shown.run + 1 : shown.run,
    });
  }

  const active = text !== undefined;
  useLayoutEffect(() => {
    if (!active || reducedMotionQuery?.matches) {
      return;
    }
    const sweep = shine.current?.animate(
      SIRI_SHIMMER_FRAMES,
      SIRI_SHIMMER_TIMING,
    );
    return () => sweep?.cancel();
  }, [active]);

  return (
    <span
      ref={shine}
      className="inline-block py-1"
      style={{ maskImage: SIRI_SHIMMER_MASK, maskSize: "300% 100%" }}
    >
      <NumericText key={shown.run}>{shown.last}</NumericText>
    </span>
  );
};

const SiriLabel = registerComponent("SiriLabel", SiriLabelBase);

export { SiriLabel };
