import { useState } from "react";
import heart from "@/assets/symbols/playground/heart.svg?raw";
import trash from "@/assets/symbols/playground/trash.svg?raw";
import gear from "@/assets/symbols/toolbar/gearshape.medium.svg?raw";
import plus from "@/assets/symbols/toolbar/plus.medium.svg?raw";
import share from "@/assets/symbols/toolbar/square.and.arrow.up.medium.svg?raw";
import { appGlyph } from "@/components/app-list";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { APP_LIST_APPS } from "@/constants/components/app-list.const";
import { Stack } from "@liquid-glass/react/toolbar";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IToolbarApp } from "./interface";
import { ToolbarGlyph } from "./toolbar-glyph";

const ToolbarAppBase = ({ name, onClose }: IToolbarApp) => {
  const [liked, setLiked] = useState(false);

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={plus} />}
          accessibilityLabel="Add to list"
        />
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={gear} />}
          accessibilityLabel="Settings"
        />
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={share} />}
          accessibilityLabel="Share"
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="bottom">
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={heart} />}
          accessibilityLabel="Favorite"
          selected={liked}
          onPress={() => setLiked(!liked)}
        />
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={trash} />}
          accessibilityLabel="Remove"
          onPress={onClose}
        />
        <Stack.Toolbar.Spacer />
        <Stack.Toolbar.Button variant="prominent" onPress={onClose}>
          Done
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <div className="flex flex-col items-center gap-5 px-10 pt-28 text-center">
        <SfSymbol svg={appGlyph(name)} className="text-[64px]" />
        <span className="text-[17px] tracking-[-0.02em] text-muted-foreground">
          {APP_LIST_APPS[name][1]}
        </span>
      </div>
    </>
  );
};

const ToolbarApp = registerComponent("ToolbarApp", ToolbarAppBase);

export { ToolbarApp };
