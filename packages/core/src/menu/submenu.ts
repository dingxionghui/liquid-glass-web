import {
  MENU_SUBMENU_FACE_IN,
  MENU_SUBMENU_FACE_OUT,
  MENU_SUBMENU_FOLD,
  MENU_SUBMENU_UNFOLD,
} from "../constants/menu-submenu.const";
import { BlurTarget } from "../primitives/blur-target";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import { clamp01 } from "../utils/math.util";
import type { MenuList } from "./list";
import type { MenuRow } from "./menu-row";
import { MenuScene } from "./scene";
import { SurfaceState } from "./surface-state";

class Submenu {
  readonly rect = new RectF();
  readonly goal = new RectF();
  readonly shown = new RectF();
  readonly state = new SurfaceState();
  readonly scene = new MenuScene();
  readonly blurTarget = new BlurTarget();
  readonly detailTarget = new BlurTarget();
  scale = 1;
  opened = true;
  private readonly unfold = new Spring(0.0005, 0.005);
  private readonly face = new Spring(0.002, 0.02);

  constructor(
    public row: MenuRow,
    readonly parent: MenuList,
    readonly list: MenuList,
  ) {
    this.toggle(true);
  }

  get progress() {
    return this.unfold.value;
  }

  get form() {
    return clamp01(this.unfold.value);
  }

  get isSettled() {
    return this.unfold.isSettled && this.face.isSettled && this.list.isSettled;
  }

  get isGone() {
    return !this.opened && this.unfold.value < 0.002;
  }

  toggle(opened: boolean) {
    this.opened = opened;
    this.unfold.target(
      Number(opened),
      opened ? MENU_SUBMENU_UNFOLD : MENU_SUBMENU_FOLD,
    );
    this.face.target(
      Number(opened),
      opened ? MENU_SUBMENU_FACE_IN : MENU_SUBMENU_FACE_OUT,
    );
  }

  advance(seconds: number) {
    this.unfold.advance(seconds);
    this.face.advance(seconds);
    this.list.advance(seconds);
    this.list.turn(clamp01(this.face.value));
  }

  release(gl: WebGL2RenderingContext | null) {
    this.list.release(gl);
    if (gl) {
      this.blurTarget.release(gl);
      this.detailTarget.release(gl);
      this.scene.release(gl);
    } else {
      this.blurTarget.forget();
      this.detailTarget.forget();
      this.scene.forget();
    }
  }
}

export { Submenu };
