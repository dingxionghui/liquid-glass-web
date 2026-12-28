import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiriPhraseBase = () => {
  return (
    <>
      <p className="m-0 text-[17px] leading-[1.35] tracking-[-0.02em]">
        “Good night” in French is
      </p>
      <p
        lang="fr"
        className="m-0 mt-2 text-[40px] leading-[1.1] font-medium tracking-[-0.035em]"
      >
        Bonne nuit
      </p>
    </>
  );
};

const SiriPhrase = registerComponent("SiriPhrase", SiriPhraseBase);

export { SiriPhrase };
