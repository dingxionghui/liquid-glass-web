import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { NumericTextTimerStage } from "./numeric-text-timer-stage";

const NumericTextTimerDemoBase = () => {
  return (
    <Demo plain className="h-72 flex-col px-6 pt-4 pb-7">
      <NumericTextTimerStage />
    </Demo>
  );
};

const NumericTextTimerDemo = registerComponent(
  "NumericTextTimerDemo",
  NumericTextTimerDemoBase,
);

export { NumericTextTimerDemo };
