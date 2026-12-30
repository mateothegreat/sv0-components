<script lang="ts">
  import { Button } from "@sv0/components/interactives/buttons/button";
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import { useWizard } from "./context";

  /**
   * Back and Next/Finish controls, plus the current validation error.
   */
  let {
    finishLabel = "Finish",
    nextLabel = "Next",
    ...rest
  }: WithOptionalClass & {
    /** Label for the last step's primary button. @default "Finish" */
    finishLabel?: string;
    /** Label for the primary button on other steps. @default "Next" */
    nextLabel?: string;
  } = $props();

  const wizard = useWizard();
  const built = $derived(usePropsBuilder(rest).withClassMerge("grid gap-3"));
</script>

<div class={built.class} {...built.rest()}>
  {#if wizard.error}
    <p role="alert" class="text-sm text-destructive">{wizard.error}</p>
  {/if}
  <div class="flex items-center justify-between gap-2">
    <Button intent="ghost" disabled={!wizard.canGoBack} onclick={() => wizard.back()}>Back</Button>
    <Button disabled={wizard.busy} onclick={() => wizard.next()}>
      {wizard.isLast ? finishLabel : nextLabel}
    </Button>
  </div>
</div>
