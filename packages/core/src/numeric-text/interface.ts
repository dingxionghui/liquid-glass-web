interface IPoint {
  x: number;
  y: number;
}

interface IGlyphBox extends IPoint {
  indent: number;
  height: number;
}

interface IInk {
  height: number;
  x: number;
  y: number;
}

interface ITextLayout {
  origin: IPoint;
  zoom: number;
  boxes: Array<IGlyphBox>;
}

interface IRollPose {
  y: number;
  scale: number;
  opacity: number;
  blur: number;
}

interface IRoll {
  side: number;
  start: number;
}

export {
  type IGlyphBox,
  type IInk,
  type IPoint,
  type IRoll,
  type IRollPose,
  type ITextLayout,
};
