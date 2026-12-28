import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { TabBarAccentStage } from "./tab-bar-accent-stage";

const TabBarAccentDemoBase = () => {
  return (
    <Demo plain className="h-40">
      <TabBarAccentStage />
    </Demo>
  );
};

const TabBarAccentDemo = registerComponent(
  "TabBarAccentDemo",
  TabBarAccentDemoBase,
);

export { TabBarAccentDemo };
