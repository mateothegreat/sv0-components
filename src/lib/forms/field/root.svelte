<script lang="ts">
  import {
    usePropsBuilder,
    type WithChildren,
    type WithOptionalClass
  } from "@sv0/components/utils/props";
  import type { HTMLFieldsetAttributes } from "svelte/elements";
  import { styleSet } from "./styleset";
  import type { FieldStyles } from "./types";

  let {
    ...rest
  }: {
    disabled?: boolean;
  } & WithChildren &
    WithOptionalClass &
    FieldStyles &
    HTMLFieldsetAttributes = $props();

  const built = $derived(usePropsBuilder(rest));

  const style = $derived(
    styleSet(
      {
        orientation: built.orientation,
        size: built.size,
        disabled: built.disabled
      },
      built.class
    )
  );
</script>

<div class={style}>
  {@render built.children?.()}
</div>
