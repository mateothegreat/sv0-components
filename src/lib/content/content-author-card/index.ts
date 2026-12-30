import Action from "./action.svelte";
import Avatar from "./avatar.svelte";
import Bio from "./bio.svelte";
import Details from "./details.svelte";
import Link from "./link.svelte";
import Links from "./links.svelte";
import Name from "./name.svelte";
import Root from "./root.svelte";

/** Author card. `Root` holds `Avatar`, `Details` (with `Name`, `Bio`, `Links`) and `Action`. */
export const ContentAuthorCard = {
  Root,
  Avatar,
  Details,
  Name,
  Bio,
  Links,
  Link,
  Action
};
