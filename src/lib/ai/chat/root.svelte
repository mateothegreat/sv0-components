<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import Chip from "./chip.svelte";
  import { parseTemplate, renderTemplate, valueOf } from "./template";
  import type { AIValues, AIVariableSpec } from "./types";

  /**
   * Saved prompt in the composer. The template's `{{name}}` placeholders are drawn as badges, each
   * styled by its variable type. The header shows the title and subtitle; the footer offers Save as
   * new template and Send.
   */
  let {
    title,
    subtitle,
    template,
    variables = [],
    values = $bindable({}),
    onValuesChange,
    onSend,
    onSaveAsNew,
    onUploadFile,
    class: className
  }: WithOptionalClass & {
    /** Heading, e.g. "Demo follow-up". */
    title?: string;
    /** Line under the heading, e.g. "Saved prompt · used 48 times". */
    subtitle?: string;
    /** Prompt text with `{{name}}` placeholders. */
    template: string;
    /** Declarations for every variable in the template. */
    variables?: AIVariableSpec[];
    /** Current values (bindable). */
    values?: AIValues;
    /** Called with the full values object after any change. */
    onValuesChange?: (values: AIValues) => void;
    /** Called with the rendered prompt text when Send is pressed. */
    onSend?: (text: string) => void;
    /** Called with the current values when Save as new template is pressed. */
    onSaveAsNew?: (values: AIValues) => void;
    /** Called with the variable name when a file variable's upload button is pressed. */
    onUploadFile?: (name: string) => void;
  } = $props();

  const segments = $derived(parseTemplate(template));
  const specOf = (name: string) => variables.find((v) => v.name === name);
  const rendered = $derived(renderTemplate(template, variables, values));
  const filled = $derived(
    segments.filter((s) => s.type === "variable").filter((s) => specOf(s.name) !== undefined).length
  );
  const total = $derived(segments.filter((s) => s.type === "variable").length);

  const change = (name: string, value: string | number) => {
    values = { ...values, [name]: value };
    onValuesChange?.(values);
  };
</script>

<div data-slot="ai-chat-input" class={cn("flex flex-col gap-4 rounded-2xl border border-white/10 bg-neutral-900 p-5", className)}>
  {#if title || subtitle}
    <header class="flex flex-col gap-1">
      {#if title}<h3 class="text-base font-medium text-white">{title}</h3>{/if}
      {#if subtitle}<p class="text-sm text-neutral-500">{subtitle}</p>{/if}
    </header>
  {/if}

  <div class="rounded-xl border border-white/5 bg-black/30 p-5">
    <p class="text-base leading-[2.1] text-neutral-300">
      {#each segments as segment, i (i)}
        {#if segment.type === "text"}{segment.text}{:else if specOf(segment.name)}
          <Chip
            spec={specOf(segment.name)!}
            value={valueOf(specOf(segment.name)!, values)}
            onchange={(value) => change(segment.name, value)}
            onupload={onUploadFile} />
        {:else}
          <span class="mx-0.5 rounded-xl bg-white/[0.04] px-2.5 py-0.5 text-neutral-500">{`{{${segment.name}}}`}</span>
        {/if}
      {/each}
    </p>
  </div>

  <footer class="flex flex-wrap items-center justify-between gap-3">
    <span class="font-mono text-xs text-neutral-500">{filled} of {total} · ≈ {Math.ceil(rendered.length / 4)} tokens</span>
    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={() => onSaveAsNew?.(values)}
        class="h-9 rounded-md border border-white/10 px-3 text-sm text-neutral-300 hover:text-white">Save as new template</button>
      <button
        type="button"
        onclick={() => onSend?.(rendered)}
        class="h-9 rounded-md bg-white px-4 text-sm font-medium text-black">Send</button>
    </div>
  </footer>
</div>
