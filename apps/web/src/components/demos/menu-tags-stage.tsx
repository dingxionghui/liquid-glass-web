import { Folder } from "lucide-react";
import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { Menu } from "@liquid-glass/react/menu";
import { DEMOS_MENU_TAGS } from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MenuTagsStageBase = () => {
  const [tag, setTag] = useState("Blue");
  const scheme = useDemoScheme();
  const tint = DEMOS_MENU_TAGS.find(({ title }) => title === tag)?.tint;

  return (
    <Menu colorScheme={scheme}>
      <Menu.Trigger
        glass
        openOnPress
        aria-label={`Folder colour, ${tag}`}
        className="grid size-14 place-items-center"
      >
        <Folder className="size-6" color={tint} fill={tint} />
      </Menu.Trigger>
      <Menu.Content alignment="center">
        <Menu.Picker
          variant="palette"
          selection="fill"
          value={tag}
          onValueChange={setTag}
        >
          {DEMOS_MENU_TAGS.map(({ title, tint }) => (
            <Menu.Item key={title} id={title}>
              <Menu.Item.Icon name="circle" tint={tint} />
              <Menu.Item.Title>{title}</Menu.Item.Title>
            </Menu.Item>
          ))}
        </Menu.Picker>
      </Menu.Content>
    </Menu>
  );
};

const MenuTagsStage = registerComponent("MenuTagsStage", MenuTagsStageBase);

export { MenuTagsStage };
