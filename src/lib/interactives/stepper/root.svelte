<script lang="ts">
  import clsx from "clsx";
  import { onDestroy, setContext, type Snippet } from "svelte";
  import type { StepperProps } from "./types.js";

  let {
    steps,
    activeStep = 0,
    autoAdvance = true,
    autoAdvanceInterval = 5000,
    pauseOnHover = true,
    class: className,
    onStepChange,
    children
  }: StepperProps & {
    children?: Snippet;
  } = $props();

  // Follows the `activeStep` prop, and is overridden by navigation and auto-advance.
  let currentStep = $derived(activeStep);
  let isPaused = $state(false);
  let intervalId: number | undefined = $state();

  $effect(() => {
    onStepChange?.(currentStep);
  });

  const startAutoAdvance = () => {
    if (autoAdvance && !isPaused && steps.length > 1) {
      intervalId = window.setInterval(() => {
        currentStep = (currentStep + 1) % steps.length;
      }, autoAdvanceInterval);
    }
  };

  const stopAutoAdvance = () => {
    if (intervalId !== undefined) {
      clearInterval(intervalId);
      intervalId = undefined;
    }
  };

  $effect(() => {
    if (autoAdvance && !isPaused) {
      startAutoAdvance();
    } else {
      stopAutoAdvance();
    }

    return () => {
      stopAutoAdvance();
    };
  });

  const pauseAnimation = () => {
    if (pauseOnHover) {
      isPaused = true;
    }
  };

  const resumeAnimation = () => {
    if (pauseOnHover) {
      isPaused = false;
    }
  };

  const goToStep = (index: number) => {
    currentStep = index;
    if (autoAdvance) {
      isPaused = true;
      setTimeout(() => {
        isPaused = false;
      }, 1000);
    }
  };

  const goToPrevStep = () => {
    currentStep = (currentStep - 1 + steps.length) % steps.length;
    if (autoAdvance) {
      isPaused = true;
      setTimeout(() => {
        isPaused = false;
      }, 1000);
    }
  };

  const goToNextStep = () => {
    currentStep = (currentStep + 1) % steps.length;
    if (autoAdvance) {
      isPaused = true;
      setTimeout(() => {
        isPaused = false;
      }, 1000);
    }
  };

  // Provide context to child components
  const stepperContext = {
    get steps() {
      return steps;
    },
    currentStep: () => currentStep,
    goToStep,
    goToPrevStep,
    goToNextStep
  };

  setContext('stepper', stepperContext);

  onDestroy(() => {
    stopAutoAdvance();
  });
</script>

<section
  class={clsx("bg-background py-20", className)}
  aria-labelledby="stepper-title"
  onmouseenter={pauseAnimation}
  onmouseleave={resumeAnimation}
  onfocus={pauseAnimation}
  onblur={resumeAnimation}>
  <div class="
    container px-4
    md:px-6
  ">
    {@render children?.()}
  </div>
</section>
