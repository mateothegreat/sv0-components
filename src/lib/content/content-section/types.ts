/** Layout variant. `split` pairs the parts side by side or in rows; `stacked` keeps them in one column. */
export type ContentSectionVariant = "split" | "stacked";

/** `horizontal` lays out columns side by side; `vertical` lays out rows top to bottom. */
export type ContentSectionOrientation = "horizontal" | "vertical";

/** Number of columns (horizontal) or rows (vertical). Clamped to 1–6. */
export const clampCount = (count: number): number => Math.min(6, Math.max(1, Math.round(count)));
