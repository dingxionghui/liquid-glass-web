import { anchorOf } from "@liquid-glass/core/toolbar";
import { registerComponent } from "../utils/register-component.util";
import type { IToolbarBar } from "./interface";
import { ToolbarShell } from "./toolbar-shell";

const ToolbarBarBase = (props: IToolbarBar) => {
  const { controller, side } = props;
  const { layout } = controller.bars[side];
  const ordered = anchorOf(side) === "right" ? layout.toReversed() : layout;

  return ordered.map((shell) => (
    <ToolbarShell key={shell.index} {...props} shell={shell} />
  ));
};

const ToolbarBar = registerComponent("ToolbarBar", ToolbarBarBase);

export { ToolbarBar };
