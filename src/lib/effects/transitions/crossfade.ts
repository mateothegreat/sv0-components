import { crossfade } from "./transitions";

const [outroFn, introFn] = crossfade({});
export const outro = outroFn!;
export const intro = introFn!;
