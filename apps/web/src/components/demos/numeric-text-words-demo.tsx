import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { NumericTextWordsStage } from "./numeric-text-words-stage";

const NumericTextWordsDemoBase = () => {
  return (
    <Demo plain className="h-72 flex-col px-6 pt-4 pb-7">
      <NumericTextWordsStage />
    </Demo>
  );
};

const NumericTextWordsDemo = registerComponent(
  "NumericTextWordsDemo",
  NumericTextWordsDemoBase,
);

export { NumericTextWordsDemo };
