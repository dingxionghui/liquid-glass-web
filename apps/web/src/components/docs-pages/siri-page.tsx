import {
  SiriAskDemo,
  SiriDemo,
  SiriLevelsDemo,
  SiriVoiceDemo,
} from "@/components/demos";
import { DocPage } from "@/components/doc-page";
import { CodeBlock, DocHeading, DocTable, PropList } from "@/components/prose";
import {
  SIRI_PAGE_CODE,
  SIRI_PAGE_LEVELS_CODE,
  SIRI_PAGE_PHASES_COLUMNS,
  SIRI_PAGE_PHASES_ROWS,
  SIRI_PAGE_PRETEND_CODE,
  SIRI_PAGE_PROPS,
  SIRI_PAGE_VOICE_CODE,
} from "@/constants/components/siri-page.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiriPageBase = () => {
  return (
    <DocPage
      href="/docs/siri"
      title="Siri"
      lead="The iOS 27 Siri: a dark glass orb that listens, thinks and answers."
    >
      <SiriDemo />
      <p>
        Tap the island. Pull the glass down to stretch it, or push it up to send
        it away.
      </p>
      <CodeBlock code={SIRI_PAGE_CODE} />
      <p>
        Put it in a positioned parent. It sits at the top and takes no space.
      </p>

      <DocHeading id="phases">Phases</DocHeading>
      <DocTable
        columns={SIRI_PAGE_PHASES_COLUMNS}
        rows={SIRI_PAGE_PHASES_ROWS}
      />

      <DocHeading id="your-voice">Your voice</DocHeading>
      <SiriVoiceDemo />
      <p>
        <code>useMicrophone</code> asks for the microphone when you call{" "}
        <code>start</code>. The sound never leaves the page.
      </p>
      <CodeBlock code={SIRI_PAGE_VOICE_CODE} />

      <DocHeading id="pretend-voice">A pretend voice</DocHeading>
      <SiriAskDemo />
      <p>
        No microphone here. Leave <code>voice</code> out and the orb acts as if
        someone is talking.
      </p>
      <CodeBlock code={SIRI_PAGE_PRETEND_CODE} />

      <DocHeading id="your-own-levels">Your own levels</DocHeading>
      <SiriLevelsDemo />
      <p>
        <code>voice</code> can be any function. <code>low</code> lifts the
        ribbon, <code>mid</code> spreads its colors and <code>high</code> makes
        it shiver.
      </p>
      <CodeBlock code={SIRI_PAGE_LEVELS_CODE} />

      <DocHeading id="props">Props</DocHeading>
      <PropList props={SIRI_PAGE_PROPS} />
    </DocPage>
  );
};

const SiriPage = registerComponent("SiriPage", SiriPageBase);

export { SiriPage };
