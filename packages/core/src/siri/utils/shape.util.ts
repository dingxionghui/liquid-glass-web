import {
  SIRI_CARD,
  SIRI_DROPLET,
  SIRI_HIDDEN,
  SIRI_IDLE,
  SIRI_LABEL_LEFT,
  SIRI_LABEL_RIGHT,
  SIRI_ORB,
  SIRI_PILL,
  SIRI_SHORT_CARD,
  SIRI_SIDE_INSET,
} from "../../constants/siri.const";
import type { ISiriOptions, ISiriShape, ISiriSizes } from "../interface";

function cardWidth(host: number, maxWidth: number) {
  return Math.max(Math.min(host - SIRI_SIDE_INSET * 2, maxWidth), 0);
}

function shapeFor(options: ISiriOptions, sizes: ISiriSizes): ISiriShape {
  const width = cardWidth(sizes.host, options.maxWidth);
  switch (options.phase) {
    case "listening":
      return options.island ? SIRI_ORB : SIRI_DROPLET;
    case "thinking":
      return options.labelled
        ? {
            ...SIRI_PILL,
            width: Math.min(
              SIRI_LABEL_LEFT + sizes.label + SIRI_LABEL_RIGHT,
              width,
            ),
          }
        : SIRI_PILL;
    case "answer":
      if (sizes.answer <= SIRI_SHORT_CARD) {
        const height = Math.max(sizes.answer, SIRI_PILL.height);
        return { ...SIRI_PILL, width, height, corner: height / 2 };
      }
      return {
        ...SIRI_CARD,
        width,
        height: sizes.answer,
      };
    default:
      return options.island ? SIRI_IDLE : SIRI_HIDDEN;
  }
}

export { cardWidth, shapeFor };
