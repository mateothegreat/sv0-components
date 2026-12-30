<script lang="ts">
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLInputAttributes, HTMLInputTypeAttribute } from "svelte/elements";
  import { styleSet } from "./styleset";
  import type { InputStyles } from "./types";

  let {
    value = $bindable(""),
    files = $bindable(),
    /** The native input element. Bind with `bind:ref` to focus or read it. */
    ref = $bindable(null),
    ...rest
  }: {
    disablePasswordAutofill?: boolean;
    /** The native input element. */
    ref?: HTMLInputElement | null;
  } & WithOptionalClass &
    Omit<InputStyles, "type"> &
    Omit<HTMLInputAttributes, "type"> &
    (
      | { type: "file"; files?: FileList }
      | { type?: Exclude<HTMLInputTypeAttribute, "file">; files?: undefined }
    ) = $props();

  const built = $derived(usePropsBuilder(rest));

  const style = $derived(
    styleSet(
      {
        type: built.type === "file" ? "file" : "input",
        disabled: built.disabled
      },
      built.class
    )
  );
</script>

{#if built.type === "file"}
  <input class={style} type="file" bind:this={ref} bind:value bind:files {...built.rest()} />
{:else}
  <input
    class={style}
    type={built.type}
    bind:this={ref}
    bind:value
    autocomplete={built.disablePasswordAutofill ? "off" : "on"}
    data-1p-ignore={built.disablePasswordAutofill ? "true" : undefined}
    data-lpignore={built.disablePasswordAutofill ? "true" : undefined}
    data-bwignore={built.disablePasswordAutofill ? "true" : undefined}
    {...built.rest()} />
{/if}
