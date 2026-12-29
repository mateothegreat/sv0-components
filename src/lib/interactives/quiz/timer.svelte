<script lang="ts">
  import Clock from "../../icons/lucide/clock.svelte";
  import { cn } from "@sv0/components/utils/shadcn";

  let {
    timeLimit,
    onTimeUp,
    class: className
  }: {
    timeLimit: number;
    onTimeUp: () => void;
    class?: string;
  } = $props();

  // Restarts from `timeLimit` when it changes; the interval below counts it down.
  let timeRemaining = $derived(timeLimit);

  $effect(() => {
    const timer = setInterval(() => {
      timeRemaining -= 1;
      if (timeRemaining <= 0) {
        onTimeUp();
        clearInterval(timer);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
</script>

<div class={cn("flex items-center gap-2", className)}>
  <Clock class="size-4" />
  <span
    class={`
      font-mono
      ${timeRemaining < 60 ? "text-red-600" : ""}
    `}>
    {formatTime(timeRemaining)}
  </span>
</div>
