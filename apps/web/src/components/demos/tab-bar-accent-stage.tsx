import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  DEMOS_MUSIC_TABS,
  DEMOS_MUSIC_TINT,
} from "@/constants/components/demos.const";
import { TabBar } from "@liquid-glass/react/tabs";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const TabBarAccentStageBase = () => {
  const [tab, setTab] = useState("Home");
  const scheme = useDemoScheme();

  return (
    <div className="w-full max-w-[400px] px-5">
      <TabBar
        value={tab}
        onValueChange={setTab}
        colorScheme={scheme}
        showLabels
        accentColor={DEMOS_MUSIC_TINT[scheme]}
        contentColor={scheme === "dark" ? "#fff" : "#000"}
        aria-label="Music"
      >
        {DEMOS_MUSIC_TABS.map(({ label, icon }) => (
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

const TabBarAccentStage = registerComponent(
  "TabBarAccentStage",
  TabBarAccentStageBase,
);

export { TabBarAccentStage };
