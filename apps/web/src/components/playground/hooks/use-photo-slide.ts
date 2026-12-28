import {
  animate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useRef, useState } from "react";
import {
  PLAYGROUND_PHOTO_SLIDE,
  PLAYGROUND_PHOTO_VIEWS,
} from "@/constants/components/playground.const";
import { turnView } from "../utils/playground.util";

function usePhotoSlide() {
  const view = useRef(0);
  const [sliding, setSliding] = useState(false);
  const reduced = useReducedMotion();
  const x = useMotionValue(PLAYGROUND_PHOTO_VIEWS[0].x);
  const y = useMotionValue(PLAYGROUND_PHOTO_VIEWS[0].y);
  const transform = useMotionTemplate`translate(${x}%, ${y}%)`;

  const turn = (by: number) => {
    const next = turnView(view.current, by);
    const to = PLAYGROUND_PHOTO_VIEWS[next];
    view.current = next;
    if (reduced) {
      x.jump(to.x);
      y.jump(to.y);
      return;
    }
    setSliding(true);
    void Promise.all([
      animate(x, to.x, PLAYGROUND_PHOTO_SLIDE),
      animate(y, to.y, PLAYGROUND_PHOTO_SLIDE),
    ]).then(() => {
      if (!x.isAnimating() && !y.isAnimating()) {
        setSliding(false);
      }
    });
  };

  return { sliding, transform, turn };
}

export { usePhotoSlide };
