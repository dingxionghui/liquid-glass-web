import { MenuActionsDemo, MenuDemo, MenuTagsDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocTable, PropList } from "@/components/prose";
import {
  MENU_PAGE_CODE,
  MENU_PAGE_CONTENT_PROPS,
  MENU_PAGE_CONTROLS_CODE,
  MENU_PAGE_GROUP_PROPS,
  MENU_PAGE_ICONS_CODE,
  MENU_PAGE_ITEM_PROPS,
  MENU_PAGE_ITEMS_ARRAY_CODE,
  MENU_PAGE_OPEN_FROM_CODE,
  MENU_PAGE_PARTS_COLUMNS,
  MENU_PAGE_PARTS_ROWS,
  MENU_PAGE_PICKER_CODE,
  MENU_PAGE_PICKER_PROPS,
  MENU_PAGE_PROPS,
  MENU_PAGE_SUBMENUS_CODE,
  MENU_PAGE_TRIGGER_PROPS,
} from "@/constants/components/menu-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const MenuPageBase = () => {
  return (
    <DocPage
      href="/docs/menu"
      title="Menu"
      lead="A glass menu that morphs out of its trigger and closes back into it."
    >
      <MenuDemo />
      <p>
        With a mouse, rows light up under the pointer and a click chooses. With
        a finger, press the trigger and drag across the rows, then let go on the
        one you want. Arrow keys move between rows and Escape closes it.
      </p>
      <CodeBlock code={MENU_PAGE_CODE} />

      <DocHeading id="parts">Parts</DocHeading>
      <DocTable columns={MENU_PAGE_PARTS_COLUMNS} rows={MENU_PAGE_PARTS_ROWS} />

      <DocHeading id="side-by-side">Side by side</DocHeading>
      <MenuActionsDemo />
      <p>
        <code>Menu.ControlGroup</code> sets its items next to each other, the
        way <code>ControlGroup</code> does in SwiftUI. Three fit across, icon
        over title, and any more carry on below as ordinary rows. The{" "}
        <code>compact</code> variant shows icons alone, four across, and{" "}
        <code>palette</code> spaces small icons evenly. The left and right arrow
        keys move along the group.
      </p>
      <CodeBlock code={MENU_PAGE_CONTROLS_CODE} />

      <DocHeading id="pickers">Pickers</DocHeading>
      <MenuTagsDemo />
      <p>
        <code>Menu.Picker</code> keeps one item chosen, by <code>id</code>. Its
        items are rows with a check mark, or a line of icons with{" "}
        <code>palette</code>, which has room for six. There, the chosen one sits
        on a plate, or fills in when <code>selection</code> is <code>fill</code>
        .
      </p>
      <CodeBlock code={MENU_PAGE_PICKER_CODE} />

      <DocHeading id="submenus">Submenus</DocHeading>
      <p>
        <code>Menu.Sub</code> is a row that opens rows of its own, in a second
        sheet of glass over the first. Tap it, or press and hold. Its title
        stays on top as a heading; tap that, or the menu behind, to go back. The
        right and left arrow keys open and close it, and submenus can hold more
        submenus.
      </p>
      <CodeBlock code={MENU_PAGE_SUBMENUS_CODE} />

      <DocHeading id="icons">Icons</DocHeading>
      <p>
        <code>Menu.Item.Icon</code> takes a built-in <code>name</code>, an SVG{" "}
        <code>path</code> on a 24-unit grid, or any element. A function child
        gets the row’s colour and whether it is checked, so a Lucide icon
        matches the text, and turns red with it on destructive rows.
      </p>
      <CodeBlock code={MENU_PAGE_ICONS_CODE} />
      <p>
        Built in: check, grid, list, plus, filter, ellipsis, trash, share,
        pencil, copy, heart, folder, sort, clock, circle, columns and minus.
        <code>tint</code> colours any of them.
      </p>

      <DocHeading id="items-array">An items array</DocHeading>
      <p>
        When the rows come from data, pass them to Menu.Content instead of
        children. Rows with <code>items</code> open a submenu, and{" "}
        <code>controls</code> go side by side.
      </p>
      <CodeBlock code={MENU_PAGE_ITEMS_ARRAY_CODE} />

      <DocHeading id="opening-from-code">Opening from code</DocHeading>
      <p>
        A ref on <code>Menu</code> gives <code>open()</code> and{" "}
        <code>close()</code>. <code>open</code> takes a rect in viewport pixels
        to grow from, such as where a long press landed; the trigger when left
        out.
      </p>
      <CodeBlock code={MENU_PAGE_OPEN_FROM_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <h3>Menu</h3>
      <PropList props={MENU_PAGE_PROPS} />
      <h3>Menu.Trigger</h3>
      <PropList props={MENU_PAGE_TRIGGER_PROPS} />
      <h3>Menu.Content</h3>
      <PropList props={MENU_PAGE_CONTENT_PROPS} />
      <h3>Menu.Item</h3>
      <PropList props={MENU_PAGE_ITEM_PROPS} />
      <h3>Menu.ControlGroup</h3>
      <PropList props={MENU_PAGE_GROUP_PROPS} />
      <h3>Menu.Picker</h3>
      <PropList props={MENU_PAGE_PICKER_PROPS} />
    </DocPage>
  );
};

const MenuPage = registerComponent("MenuPage", MenuPageBase);

export { MenuPage };
