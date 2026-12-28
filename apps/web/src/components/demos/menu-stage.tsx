import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { Menu } from "@liquid-glass/react/menu";
import {
  DEMOS_MENU_ORDERS,
  DEMOS_MENU_SORTS,
  DEMOS_MENU_VIEWS,
} from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MenuStageBase = () => {
  const [view, setView] = useState("list");
  const [sort, setSort] = useState("Title");
  const [order, setOrder] = useState("Ascending");
  const scheme = useDemoScheme();
  const Icon = view === "grid" ? LayoutGrid : List;

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress
        aria-label="View options"
        className="flex h-12 items-center gap-2 px-5 text-[15px] font-semibold"
      >
        <Icon className="size-5" />
        {sort}
      </Menu.Trigger>
      <Menu.Content alignment="center">
        <Menu.Picker value={view} onValueChange={setView}>
          {DEMOS_MENU_VIEWS.map(({ id, title }) => (
            <Menu.Item key={id} id={id}>
              <Menu.Item.Icon name={id} />
              <Menu.Item.Title>{title}</Menu.Item.Title>
            </Menu.Item>
          ))}
        </Menu.Picker>
        <Menu.Sub id="sort">
          <Menu.Item.Icon name="sort" />
          <Menu.Item.Title>Sort By</Menu.Item.Title>
          <Menu.Item.Subtitle>{sort}</Menu.Item.Subtitle>
          <Menu.Picker value={sort} onValueChange={setSort}>
            {DEMOS_MENU_SORTS.map((title) => (
              <Menu.Item key={title} id={title}>
                <Menu.Item.Title>{title}</Menu.Item.Title>
              </Menu.Item>
            ))}
          </Menu.Picker>
          <Menu.Sub id="order">
            <Menu.Item.Title>Order</Menu.Item.Title>
            <Menu.Picker value={order} onValueChange={setOrder}>
              {DEMOS_MENU_ORDERS.map((title) => (
                <Menu.Item key={title} id={title}>
                  <Menu.Item.Title>{title}</Menu.Item.Title>
                </Menu.Item>
              ))}
            </Menu.Picker>
          </Menu.Sub>
        </Menu.Sub>
      </Menu.Content>
    </Menu>
  );
};

const MenuStage = registerComponent("MenuStage", MenuStageBase);

export { MenuStage };
