<script lang="ts">
  import { usePropsBuilder, type WithChildren, type WithOptionalClass } from "@sv0/components/utils/props";
  import { setWizard } from "./context";
  import { WizardState } from "./state.svelte";
  import type { WizardOptions, WizardStep } from "./types";

  /**
   * Wizard container. Owns the shared `WizardState` and provides it to all parts.
   */
  type WizardProps = {
    /** Ordered steps. Each renders its own component. */
    steps: WizardStep[];
    /** Called when the last step validates. */
    onComplete?: WizardOptions["onComplete"];
  } & WithChildren &
    WithOptionalClass;

  let { steps, onComplete, children, ...rest }: WizardProps = $props();

  // The wizard is created once per mount; later changes to `steps` are not tracked by design.
  // svelte-ignore state_referenced_locally
  const wizard = setWizard(new WizardState(steps, { onComplete }));

  const built = $derived(usePropsBuilder(rest).withClassMerge("grid w-full gap-6"));
</script>

<div data-slot="wizard" class={built.class} {...built.rest()}>
  {@render children?.()}
</div>
