<script lang="ts">
  import clsx from "clsx";
  import { getContext } from "svelte";
  import type { Step } from "./types.js";

  const stepper = getContext<{
    steps: Step[];
    currentStep: () => number;
    goToStep: (index: number) => void;
    goToPrevStep: () => void;
    goToNextStep: () => void;
  }>('stepper');
</script>

<div class="
  mt-6 flex justify-center gap-2
  lg:hidden
">
  {#each stepper.steps as _, index}
    <button
      onclick={() => stepper.goToStep(index)}
      class={clsx(
        "size-2.5 rounded-full transition-colors",
        stepper.currentStep() === index ? "bg-primary" : `
          bg-muted
          hover:bg-primary/50
        `
      )}
      aria-label="Go to step {index + 1}"
      aria-current={stepper.currentStep() === index ? "step" : undefined}></button>
  {/each}
</div>