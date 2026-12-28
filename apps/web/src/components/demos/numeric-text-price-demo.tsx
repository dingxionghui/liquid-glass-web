import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { NumericTextPriceStage } from "./numeric-text-price-stage";

const NumericTextPriceDemoBase = () => {
  return (
    <Demo plain className="h-72 flex-col px-6 pt-4 pb-7">
      <NumericTextPriceStage />
    </Demo>
  );
};

const NumericTextPriceDemo = registerComponent(
  "NumericTextPriceDemo",
  NumericTextPriceDemoBase,
);

export { NumericTextPriceDemo };
