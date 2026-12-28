import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { DEMOS_GREETINGS } from "@/constants/components/demos.const";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { SegmentedControl } from "@liquid-glass/react/segmented";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NumericTextWordsStageBase = () => {
  const [language, setLanguage] = useState("English");
  const scheme = useDemoScheme();
  const greeting = DEMOS_GREETINGS.find((entry) => entry.title === language);

  return (
    <>
      <div
        aria-live="polite"
        data-glass-ignore=""
        className="flex flex-1 items-center"
      >
        <NumericText
          lang={greeting?.lang}
          className="text-[72px] leading-tight font-semibold tracking-[-0.04em]"
        >
          {greeting?.word ?? ""}
        </NumericText>
      </div>
      <SegmentedControl
        aria-label="Language"
        value={language}
        onValueChange={setLanguage}
        colorScheme={scheme}
        className="w-full max-w-[360px]"
      >
        {DEMOS_GREETINGS.map(({ title }) => (
          <SegmentedControl.Item key={title} value={title}>
            {title}
          </SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </>
  );
};

const NumericTextWordsStage = registerComponent(
  "NumericTextWordsStage",
  NumericTextWordsStageBase,
);

export { NumericTextWordsStage };
