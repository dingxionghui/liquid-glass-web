import {
  NumericTextDemo,
  NumericTextFollowDemo,
  NumericTextPriceDemo,
  NumericTextTimerDemo,
  NumericTextWordsDemo,
} from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, PropList } from "@/components/prose";
import {
  NUMERIC_TEXT_PAGE_BUTTON_CODE,
  NUMERIC_TEXT_PAGE_CODE,
  NUMERIC_TEXT_PAGE_FORMAT_CODE,
  NUMERIC_TEXT_PAGE_PROPS,
  NUMERIC_TEXT_PAGE_TIMER_CODE,
  NUMERIC_TEXT_PAGE_WORDS_CODE,
} from "@/constants/components/numeric-text-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NumericTextPageBase = () => {
  return (
    <DocPage
      href="/docs/numeric-text"
      title="NumericText"
      lead="Numbers and words that roll from one value to the next."
    >
      <NumericTextDemo />
      <p>
        The start and end that both values share stay put or slide over. Every
        letter in between rolls, one after the other.
      </p>
      <CodeBlock code={NUMERIC_TEXT_PAGE_CODE} />

      <DocHeading id="words">Words</DocHeading>
      <NumericTextWordsDemo />
      <p>
        Without a <code>value</code>, text rolls up. Set <code>countsDown</code>{" "}
        to roll it down.
      </p>
      <CodeBlock code={NUMERIC_TEXT_PAGE_WORDS_CODE} />

      <DocHeading id="formatting">Formatting</DocHeading>
      <NumericTextPriceDemo />
      <p>
        Give <code>value</code> the plain number and format the text however you
        like. The class <code>tabular-nums</code> keeps digits the same width,
        so they hold still. Values that change mid-roll carry on from where they
        are.
      </p>
      <CodeBlock code={NUMERIC_TEXT_PAGE_FORMAT_CODE} />

      <DocHeading id="timers">Timers</DocHeading>
      <NumericTextTimerDemo />
      <p>
        As the seconds left shrink, the digits roll down. Only the ones that
        change move.
      </p>
      <CodeBlock code={NUMERIC_TEXT_PAGE_TIMER_CODE} />

      <DocHeading id="in-a-button">In a button</DocHeading>
      <NumericTextFollowDemo />
      <p>
        The letters both labels share stay, and the ending rolls in after them.
        Give the button a fixed width so it doesn’t jump.
      </p>
      <CodeBlock code={NUMERIC_TEXT_PAGE_BUTTON_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <PropList props={NUMERIC_TEXT_PAGE_PROPS} />
      <p>
        Every other prop goes to the <code>{"<span>"}</code>. With reduced
        motion on, the text just changes.
      </p>
    </DocPage>
  );
};

const NumericTextPage = registerComponent(
  "NumericTextPage",
  NumericTextPageBase,
);

export { NumericTextPage };
