<script lang="ts">
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import { useWizard } from "./context";

  /**
   * Step indicators. Completed and next-reachable steps are clickable; later steps are disabled.
   */
  let { ...rest }: WithOptionalClass = $props();

  const wizard = useWizard();
  const built = $derived(usePropsBuilder(rest).withClassMerge("flex items-center gap-2"));
</script>

<nav aria-label="Wizard steps" class={built.class} {...built.rest()}>
  <ol class="flex w-full items-center gap-2">
    {#each wizard.steps as step, i (step.id)}
      <li class="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          class="flex min-w-0 items-center gap-2 text-left text-sm disabled:opacity-50"
          disabled={!wizard.isReachable(i) || i === wizard.index}
          aria-current={i === wizard.index ? "step" : undefined}
          onclick={() => wizard.goTo(i)}>
          <span
            class={[
              "grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
              i === wizard.index && "bg-foreground text-background",
              i !== wizard.index && wizard.isComplete(i) && "border-foreground",
              i !== wizard.index && !wizard.isComplete(i) && "text-muted-foreground"
            ]}>
            {#if wizard.isComplete(i) && i !== wizard.index}✓{:else}{i + 1}{/if}
          </span>
          <span class="truncate {i === wizard.index ? 'font-medium' : 'text-muted-foreground'}">{step.title}</span>
        </button>
        {#if i < wizard.steps.length - 1}
          <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>
