import { motion } from "motion/react";
import { useId } from "react";
import chevronDown from "@/assets/symbols/playground/chevron.down.medium.svg?raw";
import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_ACCORDION_ANSWER,
  PLAYGROUND_ACCORDION_CHEVRON,
  PLAYGROUND_ACCORDION_FOLD,
  PLAYGROUND_ACCORDION_QUESTIONS,
  PLAYGROUND_FILL_CLASS,
} from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useAccordionFold } from "./hooks/use-accordion-fold";
import type { IAccordion } from "./interface";
import { PlaygroundColumn } from "./playground-column";

const PlaygroundAccordionBase = ({ children }: IAccordion) => {
  const { content, folding, open, room, settle, toggle } = useAccordionFold();
  const id = useId();
  return (
    <div
      data-glass-ignore={folding ? "" : undefined}
      style={{ minHeight: room }}
    >
      <div ref={content}>
        <PlaygroundColumn>
          <GlassView className="rounded-[28px] p-1.5">
            {PLAYGROUND_ACCORDION_QUESTIONS.map(([question, answer], index) => {
              const shown = open === index;
              return (
                <div
                  key={question}
                  className={cn(
                    "rounded-[22px] transition-colors duration-300",
                    shown && PLAYGROUND_FILL_CLASS,
                  )}
                >
                  <button
                    type="button"
                    id={`${id}-${index}`}
                    aria-expanded={shown}
                    aria-controls={`${id}-${index}-answer`}
                    onClick={() => toggle(index)}
                    className="flex h-11 w-full items-center justify-between rounded-[22px] px-3.5 text-left text-[15px] font-medium"
                  >
                    {question}
                    <motion.span
                      initial={false}
                      animate={{ rotate: shown ? 180 : 0 }}
                      transition={PLAYGROUND_ACCORDION_CHEVRON}
                      className="flex"
                    >
                      <SfSymbol
                        svg={chevronDown}
                        className="text-[11px] text-muted-foreground"
                      />
                    </motion.span>
                  </button>
                  <motion.div
                    id={`${id}-${index}-answer`}
                    role="region"
                    aria-labelledby={`${id}-${index}`}
                    initial={false}
                    animate={{ height: shown ? "auto" : 0 }}
                    transition={PLAYGROUND_ACCORDION_FOLD}
                    onAnimationComplete={settle}
                    inert={!shown}
                    className="overflow-hidden"
                  >
                    <motion.div
                      data-answer=""
                      variants={PLAYGROUND_ACCORDION_ANSWER}
                      initial={false}
                      animate={shown ? "shown" : "hidden"}
                      className="origin-top px-3.5 pb-3 text-[14px] leading-5 text-muted-foreground"
                    >
                      {answer}
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </GlassView>
          {children}
        </PlaygroundColumn>
      </div>
    </div>
  );
};

const PlaygroundAccordion = registerComponent(
  "PlaygroundAccordion",
  PlaygroundAccordionBase,
);

export { PlaygroundAccordion };
