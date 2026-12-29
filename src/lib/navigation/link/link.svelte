<script lang="ts">
  import { usePropsBuilder, type WithChildren } from "@sv0/components/utils/props";
  import type { Action } from "svelte/action";
  import { fromAction } from "svelte/attachments";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  type Props = {
    href?: string;
    attachment?: Action<HTMLAnchorElement, void>;
  } & WithChildren &
    HTMLAnchorAttributes;

  const { attachment, ...rest }: Props = $props();

  const builder = $derived(
    usePropsBuilder(rest).withClassMerge(
      "text-foreground hover:text-accent-foreground font-medium underline underline-offset-4"
    )
  );
</script>

<a {...rest} class={builder.class} {@attach attachment && fromAction(attachment)}>
  {@render builder.children?.()}
</a>
