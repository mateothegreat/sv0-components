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
    message = $bindable(""),
    messagePlaceholder = "Add a message",
    onValuesChange,
    onSend,
    onSaveAsNew,
    onUploadFile,
    countTokens = estimateTokens,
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
    /** Free text typed under the template (bindable). Sent after the rendered template. */
    message?: string;
    /** Placeholder for the message box. @default "Add a message" */
    messagePlaceholder?: string;
    /** Called with the full values object after any change. */
    onValuesChange?: (values: AIValues) => void;
    /** Called with the rendered prompt text when Send is pressed. */
    onSend?: (text: string) => void;
    /** Called with the current values when Save as new template is pressed. */
    onSaveAsNew?: (values: AIValues) => void;
    /** Called with the variable name when a file variable's upload button is pressed. */
    onUploadFile?: (name: string) => void;
    /**
     * Counts the tokens in the rendered prompt for the footer. Pass a real tokenizer for an exact
     * count. The default estimates about four characters per token.
     * @default estimateTokens
     */
    countTokens?: (text: string) => number;
  } = $props();

  /** Rough token count: about four characters per token. Replace with a tokenizer for exact counts. */
  function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  const segments = $derived(parseTemplate(template));
  const specOf = (name: string) => variables.find((v) => v.name === name);
  const rendered = $derived(renderTemplate(template, variables, values));
  /** Every declared variable with its value, including defaults the person has not changed. */
  const resolvedValues = $derived<AIValues>(
    Object.fromEntries(variables.map((spec) => [spec.name, valueOf(spec, values)]))
  );
  const filled = $derived(
    segments.filter((s) => s.type === "variable").filter((s) => specOf(s.name) !== undefined).length
  );
  const total = $derived(segments.filter((s) => s.type === "variable").length);

  /** The text that goes out: the rendered template, then the typed message if there is one. */
  const outgoing = $derived(message.trim() ? `${rendered}\n\n${message.trim()}` : rendered);

  const send = () => {
    if (outgoing.trim().length === 0) return;
    onSend?.(outgoing);
    message = "";
  };

  const onMessageKey = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const change = (name: string, value: string | number) => {
    values = { ...values, [name]: value };
    onValuesChange?.(values);
  };
</script>

<div data-slot="ai-chat-input" class={cn("flex flex-col gap-4 rounded-2xl border border-border bg-card p-5", className)}>
  {#if title || subtitle}
    <header class="flex flex-col gap-1">
      {#if title}<h3 class="text-base font-medium text-foreground">{title}</h3>{/if}
      {#if subtitle}<p class="text-sm text-muted-foreground">{subtitle}</p>{/if}
    </header>
  {/if}

  <div class="rounded-xl border border-border bg-muted/30 p-5">
    <p class="text-base leading-[2.1] text-foreground/80">
      {#each segments as segment, i (i)}
        {#if segment.type === "text"}{segment.text}{:else if specOf(segment.name)}
          <Chip
            spec={specOf(segment.name)!}
            value={valueOf(specOf(segment.name)!, values)}
            onchange={(value) => change(segment.name, value)}
            onupload={onUploadFile} />
        {:else}
          <span class="mx-0.5 rounded-xl bg-foreground/[0.04] px-2.5 py-0.5 text-muted-foreground">{`{{${segment.name}}}`}</span>
        {/if}
      {/each}
    </p>
  </div>

  <label class="flex flex-col gap-1">
    <span class="sr-only">Message</span>
    <textarea
      bind:value={message}
      onkeydown={onMessageKey}
      placeholder={messagePlaceholder}
      rows="2"
      class="w-full resize-none rounded-xl border border-border bg-muted/30 p-3 text-sm text-foreground/90 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"></textarea>
  </label>

  <footer class="flex flex-wrap items-center justify-between gap-3">
    <span class="font-mono text-xs text-muted-foreground">{filled} of {total} · ≈ {countTokens(outgoing)} tokens</span>
    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={() => onSaveAsNew?.(resolvedValues)}
        class="h-9 rounded-md border border-border px-3 text-sm text-foreground/80 hover:text-foreground">Save as new template</button>
      <button
        type="button"
        onclick={send}
        class="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Send</button>
    </div>
  </footer>
</div>
