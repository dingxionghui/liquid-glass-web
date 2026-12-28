import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { NumericTextFollowStage } from "./numeric-text-follow-stage";

const NumericTextFollowDemoBase = () => {
  return (
    <Demo plain className="h-40 px-6">
      <NumericTextFollowStage />
    </Demo>
  );
};

const NumericTextFollowDemo = registerComponent(
  "NumericTextFollowDemo",
  NumericTextFollowDemoBase,
);

export { NumericTextFollowDemo };
