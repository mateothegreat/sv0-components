<script lang="ts">
  import { cn } from "../../utils";
  import { Select } from "../../forms/select/index";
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

  // A fixed 1.5rem height with no line-height of its own, so the chip stays inside the text line.
  const shell = "mx-0.5 inline-flex h-6 items-center gap-1.5 rounded-lg bg-foreground/[0.07] px-2 align-middle text-[0.95em] leading-none text-foreground";
  const button = "grid size-4 place-items-center rounded text-foreground/80 hover:bg-foreground/10 hover:text-foreground";
</script>

{#if spec.type === "select"}
  <span class={cn(shell, "relative", className)} data-variable={spec.name}>
    <Select.Root value={String(value)} onValueChange={(next) => next !== undefined && onchange?.(String(next))}>
      <Select.Trigger size="sm" intent="ghost" width="fit" aria-label={spec.name} class="h-6 gap-1 px-0 py-0 text-inherit">
        {#snippet children(current)}
          {(spec.options ?? []).find((option) => option.value === current)?.label ?? current ?? value}
        {/snippet}
      </Select.Trigger>
      <Select.Content size="sm">
        {#each spec.options ?? [] as option (option.value)}
          <Select.Item value={option.value}>{option.label ?? option.value}</Select.Item>
        {/each}
      </Select.Content>
    </Select.Root>
  </span>
{:else if spec.type === "number"}
  <span class={cn(shell, className)} data-variable={spec.name}>
    <button type="button" class={button} aria-label={`Decrease ${spec.name}`} onclick={() => onchange?.(stepNumber(spec, Number(value), -1))}>−</button>
    <span class="min-w-[2ch] text-center font-mono tabular-nums" aria-label={spec.name}>{value}</span>
    <button type="button" class={button} aria-label={`Increase ${spec.name}`} onclick={() => onchange?.(stepNumber(spec, Number(value), 1))}>+</button>
  </span>
{:else if spec.type === "file"}
  <span class={cn(shell, className)} data-variable={spec.name}>
    <svg class="size-4 shrink-0 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
    <Select.Root value={String(value)} onValueChange={(next) => next !== undefined && onchange?.(String(next))}>
      <Select.Trigger size="sm" intent="ghost" width="fit" aria-label={spec.name} class="h-6 gap-1 px-0 py-0 text-inherit">
        {#snippet children(current)}
          {current ?? value}
        {/snippet}
      </Select.Trigger>
      <Select.Content size="sm">
        {#each spec.files ?? [] as file (file)}
          <Select.Item value={file}>{file}</Select.Item>
        {/each}
      </Select.Content>
    </Select.Root>
    <button type="button" class={button} aria-label={`Upload ${spec.name}`} onclick={() => onupload?.(spec.name)}>
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
    </button>
  </span>
{:else}
  <span class={cn(shell, className)} data-variable={spec.name}>{value}</span>
{/if}
