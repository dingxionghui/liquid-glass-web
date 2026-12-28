import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { TabBarLabelsStage } from "./tab-bar-labels-stage";

const TabBarLabelsDemoBase = () => {
  return (
    <Demo className="h-48">
      <TabBarLabelsStage />
    </Demo>
  );
};

const TabBarLabelsDemo = registerComponent(
  "TabBarLabelsDemo",
  TabBarLabelsDemoBase,
);

export { TabBarLabelsDemo };
