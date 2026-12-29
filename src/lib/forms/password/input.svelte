<script lang="ts">
  import { Input } from "@sv0/components/forms/input";
  import { usePropsBuilder } from "@sv0/components/utils/props";
  import { usePassword } from "./state.svelte";
  import type { PasswordInputProps } from "./types";

  let {
    value = $bindable(""),
    disablePasswordAutofill = false,
    children,
    ...rest
  }: PasswordInputProps = $props();

  const built = $derived(usePropsBuilder(rest).withClassMerge("w-full gap-2 flex"));
  const ctx = usePassword();

  if (value) {
    ctx.state.value = value;
  }
</script>

<div class={built.class}>
  <Input
    bind:value={ctx.state.value}
    disabled={built.disabled}
    type={ctx.state.hidden ? "password" : "text"}
    autocomplete={disablePasswordAutofill ? "off" : "on"}
    data-1p-ignore={disablePasswordAutofill ? "true" : undefined}
    data-lpignore={disablePasswordAutofill ? "true" : undefined}
    data-bwignore={disablePasswordAutofill ? "true" : undefined}
    aria-invalid={ctx.valid()} />
  {@render children?.()}
</div>
