import { appGlyph } from "@/components/app-list";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IToolbarApps } from "./interface";
import { ToolbarRow } from "./toolbar-row";

const ToolbarAppsBase = ({ names, selected, onSelect }: IToolbarApps) => {
  return names.map((name) => (
    <ToolbarRow
      key={name}
      title={name}
      svg={appGlyph(name)}
      selected={selected === name}
      onSelect={() => onSelect(name)}
    />
  ));
};

const ToolbarApps = registerComponent("ToolbarApps", ToolbarAppsBase);

export { ToolbarApps };
