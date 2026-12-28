import type { IPropDefinition } from "@/components/prose/interface";

const NUMERIC_TEXT_PAGE_CODE = `import { NumericText } from '@liquid-glass/react/numeric-text';

<NumericText value={count}>{count}</NumericText>`;

const NUMERIC_TEXT_PAGE_WORDS_CODE = `<NumericText>{status}</NumericText>

<NumericText countsDown>{status}</NumericText>`;

const NUMERIC_TEXT_PAGE_FORMAT_CODE = `<NumericText value={total} className="tabular-nums">
  {total.toLocaleString('en', { style: 'currency', currency: 'USD' })}
</NumericText>`;

const NUMERIC_TEXT_PAGE_TIMER_CODE = `<NumericText value={seconds} className="tabular-nums">
  {clock(seconds)}
</NumericText>`;

const NUMERIC_TEXT_PAGE_BUTTON_CODE = `<button className="w-36" onClick={() => setFollowing(!following)}>
  <NumericText countsDown={!following}>
    {following ? 'Following' : 'Follow'}
  </NumericText>
</button>`;

const NUMERIC_TEXT_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "children",
    type: "string | number",
    description: "The text to show. It rolls whenever this changes.",
  },
  {
    name: "value",
    type: "number",
    description:
      "The number behind the text. It rolls up when this grows and down when it shrinks.",
  },
  {
    name: "countsDown",
    type: "boolean",
    default: "false",
    description: "Roll down, when there is no value to go by.",
  },
];

export {
  NUMERIC_TEXT_PAGE_BUTTON_CODE,
  NUMERIC_TEXT_PAGE_CODE,
  NUMERIC_TEXT_PAGE_FORMAT_CODE,
  NUMERIC_TEXT_PAGE_PROPS,
  NUMERIC_TEXT_PAGE_TIMER_CODE,
  NUMERIC_TEXT_PAGE_WORDS_CODE,
};
