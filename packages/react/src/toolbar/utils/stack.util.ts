import type { ReactNode } from "react";
import { flattenChildren, propsOf } from "../../utils/react.util";
import type { IStackRoute, IStackScreen } from "../interface";
import { StackScreen } from "../stack-screen";

function screensOf(children: ReactNode) {
  const screens = new Map<string, IStackScreen>();
  for (const child of flattenChildren(children)) {
    const screen = propsOf(child, StackScreen);
    if (screen) {
      screens.set(screen.name, screen);
    }
  }
  return screens;
}

function routesOf(
  path: Array<string>,
  screens: Map<string, IStackScreen>,
): Array<IStackRoute> {
  const routes: Array<IStackRoute> = [];
  for (const [depth, name] of path.entries()) {
    const screen = screens.get(name);
    if (screen) {
      const under = routes.at(-1)?.screen.options;
      routes.push({
        key: `${depth}:${name}`,
        back: routes.length > 0 ? (under?.headerBackTitle ?? "Back") : null,
        screen,
      });
    }
  }
  return routes;
}

export { routesOf, screensOf };
