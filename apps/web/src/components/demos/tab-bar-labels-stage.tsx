import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  DEMOS_CLOCK_TABS,
  DEMOS_TAB_CONTENT,
} from "@/constants/components/demos.const";
import { TabBar } from "@liquid-glass/react/tabs";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const TabBarLabelsStageBase = () => {
  const [tab, setTab] = useState("World Clock");
  const scheme = useDemoScheme();

  return (
    <div className="w-full max-w-[400px] px-5">
      <TabBar
        value={tab}
        onValueChange={setTab}
        colorScheme={scheme}
        contentColor={DEMOS_TAB_CONTENT[scheme]}
        showLabels
        aria-label="Clock"
      >
        {DEMOS_CLOCK_TABS.map(({ label, icon }) => (
          <TabBar.Item
            key={label}
            value={label}
            label={label}
            icon={<SfSymbol svg={icon} className="h-[26px] text-[23px]" />}
          />
        ))}
      </TabBar>
    </div>
  );
};

const TabBarLabelsStage = registerComponent(
  "TabBarLabelsStage",
  TabBarLabelsStageBase,
);

export { TabBarLabelsStage };
