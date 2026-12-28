import type {
  TToolbarPart,
  TToolbarPlacement,
  TToolbarSlotPart,
} from "./interface";

type TToolbarOwners = Map<string, Array<TToolbarPart>>;
type TToolbarPlacements = Map<TToolbarPlacement, TToolbarOwners>;

class ToolbarStore {
  version = 0;
  private readonly routes: Map<string, Map<TToolbarPlacement, TToolbarOwners>> =
    new Map();
  private readonly ghosts: Map<string, TToolbarSlotPart> = new Map();
  private readonly listeners: Set<() => void> = new Set();
  private pinned: TToolbarSlotPart | null = null;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly snapshot = () => this.version;

  pin(part: TToolbarSlotPart) {
    if (part !== this.pinned) {
      this.pinned = part;
      this.changed();
    }
  }

  set(
    route: string,
    placement: TToolbarPlacement,
    owner: string,
    parts: Array<TToolbarPart>,
  ) {
    const placements: TToolbarPlacements =
      this.routes.get(route) ?? new Map<TToolbarPlacement, TToolbarOwners>();
    const owners: TToolbarOwners =
      placements.get(placement) ?? new Map<string, Array<TToolbarPart>>();
    this.haunt(owners.get(owner));
    owners.set(owner, parts);
    placements.set(placement, owners);
    this.routes.set(route, placements);
    this.changed();
  }

  remove(route: string, placement: TToolbarPlacement, owner: string) {
    const placements = this.routes.get(route);
    const owners = placements?.get(placement);
    this.haunt(owners?.get(owner));
    owners?.delete(owner);
    if (owners?.size === 0) {
      placements?.delete(placement);
    }
    if (placements?.size === 0) {
      this.routes.delete(route);
    }
    this.changed();
  }

  partsOf(route: string, placement: TToolbarPlacement) {
    const owners = this.routes.get(route)?.get(placement);
    return [...(owners?.values() ?? [])].at(-1) ?? [];
  }

  partOf(id: string) {
    if (this.pinned?.id === id) {
      return this.pinned;
    }
    for (const placements of [...this.routes.values()].toReversed()) {
      for (const owners of placements.values()) {
        for (const parts of owners.values()) {
          const part = parts.find(
            (each) => each.kind !== "spacer" && each.id === id,
          );
          if (part && part.kind !== "spacer") {
            return part;
          }
        }
      }
    }
    return this.ghosts.get(id) ?? null;
  }

  sweep() {
    this.ghosts.clear();
  }

  private haunt(parts: Array<TToolbarPart> = []) {
    for (const part of parts) {
      if (part.kind !== "spacer") {
        this.ghosts.set(part.id, part);
      }
    }
  }

  private changed() {
    this.version++;
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export { ToolbarStore };
