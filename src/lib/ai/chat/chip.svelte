<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { stepNumber } from "./template";
  import type { AIVariableSpec } from "./types";

  /**
   * Badge for one template variable. Its look and controls follow `spec.type`: text shows its
   * value, file lists the offered files and an upload button, select is a dropdown, number has
   * a stepper.
   */
  let {
    spec,
    value,
    onchange,
    onupload,
    class: className
  }: WithOptionalClass & {
    /** The variable declaration. */
    spec: AIVariableSpec;
    /** Current value, already resolved to a default when unset. */
    value: string | number;
    /** Called with the new value. */
    onchange?: (value: string | number) => void;
    /** Called with the variable name when the upload button is pressed (file variables). */
    onupload?: (name: string) => void;
  } = $props();

  const shell = "mx-0.5 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-[9px] py-px align-middle text-[0.95em] text-white";
  const button = "grid size-5 place-items-center rounded-md text-neutral-300 hover:bg-white/10 hover:text-white";
</script>

{#if spec.type === "select"}
  <span class={cn(shell, "relative", className)} data-variable={spec.name}>
    <select
      aria-label={spec.name}
      value={String(value)}
      onchange={(event) => onchange?.(event.currentTarget.value)}
      class="appearance-none bg-transparent pr-4 text-inherit outline-none">
      {#each spec.options ?? [] as option (option.value)}
        <option value={option.value} class="bg-neutral-900">{option.label ?? option.value}</option>
      {/each}
    </select>
    <svg class="pointer-events-none absolute right-2 size-3.5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
  </span>
{:else if spec.type === "number"}
  <span class={cn(shell, className)} data-variable={spec.name}>
    <button type="button" class={button} aria-label={`Decrease ${spec.name}`} onclick={() => onchange?.(stepNumber(spec, Number(value), -1))}>−</button>
    <span class="min-w-[2ch] text-center font-mono tabular-nums" aria-label={spec.name}>{value}</span>
    <button type="button" class={button} aria-label={`Increase ${spec.name}`} onclick={() => onchange?.(stepNumber(spec, Number(value), 1))}>+</button>
  </span>
{:else if spec.type === "file"}
  <span class={cn(shell, className)} data-variable={spec.name}>
    <svg class="size-4 shrink-0 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
    <select aria-label={spec.name} value={String(value)} onchange={(event) => onchange?.(event.currentTarget.value)} class="appearance-none bg-transparent outline-none">
      {#each spec.files ?? [] as file (file)}
        <option value={file} class="bg-neutral-900">{file}</option>
      {/each}
    </select>
    <button type="button" class={button} aria-label={`Upload ${spec.name}`} onclick={() => onupload?.(spec.name)}>
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
    </button>
  </span>
{:else}
  <span class={cn(shell, className)} data-variable={spec.name}>{value}</span>
{/if}
