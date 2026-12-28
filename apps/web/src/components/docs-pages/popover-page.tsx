import { PopoverDemo } from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  POPOVER_PAGE_CODE,
  POPOVER_PAGE_CONTENT_PROPS,
  POPOVER_PAGE_CONTROLLED_CODE,
  POPOVER_PAGE_PROPS,
  POPOVER_PAGE_TRIGGER_PROPS,
} from "@/constants/components/popover-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PopoverPageBase = () => {
  return (
    <DocPage
      href="/docs/popover"
      title="Popover"
      lead="A glass panel that springs out of its trigger, arrow and all."
    >
      <PopoverDemo />
      <p>
        It holds anything you put in it. A press outside or Escape closes it,
        and focus goes back to the trigger.
      </p>
      <CodeBlock code={POPOVER_PAGE_CODE} />

      <DocHeading id="controlled">Holding the state</DocHeading>
      <CodeBlock code={POPOVER_PAGE_CONTROLLED_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <h3>Popover</h3>
      <PropList props={POPOVER_PAGE_PROPS} />
      <h3>Popover.Trigger</h3>
      <PropList props={POPOVER_PAGE_TRIGGER_PROPS} />
      <h3>Popover.Content</h3>
      <PropList props={POPOVER_PAGE_CONTENT_PROPS} />
    </DocPage>
  );
};

const PopoverPage = registerComponent("PopoverPage", PopoverPageBase);

export { PopoverPage };
