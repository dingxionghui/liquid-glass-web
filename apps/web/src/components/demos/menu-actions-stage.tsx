import { Ellipsis } from "lucide-react";
import { useDemoScheme } from "@/components/demo";
import { Menu } from "@liquid-glass/react/menu";
import { DEMOS_MENU_ACTIONS } from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MenuActionsStageBase = () => {
  const scheme = useDemoScheme();

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress
        aria-label="File actions"
        className="grid size-12 place-items-center"
      >
        <Ellipsis className="size-5" />
      </Menu.Trigger>
      <Menu.Content alignment="center">
        <Menu.ControlGroup>
          {DEMOS_MENU_ACTIONS.map(({ icon, title }) => (
            <Menu.Item key={icon} id={icon}>
              <Menu.Item.Icon name={icon} />
              <Menu.Item.Title>{title}</Menu.Item.Title>
            </Menu.Item>
          ))}
        </Menu.ControlGroup>
        <Menu.Item id="rename">
          <Menu.Item.Icon name="pencil" />
          <Menu.Item.Title>Rename</Menu.Item.Title>
        </Menu.Item>
        <Menu.Item id="delete" destructive>
          <Menu.Item.Icon name="trash" />
          <Menu.Item.Title>Delete</Menu.Item.Title>
        </Menu.Item>
      </Menu.Content>
    </Menu>
  );
};

const MenuActionsStage = registerComponent(
  "MenuActionsStage",
  MenuActionsStageBase,
);

export { MenuActionsStage };
