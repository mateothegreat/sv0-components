<script module lang="ts">
  /**
   * A single terminal line.
   * - `input` lines are typed out one character at a time (rendered with a `$` prompt).
   * - `output` lines appear after the previous line finishes.
   */
  export type TerminalLine = {
    /** `input` is typed out with a `$` prompt; `output` appears after the previous line. */
    type: "input" | "output";
    /** Text of the line. */
    text: string;
    /** Colour of the line. @default undefined */
    tone?: "success" | "muted";
  };
</script>

<script lang="ts">
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";

  /**
   * Props for the animated terminal.
   */
  type TerminalProps = {
    /** Commands (typed out) and output (shown at once). */
    lines: TerminalLine[];
    /** Window title. @default "zsh" */
    title?: string;
    /** Milliseconds per typed character. @default 32 */
    speed?: number;
    /** Milliseconds after each command. @default 450 */
    pause?: number;
    /** Start again after the last line. @default false */
    loop?: boolean;
    /**
     * Disable typing and show every line immediately.
     * Also applied automatically when the user prefers reduced motion.
     * @default true
     */
    animate?: boolean;
  } & WithOptionalClass &
    HTMLAttributes<HTMLDivElement>;

  let {
    lines,
    title = "zsh",
    speed = 32,
    pause = 450,
    loop = false,
    animate = true,
    ...rest
  }: TerminalProps = $props();

  const built = $derived(
    usePropsBuilder(rest).withClassMerge(
      "w-full max-w-xl overflow-hidden rounded-xl border border-zinc-200 bg-white font-mono text-sm text-zinc-800 shadow-2xl dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-200"
    )
  );

  /** Index of the line currently being typed or shown. */
  let shown = $state(0);
  /** Number of characters of the current input line revealed. */
  let chars = $state(0);

  const reduceMotion = $derived(
    typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const typing = $derived(animate && !reduceMotion);

  /** Lines that are rendered so far (current line included). */
  const visible = $derived(typing ? lines.slice(0, shown + 1) : lines);

  $effect(() => {
    if (!typing) return;

    if (shown >= lines.length) {
      if (!loop) return;
      const t = setTimeout(() => {
        shown = 0;
        chars = 0;
      }, 2600);
      return () => clearTimeout(t);
    }

    const line = lines[shown];

    if (line.type === "input" && chars < line.text.length) {
      const t = setTimeout(() => (chars += 1), speed);
      return () => clearTimeout(t);
    }

    const t = setTimeout(
      () => {
        shown += 1;
        chars = 0;
      },
      line.type === "input" ? pause : 120
    );
    return () => clearTimeout(t);
  });

  const toneClass = (tone: TerminalLine["tone"]) =>
    tone === "success"
      ? "text-green-600 dark:text-green-400"
      : tone === "muted"
        ? "text-zinc-500 dark:text-neutral-500"
        : "";
</script>

<div data-slot="terminal" class={built.class} {...built.rest()}>
  <div class="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 dark:border-white/10">
    <span class="size-3 rounded-full" style="background-color: #ff5f57" aria-hidden="true"></span>
    <span class="size-3 rounded-full" style="background-color: #febc2e" aria-hidden="true"></span>
    <span class="size-3 rounded-full" style="background-color: #28c840" aria-hidden="true"></span>
    <span class="ml-3 text-zinc-500 dark:text-neutral-500">{title}</span>
  </div>

  <div class="flex min-h-40 flex-col gap-1.5 p-4 whitespace-pre-wrap" role="log" aria-live="polite">
    {#each visible as line, i (i)}
      {#if !(typing && i === shown && line.type === "output")}
        <div class={["flex gap-2", toneClass(line.tone)]}>
          {#if line.type === "input"}
            <span class="text-zinc-400 select-none dark:text-neutral-500" aria-hidden="true">$</span>
          {/if}
          <span>{typing && i === shown && line.type === "input" ? line.text.slice(0, chars) : line.text}</span>
          {#if typing && i === shown}
            <span class="inline-block w-2 animate-pulse bg-zinc-700 dark:bg-neutral-300" aria-hidden="true">&nbsp;</span>
          {/if}
        </div>
      {/if}
    {/each}
  </div>
</div>
