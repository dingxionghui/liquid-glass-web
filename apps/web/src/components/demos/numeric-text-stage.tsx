import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { DEMOS_FORECAST } from "@/constants/components/demos.const";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NumericTextStageBase = () => {
  const [day, setDay] = useState("Mon");
  const scheme = useDemoScheme();
  const index = DEMOS_FORECAST.findIndex((entry) => entry.day === day);
  const forecast = DEMOS_FORECAST[index];
  if (!forecast) {
    return null;
  }
  const { now, sky, high, low } = forecast;

  return (
    <>
      <div
        aria-live="polite"
        data-glass-ignore=""
        className="flex flex-1 flex-col items-center justify-center"
      >
        <NumericText
          value={now}
          className="pl-[0.34em] text-[112px] leading-none font-light tracking-[-0.05em] tabular-nums"
        >
          {`${now}°`}
        </NumericText>
        <NumericText
          value={index}
          className="mt-3 text-[22px] leading-7 font-medium tracking-[-0.015em]"
        >
          {sky}
        </NumericText>
        <div className="mt-1 flex gap-3 text-[17px] leading-6 text-muted-foreground tabular-nums">
          <NumericText value={high}>{`H:${high}°`}</NumericText>
          <NumericText value={low}>{`L:${low}°`}</NumericText>
        </div>
      </div>
      <SegmentedControl
        aria-label="Day"
        value={day}
        onValueChange={setDay}
        colorScheme={scheme}
        className="w-full max-w-[360px]"
      >
        {DEMOS_FORECAST.map((entry) => (
          <SegmentedControl.Item key={entry.day} value={entry.day}>
            {entry.day}
          </SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </>
  );
};

const NumericTextStage = registerComponent(
  "NumericTextStage",
  NumericTextStageBase,
);

export { NumericTextStage };
