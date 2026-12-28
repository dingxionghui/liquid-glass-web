import { ToolbarDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocTable, PropList } from "@/components/prose";
import {
  TOOLBAR_PAGE_BOTTOM_CODE,
  TOOLBAR_PAGE_BUTTON_PROPS,
  TOOLBAR_PAGE_CODE,
  TOOLBAR_PAGE_PARTS_COLUMNS,
  TOOLBAR_PAGE_PARTS_ROWS,
  TOOLBAR_PAGE_PROPS,
} from "@/constants/components/toolbar-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const ToolbarPageBase = () => {
  return (
    <DocPage
      href="/docs/toolbar"
      title="Toolbar"
      lead="The iOS toolbar, with the API of Expo Router’s Stack.Toolbar. The bar stays while screens push, and its buttons flow into the next screen’s."
    >
      <ToolbarDemo />
      <p>
        Hold a button and the whole pill swells; slide off it to change your
        mind. Open a row, then go back with the button or drag the screen away.
      </p>
      <CodeBlock code={TOOLBAR_PAGE_CODE} />

      <DocHeading id="parts">Parts</DocHeading>
      <DocTable
        columns={TOOLBAR_PAGE_PARTS_COLUMNS}
        rows={TOOLBAR_PAGE_PARTS_ROWS}
      />

      <DocHeading id="bottom">At the bottom</DocHeading>
      <p>
        Icons side by side share a pill. Text, prominent buttons and anything
        past a spacer get their own.
      </p>
      <CodeBlock code={TOOLBAR_PAGE_BOTTOM_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <h3>Stack</h3>
      <PropList props={TOOLBAR_PAGE_PROPS} />
      <h3>Stack.Toolbar.Button</h3>
      <PropList props={TOOLBAR_PAGE_BUTTON_PROPS} />
    </DocPage>
  );
};

const ToolbarPage = registerComponent("ToolbarPage", ToolbarPageBase);

export { ToolbarPage };
