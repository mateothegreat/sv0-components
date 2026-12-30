<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import type { TimelineState } from "./types";

  /**
   * One event. Its dot shows the state; the line to the next event is drawn by `Timeline.Items`.
   */
  let {
    title,
    detail,
    time,
    state = "complete",
    showLine = true,
    class: className
  }: {
    /** Event name, e.g. "Order placed". */
    title: string;
    /** Optional text under the title. */
    detail?: string;
    /** Time or date, shown on the right of the title. */
    time?: string;
    /** @default "complete" */
    state?: TimelineState;
    /** Draw the line from this dot down to the next item. Set false on the last item. @default true */
    showLine?: boolean;
  } & WithOptionalClass = $props();

  const dot = $derived(
    state === "current" ? "bg-primary" : state === "upcoming" ? "bg-muted-foreground/35" : "bg-foreground/75"
  );
</script>

<li data-slot="timeline-item" data-state={state} class={cn("relative pl-6", className)}>
  <span data-slot="timeline-dot" class={cn("absolute top-1.5 left-0 size-2.5 rounded-full", dot)} aria-hidden="true"></span>
  {#if showLine}
    <span data-slot="timeline-line" class="absolute top-5 -bottom-5 left-[5px] w-px bg-border" aria-hidden="true"></span>
  {/if}
  <div class="flex min-w-0 flex-col gap-1">
    <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <p class={cn("text-sm font-medium", state === "upcoming" && "font-normal text-muted-foreground")}>{title}</p>
      {#if time}<p class="text-xs text-muted-foreground">{time}</p>{/if}
    </div>
    {#if detail}
      <p class="text-sm leading-6 text-muted-foreground">{detail}</p>
    {/if}
  </div>
</li>
