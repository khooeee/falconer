/** One camera image, as RGBA bytes for a canvas. */
export interface Frame {
  width: number;
  height: number;
  pixels: Uint8ClampedArray<ArrayBuffer>;
}
