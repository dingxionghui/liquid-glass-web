import { useState } from "react";
import { useDemoScheme } from "@/components/demo";
import { PLAYGROUND_BLUE } from "@/constants/components/playground.const";
import { Popover } from "@liquid-glass/react/popover";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundPublishBase = () => {
  const [open, setOpen] = useState(false);
  const scheme = useDemoScheme();
  return (
    <Popover open={open} onOpenChange={setOpen} colorScheme={scheme}>
      <Popover.Trigger
        tint={PLAYGROUND_BLUE}
        className="flex h-12 touch-none items-center px-6 text-[15px] font-medium text-white"
      >
        Publish
      </Popover.Trigger>
      <Popover.Content
        aria-label="Publish"
        className={cn(
          "w-68 p-5 text-center text-[15px]",
          scheme === "dark" ? "text-white" : "text-black",
        )}
      >
        <p className="text-[17px] font-semibold">Ready to publish?</p>
        <p className="mt-0.5 opacity-60">Anyone with the link can see it.</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{ backgroundColor: PLAYGROUND_BLUE }}
          className="mt-4 h-11 w-full rounded-full font-semibold text-white transition-opacity active:opacity-70"
        >
          Publish Now
        </button>
      </Popover.Content>
    </Popover>
  );
};

const PlaygroundPublish = registerComponent(
  "PlaygroundPublish",
  PlaygroundPublishBase,
);

export { PlaygroundPublish };
