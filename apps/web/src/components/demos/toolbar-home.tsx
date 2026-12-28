import { useState } from "react";
import list from "@/assets/symbols/playground/list.bullet.svg?raw";
import letters from "@/assets/symbols/playground/textformat.svg?raw";
import ellipsis from "@/assets/symbols/toolbar/ellipsis.medium.svg?raw";
import plus from "@/assets/symbols/toolbar/plus.medium.svg?raw";
import {
  TOOLBAR_DEMO_HOME,
  TOOLBAR_DEMO_MORE,
} from "@/constants/components/toolbar-demo.const";
import { Stack } from "@liquid-glass/react/toolbar";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IToolbarHome } from "./interface";
import { ToolbarApps } from "./toolbar-apps";
import { ToolbarGlyph } from "./toolbar-glyph";
import { ToolbarRow } from "./toolbar-row";

const ToolbarHomeBase = ({ next, selected, onOpen, onLists }: IToolbarHome) => {
  const [added, setAdded] = useState(0);
  const [sorted, setSorted] = useState(false);
  const apps = [...TOOLBAR_DEMO_MORE.slice(0, added), ...TOOLBAR_DEMO_HOME];

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={<ToolbarGlyph svg={plus} />}
          accessibilityLabel="Add"
          disabled={added === TOOLBAR_DEMO_MORE.length}
          onPress={() => setAdded(added + 1)}
        />
        <Stack.Toolbar.Menu
          icon={<ToolbarGlyph svg={ellipsis} />}
          accessibilityLabel="Sort"
        >
          <Stack.Toolbar.MenuAction
            icon={<ToolbarGlyph svg={list} />}
            isOn={!sorted}
            onPress={() => setSorted(false)}
          >
            Recent
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon={<ToolbarGlyph svg={letters} />}
            isOn={sorted}
            onPress={() => setSorted(true)}
          >
            Name
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
      <ul className="m-0 list-none p-0 pb-6">
        <ToolbarRow
          title="Lists"
          svg={list}
          selected={next === "lists"}
          onSelect={onLists}
        />
        <ToolbarApps
          names={sorted ? apps.toSorted() : apps}
          selected={next === "app" ? selected : null}
          onSelect={onOpen}
        />
      </ul>
    </>
  );
};

const ToolbarHome = registerComponent("ToolbarHome", ToolbarHomeBase);

export { ToolbarHome };
