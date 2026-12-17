/** `layout-3` and `scene-3` both become `Layout 3`. */
export function layoutName(scene: string): string {
  return `Layout ${scene.replace(/^(layout|scene)-/, '')}`;
}
