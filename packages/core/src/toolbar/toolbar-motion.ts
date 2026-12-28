import {
  TOOLBAR_ABSORBED_SCALE,
  TOOLBAR_APPEAR_SCALE,
  TOOLBAR_BUD_HEIGHT,
  TOOLBAR_BUD_HEIGHT_DELAY,
  TOOLBAR_BUD_TRAVEL_DELAY,
  TOOLBAR_BUD_WIDTH,
  TOOLBAR_BUD_WIDTH_DELAY,
  TOOLBAR_DELAY,
  TOOLBAR_GEOMETRY,
  TOOLBAR_GLYPH_BLUR,
  TOOLBAR_GLYPH_SHARPEN,
  TOOLBAR_GLYPH_SHARPEN_DELAY,
  TOOLBAR_GOO_HOLD,
  TOOLBAR_GOO_IN,
  TOOLBAR_GOO_OUT,
  TOOLBAR_GOO_PEAK,
  TOOLBAR_GOO_REST,
  TOOLBAR_METRICS,
  TOOLBAR_KICK,
  TOOLBAR_KICK_FACTOR,
  TOOLBAR_KICK_RETURN,
  TOOLBAR_KICK_RETURN_DELAY,
  TOOLBAR_LAG,
  TOOLBAR_TRACKING,
} from "../constants/toolbar.const";
import type { TRgba } from "../interface";
import type { SpringSpec } from "../primitives/spring-spec";
import { parseRgba } from "../utils/color.util";
import { clamp01, lerp } from "../utils/math.util";
import type {
  IGlyph,
  IGlyphFrame,
  IGoal,
  IShell,
  IShellFrame,
  IShellLayout,
  IToolbarGroup,
  IToolbarMetrics,
  IToolbarSlot,
  TToolbarGroups,
  TToolbarMode,
  TToolbarSide,
} from "./interface";
import { Pulse } from "./pulse";
import { Track } from "./track";
import {
  anchorOf,
  edgeOf,
  groupsWidth,
  shellInset,
  shellWidth,
  slotLead,
} from "./utils/toolbar.util";

class ToolbarMotion {
  private readonly shells: Map<number, IShell> = new Map();
  private readonly kick = new Track(0, 0.05, 0.5);
  private readonly spacing = new Track(TOOLBAR_GOO_REST, 0.05, 0.5);
  private goals: Array<IGoal> = [];
  private hold = 0;
  private target = "";

  private readonly metrics: IToolbarMetrics;
  private readonly centred: boolean;

  constructor(side: TToolbarSide) {
    this.metrics = TOOLBAR_METRICS[edgeOf(side)];
    this.centred = anchorOf(side) === "center";
  }

  get goo() {
    return this.spacing.value;
  }

  get settled() {
    return (
      this.kick.settled &&
      this.spacing.settled &&
      [...this.shells.values()].every(
        (shell) =>
          shell.pulse.settled &&
          this.tracksOf(shell).every((track) => track.settled),
      )
    );
  }

  get layout(): Array<IShellLayout> {
    return [...this.shells.values()].map(({ index, leaving, glyphs }) => ({
      index,
      leaving,
      glyphs: [...glyphs.values()].map((glyph) => ({
        id: glyph.id,
        leaving: leaving || glyph.leaving,
      })),
    }));
  }

  set(groups: TToolbarGroups, mode: TToolbarMode) {
    const target = JSON.stringify(groups);
    if (target === this.target && mode !== "jump") {
      if (mode === "scrub") {
        this.goals = [];
      }
      return;
    }
    if (mode === "animate" && this.settled) {
      this.hold = TOOLBAR_LAG;
    }
    this.target = target;
    this.goals = [];
    const { metrics } = this;
    const origin = this.centred ? -groupsWidth(groups, metrics) / 2 : 0;
    const before = [...this.shells.values()].filter((s) => !s.leaving).length;
    let travel = 0;
    let buds = 0;
    let gooey = false;

    for (const [index, group] of groups.entries()) {
      const inset = origin + shellInset(groups, index, metrics);
      const width = shellWidth(group, metrics);
      const signature = JSON.stringify(group.slots.map(({ id }) => id));
      const known = this.shells.get(index);
      const budding = before > 0 && index >= before;
      const shell = known ?? this.createShell(index, inset, width);
      if (!known) {
        this.shells.set(index, shell);
        if (budding) {
          const host = shellWidth(groups[index - 1], metrics);
          const start =
            origin +
            shellInset(groups, index - 1, metrics) +
            (host - width) / 2;
          shell.inset.reset(start);
          shell.growX.reset(0);
          shell.growY.reset(0);
          travel += inset - start;
          buds++;
        } else {
          shell.presence.reset(0);
        }
      }
      if (known && (known.leaving || known.signature !== signature)) {
        shell.pulse.fire();
      }
      gooey ||= budding;
      shell.leaving = false;
      shell.signature = signature;
      this.aim(shell.width, width, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
      this.aim(
        shell.inset,
        inset,
        TOOLBAR_GEOMETRY,
        budding ? TOOLBAR_BUD_TRAVEL_DELAY : TOOLBAR_DELAY,
      );
      this.aim(shell.growX, 1, TOOLBAR_BUD_WIDTH, TOOLBAR_BUD_WIDTH_DELAY);
      this.aim(shell.growY, 1, TOOLBAR_BUD_HEIGHT, TOOLBAR_BUD_HEIGHT_DELAY);
      this.aim(shell.presence, 1, TOOLBAR_GEOMETRY);
      this.setLook(shell, group, !known);
      this.setGlyphs(shell, group.slots);
    }

    for (const shell of this.shells.values()) {
      if (shell.index >= groups.length) {
        gooey ||= groups.length > 0 && !shell.leaving;
        this.dismiss(shell, groups, origin);
      }
    }

    if (buds > 0) {
      this.kick
        .to(travel / buds / TOOLBAR_KICK_FACTOR, TOOLBAR_KICK, TOOLBAR_DELAY)
        .then(0, TOOLBAR_KICK_RETURN, TOOLBAR_KICK_RETURN_DELAY);
    }
    if (gooey) {
      this.spacing
        .to(TOOLBAR_GOO_PEAK, TOOLBAR_GOO_IN)
        .then(TOOLBAR_GOO_REST, TOOLBAR_GOO_OUT, TOOLBAR_GOO_HOLD);
    }
    if (mode === "animate") {
      this.release(true);
    } else if (mode === "scrub") {
      this.scrub(0);
    } else {
      this.finish();
    }
  }

  scrub(progress: number) {
    for (const { track, from, value } of this.goals) {
      track.to(lerp(from, value, progress), TOOLBAR_TRACKING);
    }
  }

  release(delayed = false) {
    for (const { track, value, spec, delay } of this.goals) {
      if (track.goal !== value || !track.settled) {
        track.to(value, spec, delayed ? delay : 0);
      }
    }
  }

  finish() {
    for (const { track, value } of this.goals) {
      track.reset(value);
    }
    this.kick.reset(0);
    this.spacing.reset(TOOLBAR_GOO_REST);
    this.hold = 0;
    for (const shell of this.shells.values()) {
      shell.pulse.finish();
    }
  }

  advance(seconds: number) {
    const held = Math.min(this.hold, seconds);
    this.hold -= held;
    const left = seconds - held;
    if (left <= 0) {
      return;
    }
    this.kick.advance(left);
    this.spacing.advance(left);
    for (const shell of this.shells.values()) {
      shell.pulse.advance(left);
      for (const track of this.tracksOf(shell)) {
        track.advance(left);
      }
    }
  }

  prune() {
    let removed = false;
    for (const shell of this.shells.values()) {
      if (shell.leaving) {
        this.shells.delete(shell.index);
        removed = true;
        continue;
      }
      for (const glyph of shell.glyphs.values()) {
        if (glyph.leaving) {
          shell.glyphs.delete(glyph.id);
          removed = true;
        }
      }
    }
    return removed;
  }

  shellFrame(index: number): IShellFrame | null {
    const shell = this.shells.get(index);
    if (!shell) {
      return null;
    }
    const { height } = this.metrics;
    const width = Math.max(shell.width.value, height / 2);
    const [pulseX, pulseY] = shell.pulse.scale(width, height);
    const presence = clamp01(shell.presence.value);
    const appear = lerp(TOOLBAR_APPEAR_SCALE, 1, presence);
    return {
      width,
      center: shell.inset.value + width / 2 + this.kick.value,
      scaleX: Math.max(shell.growX.value, 0) * pulseX * appear,
      scaleY: Math.max(shell.growY.value, 0) * pulseY * appear,
      opacity: presence * clamp01(shell.glass.value),
      tint: this.tintOf(shell),
    };
  }

  glyphFrame(index: number, id: string): IGlyphFrame | null {
    const shell = this.shells.get(index);
    const glyph = shell?.glyphs.get(id);
    if (!shell || !glyph) {
      return null;
    }
    return {
      left: glyph.lead + glyph.place.value,
      width: glyph.width,
      opacity: clamp01(glyph.fade.value) * clamp01(shell.presence.value),
      blur: TOOLBAR_GLYPH_BLUR * clamp01(glyph.blur.value),
    };
  }

  private tintOf({ color, tint }: IShell): TRgba | null {
    const alpha = clamp01(tint.value);
    if (!color || alpha < 0.002) {
      return null;
    }
    return [color[0], color[1], color[2], color[3] * alpha];
  }

  private setLook(
    shell: IShell,
    { glass, tint }: IToolbarGroup,
    fresh: boolean,
  ) {
    const color = tint ? parseRgba(tint) : null;
    shell.color = color ?? shell.color;
    if (fresh) {
      shell.glass.reset(glass ? 1 : 0);
      shell.tint.reset(color ? 1 : 0);
    }
    this.aim(shell.glass, glass ? 1 : 0, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
    this.aim(shell.tint, color ? 1 : 0, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
  }

  private dismiss(shell: IShell, groups: TToolbarGroups, origin: number) {
    const { metrics } = this;
    const last = groups.length - 1;
    shell.leaving = true;
    if (last < 0) {
      this.aim(shell.presence, 0, TOOLBAR_GEOMETRY);
      return;
    }
    const hostInset = origin + shellInset(groups, last, metrics);
    const hostWidth = shellWidth(groups[last], metrics);
    const start = shell.inset.value;
    const covered =
      start >= hostInset &&
      start + shell.width.value <= hostInset + hostWidth + 1;
    const size = covered ? TOOLBAR_ABSORBED_SCALE : 0;
    if (!covered) {
      this.aim(
        shell.inset,
        hostInset + (hostWidth - shell.width.value) / 2,
        TOOLBAR_GEOMETRY,
        TOOLBAR_BUD_TRAVEL_DELAY,
      );
    }
    this.aim(shell.growX, size, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
    this.aim(shell.growY, size, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
    for (const glyph of shell.glyphs.values()) {
      this.hide(glyph);
    }
  }

  private setGlyphs(shell: IShell, slots: Array<IToolbarSlot>) {
    const wanted = new Set(slots.map(({ id }) => id));
    const appearing = shell.presence.value === 0;
    for (const [index, { id, width }] of slots.entries()) {
      const lead = slotLead(slots, index, this.metrics);
      const known = shell.glyphs.get(id);
      const glyph = known ?? this.createGlyph(id, lead, width, appearing);
      if (known && known.lead !== lead) {
        known.place.reset(known.lead + known.place.value - lead);
        known.lead = lead;
      }
      glyph.width = width;
      glyph.leaving = false;
      shell.glyphs.set(id, glyph);
      this.show(glyph);
    }
    for (const glyph of shell.glyphs.values()) {
      if (!wanted.has(glyph.id)) {
        this.hide(glyph);
      }
    }
  }

  private show({ place, fade, blur }: IGlyph) {
    const { aim } = this;
    aim(place, 0, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
    aim(fade, 1, TOOLBAR_GLYPH_SHARPEN, TOOLBAR_GLYPH_SHARPEN_DELAY);
    aim(blur, 0, TOOLBAR_GLYPH_SHARPEN, TOOLBAR_GLYPH_SHARPEN_DELAY);
  }

  private hide(glyph: IGlyph) {
    glyph.leaving = true;
    this.aim(glyph.blur, 1, TOOLBAR_GEOMETRY);
    this.aim(glyph.fade, 0, TOOLBAR_GEOMETRY, TOOLBAR_DELAY);
  }

  private readonly aim = (
    track: Track,
    value: number,
    spec: SpringSpec,
    delay = 0,
  ) => {
    this.goals.push({ track, from: track.value, value, spec, delay });
  };

  private tracksOf({ glyphs, ...shell }: IShell): Array<Track> {
    const tracks = [
      shell.width,
      shell.inset,
      shell.growX,
      shell.growY,
      shell.presence,
      shell.glass,
      shell.tint,
    ];
    for (const { place, fade, blur } of glyphs.values()) {
      tracks.push(place, fade, blur);
    }
    return tracks;
  }

  private createShell(index: number, inset: number, width: number): IShell {
    return {
      index,
      signature: "",
      leaving: false,
      color: null,
      width: new Track(width, 0.05, 0.5),
      inset: new Track(inset, 0.05, 0.5),
      growX: new Track(1),
      growY: new Track(1),
      presence: new Track(1),
      glass: new Track(1),
      tint: new Track(0),
      pulse: new Pulse(),
      glyphs: new Map(),
    };
  }

  private createGlyph(
    id: string,
    lead: number,
    width: number,
    sharp: boolean,
  ): IGlyph {
    return {
      id,
      lead,
      width,
      leaving: false,
      place: new Track(0, 0.05, 0.5),
      fade: new Track(sharp ? 1 : 0),
      blur: new Track(sharp ? 0 : 1),
    };
  }
}

export { ToolbarMotion };
