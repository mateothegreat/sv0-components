<script lang="ts">
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import { useWizard } from "./context";

  /**
   * Renders the current step's component, with its title and description.
   */
  let { ...rest }: WithOptionalClass = $props();

  const wizard = useWizard();
  const built = $derived(usePropsBuilder(rest).withClassMerge("grid gap-4"));
  const Step = $derived(wizard.current.component);
</script>

<section class={built.class} aria-live="polite" {...built.rest()}>
  <div>
    <p class="text-sm text-muted-foreground">Step {wizard.index + 1} of {wizard.steps.length}</p>
    <h3 class="text-lg font-semibold">{wizard.current.title}</h3>
    {#if wizard.current.description}
      <p class="text-sm text-muted-foreground">{wizard.current.description}</p>
    {/if}
  </div>
  {#key wizard.current.id}
    <Step />
  {/key}
</section>
