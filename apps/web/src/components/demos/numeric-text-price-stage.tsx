import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import {
  DEMOS_PRICE,
  DEMOS_PRICE_MONTHLY,
  DEMOS_PRICE_TOTAL,
} from "@/constants/components/demos.const";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { Slider } from "@liquid-glass/react/slider";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NumericTextPriceStageBase = () => {
  const [total, setTotal] = useState(DEMOS_PRICE.initial);
  const scheme = useDemoScheme();
  const monthly = total / DEMOS_PRICE.months;

  return (
    <>
      <div
        data-glass-ignore=""
        className="flex flex-1 flex-col items-center justify-center"
      >
        <NumericText
          value={total}
          className="text-[72px] leading-tight font-semibold tracking-[-0.04em] tabular-nums"
        >
          {DEMOS_PRICE_TOTAL.format(total)}
        </NumericText>
        <NumericText
          value={monthly}
          className="text-[17px] leading-6 text-muted-foreground tabular-nums"
        >
          {`${DEMOS_PRICE_MONTHLY.format(monthly)} a month`}
        </NumericText>
      </div>
      <Slider
        aria-label="Amount"
        value={total}
        onValueChange={setTotal}
        min={DEMOS_PRICE.minimum}
        max={DEMOS_PRICE.maximum}
        step={DEMOS_PRICE.step}
        valueText={(value) => DEMOS_PRICE_TOTAL.format(value)}
        colorScheme={scheme}
        className="w-full max-w-[360px]"
      />
    </>
  );
};

const NumericTextPriceStage = registerComponent(
  "NumericTextPriceStage",
  NumericTextPriceStageBase,
);

export { NumericTextPriceStage };
