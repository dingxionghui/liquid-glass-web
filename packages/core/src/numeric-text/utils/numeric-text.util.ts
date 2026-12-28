import {
  NUMERIC_TEXT_SPREAD,
  NUMERIC_TEXT_STEP,
} from "../../constants/numeric-text.const";

const ASCII = /^[\u0020-\u007e]*$/;

let segmenter: Intl.Segmenter | null = null;

function charactersOf(text: string) {
  if (ASCII.test(text)) {
    return text.split("");
  }
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

function keptEnds(before: Array<string>, after: Array<string>) {
  const shorter = Math.min(before.length, after.length);
  let head = 0;
  while (head < shorter && before[head] === after[head]) {
    head++;
  }
  let tail = 0;
  while (
    tail < shorter - head &&
    before[before.length - 1 - tail] === after[after.length - 1 - tail]
  ) {
    tail++;
  }
  return { head, tail };
}

function staggerOf(count: number) {
  return Math.min(
    NUMERIC_TEXT_STEP,
    NUMERIC_TEXT_SPREAD / Math.max(count - 1, 1),
  );
}

export { charactersOf, keptEnds, staggerOf };
