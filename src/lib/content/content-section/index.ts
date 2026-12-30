import Body from "./body.svelte";
import Media from "./media.svelte";
import Root from "./root.svelte";
import Title from "./title.svelte";

export { clampCount } from "./types";
export type { ContentSectionOrientation, ContentSectionVariant } from "./types";

/** Content section: `Title`, `Media` and `Body` laid out by `Root`. */
export const ContentSection = {
  Root,
  Title,
  Media,
  Body
};
