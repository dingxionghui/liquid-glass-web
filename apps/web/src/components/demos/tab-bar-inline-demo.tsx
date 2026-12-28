import { Demo } from "@/components/demo";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { TabBarInlineStage } from "./tab-bar-inline-stage";

const TabBarInlineDemoBase = () => {
  return (
    <Demo className="h-48">
      <TabBarInlineStage />
    </Demo>
  );
};

const TabBarInlineDemo = registerComponent(
  "TabBarInlineDemo",
  TabBarInlineDemoBase,
);

export { TabBarInlineDemo };
