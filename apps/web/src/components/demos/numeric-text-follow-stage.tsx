import { useState } from "react";
import { DEMOS_FOLLOWERS } from "@/constants/components/demos.const";
import { GlassView } from "@liquid-glass/react";
import { NumericText } from "@liquid-glass/react/numeric-text";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const NumericTextFollowStageBase = () => {
  const [following, setFollowing] = useState(false);
  const count = DEMOS_FOLLOWERS + Number(following);

  return (
    <div className="flex w-full max-w-[360px] items-center justify-between">
      <div data-glass-ignore="">
        <NumericText
          value={count}
          className="text-[34px] leading-10 font-semibold tracking-[-0.03em] tabular-nums"
        >
          {count.toLocaleString("en")}
        </NumericText>
        <p className="text-[15px] leading-5 text-muted-foreground">Followers</p>
      </div>
      <GlassView interactive className="text-[17px] font-medium">
        <button
          type="button"
          aria-pressed={following}
          onClick={() => setFollowing(!following)}
          className="grid h-12 w-36 touch-none place-items-center rounded-full"
        >
          <NumericText countsDown={!following}>
            {following ? "Following" : "Follow"}
          </NumericText>
        </button>
      </GlassView>
    </div>
  );
};

const NumericTextFollowStage = registerComponent(
  "NumericTextFollowStage",
  NumericTextFollowStageBase,
);

export { NumericTextFollowStage };
