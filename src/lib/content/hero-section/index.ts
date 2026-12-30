import Action from "./action.svelte";
import Actions from "./actions.svelte";
import Announcement from "./announcement.svelte";
import Content from "./content.svelte";
import Description from "./description.svelte";
import Media from "./media.svelte";
import Root from "./root.svelte";
import Title from "./title.svelte";

/** Hero section: `Content` holds `Announcement`, `Title`, `Description` and `Actions`; `Media` sits below. */
export const HeroSection = {
  Root,
  Content,
  Announcement,
  Title,
  Description,
  Actions,
  Action,
  Media
};
