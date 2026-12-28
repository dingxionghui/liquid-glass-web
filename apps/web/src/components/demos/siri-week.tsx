import { SIRI_DEMO_WEEK } from "@/constants/components/siri-demo.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const SiriWeekBase = () => {
  return (
    <>
      <p className="m-0 text-[17px] leading-[1.35] tracking-[-0.02em] text-pretty">
        Sunny today, with a high of 75°. Take an umbrella on Wednesday.
      </p>
      <ul className="m-0 mt-5 flex list-none justify-between p-0">
        {SIRI_DEMO_WEEK.map(({ day, sky: Sky, high, low }) => (
          <li
            key={day}
            className="m-0 flex flex-col items-center gap-2 p-0 text-[13px] tabular-nums"
          >
            <span className="text-white/60">{day}</span>
            <Sky aria-hidden="true" className="size-5" strokeWidth={1.75} />
            <span className="font-medium">{high}°</span>
            <span className="-mt-1.5 text-white/60">{low}°</span>
          </li>
        ))}
      </ul>
    </>
  );
};

const SiriWeek = registerComponent("SiriWeek", SiriWeekBase);

export { SiriWeek };
