import {
  TOOLBAR_GAP,
  TOOLBAR_METRICS,
  TOOLBAR_PULSE_POINTS,
  TOOLBAR_PULSE_SCALE,
  TOOLBAR_PULSE_WIDE_SCALE,
  TOOLBAR_TEXT_PAD,
} from "../../constants/toolbar.const";
import { lerp } from "../../utils/math.util";
import type {
  IToolbarGroup,
  IToolbarMetrics,
  IToolbarSlot,
  TToolbarAnchor,
  TToolbarEdge,
  TToolbarGroups,
  TToolbarSide,
} from "../interface";

function pulseReach(size: number) {
  const reach = Math.max(
    1 + TOOLBAR_PULSE_POINTS / Math.max(size, 1),
    TOOLBAR_PULSE_WIDE_SCALE,
  );
  return Math.sqrt(Math.min(reach, TOOLBAR_PULSE_SCALE));
}

function pulseStep(reach: number, progress: number) {
  return lerp(1 / reach, reach, progress);
}

function edgeOf(side: TToolbarSide): TToolbarEdge {
  return side === "leading" || side === "trailing" ? "top" : "bottom";
}

function anchorOf(side: TToolbarSide): TToolbarAnchor {
  if (side === "center") {
    return "center";
  }
  return side === "leading" || side === "start" ? "left" : "right";
}

function slotWidth(
  edge: TToolbarEdge,
  content: number,
  { alone, text }: { alone: boolean; text: boolean },
) {
  const { height, inset, pad } = TOOLBAR_METRICS[edge];
  const least = height - inset * 2;
  if (text) {
    const { inset: rim } = TOOLBAR_METRICS.top;
    return Math.max(content + TOOLBAR_TEXT_PAD + (rim - inset) * 2, least);
  }
  return alone ? least : Math.max(content + pad, least);
}

function shellWidth({ slots }: IToolbarGroup, { inset, gap }: IToolbarMetrics) {
  return slots.reduce(
    (sum, { width }) => sum + width,
    inset * 2 + gap * Math.max(slots.length - 1, 0),
  );
}

function slotLead(
  slots: Array<IToolbarSlot>,
  index: number,
  { inset, gap }: IToolbarMetrics,
) {
  return slots
    .slice(0, index)
    .reduce((sum, { width }) => sum + width + gap, inset);
}

function groupsWidth(groups: TToolbarGroups, metrics: IToolbarMetrics) {
  return groups.reduce(
    (sum, group) => sum + shellWidth(group, metrics) + TOOLBAR_GAP,
    groups.length > 0 ? -TOOLBAR_GAP : 0,
  );
}

function shellInset(
  groups: TToolbarGroups,
  index: number,
  metrics: IToolbarMetrics,
) {
  return groups
    .slice(0, index)
    .reduce((sum, group) => sum + shellWidth(group, metrics) + TOOLBAR_GAP, 0);
}

function barReach(groups: TToolbarGroups) {
  const metrics = TOOLBAR_METRICS.top;
  return metrics.margin + shellInset(groups, groups.length, metrics);
}

function outward(groups: TToolbarGroups, side: TToolbarSide) {
  return anchorOf(side) === "right" ? groups.toReversed() : groups;
}

function shellKey(side: TToolbarSide, index: number) {
  return `${side}:${index}`;
}

function glyphKey(side: TToolbarSide, index: number, id: string) {
  return `${side}:${index}:${id}`;
}

export {
  anchorOf,
  barReach,
  edgeOf,
  glyphKey,
  groupsWidth,
  outward,
  pulseReach,
  pulseStep,
  shellInset,
  shellKey,
  shellWidth,
  slotLead,
  slotWidth,
};
