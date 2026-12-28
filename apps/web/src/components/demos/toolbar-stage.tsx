import { useState } from "react";
import search from "@/assets/symbols/toolbar/magnifyingglass.medium.svg?raw";
import plus from "@/assets/symbols/toolbar/plus.medium.svg?raw";
import type { TApp } from "@/components/app-list";
import { useDemoScheme } from "@/components/demo";
import { TOOLBAR_DEMO_LISTS } from "@/constants/components/toolbar-demo.const";
import { Stack } from "@liquid-glass/react/toolbar";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ToolbarApp } from "./toolbar-app";
import { ToolbarApps } from "./toolbar-apps";
import { ToolbarGlyph } from "./toolbar-glyph";
import { ToolbarHome } from "./toolbar-home";

const ToolbarStageBase = () => {
  const [path, setPath] = useState(["home"]);
  const [app, setApp] = useState<TApp>("Photos");
  const scheme = useDemoScheme();

  const open = (name: TApp) => {
    setApp(name);
    setPath([...path, "app"]);
  };
  const selected = path.at(-1) === "app" ? app : null;

  return (
    <div data-glass-ignore="" className="absolute inset-0 rounded-[inherit]">
      <Stack
        path={path}
        onPathChange={setPath}
        colorScheme={scheme}
        className="size-full rounded-[inherit] [--stack-screen:var(--surface)]"
      >
        <Stack.Screen name="home" options={{ title: "Home" }}>
          <ToolbarHome
            next={path[1]}
            selected={selected}
            onOpen={open}
            onLists={() => setPath([...path, "lists"])}
          />
        </Stack.Screen>
        <Stack.Screen name="lists" options={{ title: "Lists" }}>
          <Stack.Toolbar placement="right">
            <Stack.Toolbar.Button
              icon={<ToolbarGlyph svg={plus} />}
              accessibilityLabel="New list"
            />
            <Stack.Toolbar.Spacer />
            <Stack.Toolbar.Button
              icon={<ToolbarGlyph svg={search} />}
              accessibilityLabel="Search"
            />
          </Stack.Toolbar>
          <ul className="m-0 list-none p-0 pb-6">
            <ToolbarApps
              names={TOOLBAR_DEMO_LISTS}
              selected={selected}
              onSelect={open}
            />
          </ul>
        </Stack.Screen>
        <Stack.Screen name="app" options={{ title: app }}>
          <ToolbarApp name={app} onClose={() => setPath(path.slice(0, -1))} />
        </Stack.Screen>
      </Stack>
    </div>
  );
};

const ToolbarStage = registerComponent("ToolbarStage", ToolbarStageBase);

export { ToolbarStage };
