import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  DEMOS_FILES_TABS,
  DEMOS_TAB_CONTENT,
} from "@/constants/components/demos.const";
import { TabBar } from "@liquid-glass/react/tabs";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const TabBarInlineStageBase = () => {
  const [tab, setTab] = useState("Recents");
  const scheme = useDemoScheme();

  return (
    <div className="w-full max-w-[400px] px-5">
      <TabBar
        value={tab}
        onValueChange={setTab}
        colorScheme={scheme}
        contentColor={DEMOS_TAB_CONTENT[scheme]}
        aria-label="Files"
      >
        {DEMOS_FILES_TABS.map(({ label, icon }) => (
          <TabBar.Item
            key={label}
            value={label}
            label={label}
            icon={
              <span className="flex items-center gap-1.5 text-[13px] leading-5 font-semibold whitespace-nowrap">
                <SfSymbol svg={icon} className="text-[17px]" />
                {label}
              </span>
            }
          />
        ))}
      </TabBar>
    </div>
  );
};

const TabBarInlineStage = registerComponent(
  "TabBarInlineStage",
  TabBarInlineStageBase,
);

export { TabBarInlineStage };
