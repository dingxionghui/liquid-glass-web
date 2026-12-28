import { useDemoScheme } from "@/components/demo";
import { DEMOS_POPOVER_DETAILS } from "@/constants/components/demos.const";
import { Popover } from "@liquid-glass/react/popover";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PopoverStageBase = () => {
  const scheme = useDemoScheme();
  return (
    <Popover colorScheme={scheme}>
      <Popover.Trigger className="flex h-12 items-center px-6 text-[15px] font-semibold">
        Info
      </Popover.Trigger>
      <Popover.Content
        aria-label="Photo info"
        className={cn(
          "w-64 px-5 py-4 text-[15px]",
          scheme === "dark" ? "text-white" : "text-black",
        )}
      >
        <p className="text-[17px] font-semibold">Cat in the grass</p>
        <p className="opacity-60">Saturday, 9:41</p>
        <dl className="mt-3 grid gap-1.5">
          {DEMOS_POPOVER_DETAILS.map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <dt className="opacity-60">{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Popover.Content>
    </Popover>
  );
};

const PopoverStage = registerComponent("PopoverStage", PopoverStageBase);

export { PopoverStage };
