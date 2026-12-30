<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { setArena } from "./context";
  import { ArenaManager } from "./manager.svelte";
  import { untrack } from "svelte";
  import type { ArenaHandler } from "./handler.svelte";
  import type { ModelOption } from "../model-picker/types";
  import type { ArenaRunner } from "./stream";

  /**
   * Side-by-side model comparison. Pass `handlers` (one per model, one or more) or a `manager` you
   * own. Children are the arena parts: Prompt, Grid, Votes.
   */
  let {
    handlers = $bindable([]),
    models = [],
    runnerFor,
    manager: managerProp,
    children,
    class: className
  }: WithChildren & WithOptionalClass & {
    /** Models to compare (bindable). Adding or removing a model through the arena updates this list. */
    handlers?: ArenaHandler[];
    /** Models a pane can switch to, shown in each pane's model picker. */
    models?: ModelOption[];
    /** Builds the runner for a model when a pane switches to it. */
    runnerFor?: (model: ModelOption) => ArenaRunner;
    /** An existing manager to share state with. */
    manager?: ArenaManager;
  } = $props();

  // The manager is created once per mount. Pass `manager` to control it from outside.
  // svelte-ignore state_referenced_locally
  const manager = managerProp ?? new ArenaManager(handlers);
  setArena(manager);

  // Models and runner factory for pane model pickers.
  $effect(() => {
    manager.models = models;
    manager.runnerFor = runnerFor;
  });

  // Removals and additions made through the manager are written back to the bound `handlers`.
  $effect(() => {
    if (managerProp) return;
    manager.onHandlersChange = (list) => {
      handlers = list;
    };
    return () => {
      manager.onHandlersChange = undefined;
    };
  });

  // Keep the manager in step with the `handlers` prop: models added here join (and run, if a round
  // has happened), and models removed here are dropped. Skipped when the manager is supplied.
  $effect(() => {
    if (managerProp) return;
    const wanted = handlers;
    untrack(() => {
      const ids = new Set(wanted.map((h) => h.id));
      for (const existing of manager.handlers) {
        if (!ids.has(existing.id)) manager.remove(existing.id);
      }
      for (const handler of wanted) {
        if (!manager.handlers.some((h) => h.id === handler.id)) manager.add(handler);
      }
    });
  });
</script>

<section data-slot="arena" class={cn("flex w-full flex-col gap-4 rounded-2xl border border-border bg-background p-4", className)}>
  {@render children()}
</section>
