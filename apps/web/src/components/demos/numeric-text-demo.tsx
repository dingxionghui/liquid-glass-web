import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { NumericTextStage } from "./numeric-text-stage";

const NumericTextDemoBase = () => {
  return (
    <Demo plain className="h-[24rem] flex-col px-6 pt-4 pb-7">
      <NumericTextStage />
    </Demo>
  );
};

const NumericTextDemo = registerComponent(
  "NumericTextDemo",
  NumericTextDemoBase,
);

export { NumericTextDemo };
