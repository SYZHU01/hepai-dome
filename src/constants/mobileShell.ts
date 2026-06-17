/** iPhone 15 Pro 逻辑视口（Safari CSS 像素，与真机页面一致） */
export const MOBILE_DEMO_VIEWPORT = {
  width: 393,
  height: 852,
} as const;

/** iPhone 15 Pro 屏体物理分辨率 @3x（1179 × 2556） */
export const MOBILE_DEMO_PHYSICAL = {
  width: 1179,
  height: 2556,
} as const;

/** 演示机框放大倍率：3x 录屏输出与屏体分辨率一致 */
export const MOBILE_DEMO_DISPLAY_SCALE = 3;
