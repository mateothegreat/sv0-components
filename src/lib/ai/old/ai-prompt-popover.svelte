<script module lang="ts">
  import Icon from "@iconify/svelte";
  export type AiPromptAction =
    | string
    | {
        label: string;
        prompt?: string;
        template?: string;
      };

  export const DEFAULT_AI_PROMPT_ACTIONS: readonly string[] = [
    "Make clearer",
    "Shorten",
    "More engaging"
  ];
</script>

<script lang="ts">
  import AiTriggerButton from "#lib/ai/old/ai-trigger-button.svelte";
  import Tags from "#lib/ai/old/tags.svelte";
  import { Badge, type BadgeVariant } from "#lib/display/badge/index.ts";
  import { Checkbox } from "#lib/forms/checkbox/index.ts";
  import { Input } from "#lib/forms/input/index.ts";
  import {
    inference,
    type InferenceState,
    type InferenceStatus
  } from "#lib/inference.svelte.ts";
  import { Button } from "#lib/interactives/buttons/button/index.ts";
  import { hasTemplateVariable } from "#lib/prompt-template.ts";
  import { sanitizeRichText } from "#lib/rich-text.ts";
  import { parseGeneratedTags } from "#lib/tags.ts";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { onDestroy, tick } from "svelte";
  import { SvelteSet } from "svelte/reactivity";

  interface Props {
    /** Optional label to add to the button. */
    label?: string;
    /** Bindable source text; updated automatically when the user clicks Apply. */
    value?: string;
    /**
     * Read-only source text alias sent with the user's instruction when `value`
     * is not bound.
     */
    text?: string;
    /**
     * Background corpus/context sent to the model alongside the prompt without
     * replacing `text` or the prompt input.
     */
    corpus?: string;
    /**
     * Output format: "text" (default) or "html" for TipTap/Edra, or "tags" to
     * show the result as tag pills instead of text.
     */
    format?: "text" | "html" | "tags";
    /** Hardcoded prompt template key on the REST API (e.g. "blogPost"). */
    template?: string;
    /**
     * Named inputs sent to the inference service for `{{key}}` / key-value prompt
     * construction.
     */
    inputs?: Record<string, unknown>;
    /** Alias for `inputs`. */
    variables?: Record<string, unknown>;
    /**
     * Called when the user clicks Apply on a completed result. For
     * `format="tags"`, receives the pills that were not removed,
     * comma-separated.
     */
    onapply?: (result: string) => void;
    /** Called once when a stream reaches the completed state. */
    oncomplete?: (result: string) => void;
    /** Placeholder shown in the prompt input. */
    placeholder?: string;
    /**
     * Quick action buttons shown below the prompt input. Defaults to
     * `DEFAULT_AI_PROMPT_ACTIONS` when omitted; pass `[]` to hide.
     */
    actions?: readonly AiPromptAction[];
    /** Deprecated alias for `actions`. */
    presets?: readonly string[];
    /** Accessible label and tooltip for the AI star trigger button. */
    triggerLabel?: string;
    /** Controlled popover open state. */
    open?: boolean;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    disabled?: boolean;
    triggerSize?: "xs" | "sm" | "default";
    endpoint?: string;
    fetchFn?: typeof fetch;
    class?: string;
  }

  let {
    label,
    value = $bindable<string | undefined>(undefined),
    text,
    corpus,
    format = "text",
    template,
    inputs,
    variables,
    onapply,
    oncomplete,
    placeholder = "Ask AI to rewrite or generate...",
    actions,
    presets,
    triggerLabel = "Ask AI",
    open = $bindable(false),
    side = "bottom",
    align = "end",
    disabled = false,
    triggerSize = "default",
    endpoint = "/admin/api/inference",
    fetchFn,
    class: className
  }: Props = $props();

  let prompt = $state("");
  let session = $state<InferenceState | null>(null);
  const dismissedTags = new SvelteSet<string>();
  let submittedTextSnapshot = $state<string | null>(null);
  let confirmOverwrite = $state(false);
  let copied = $state(false);
  let notifiedSession = $state<InferenceState | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);
  let outputEl = $state<HTMLElement | null>(null);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;
  let wasOpen = false;
  let shouldAutoScroll = false;

  const sourceText = $derived(value !== undefined ? value : (text ?? ""));
  const supportsApply = $derived(Boolean(onapply) || value !== undefined);
  const isActive = $derived(
    session?.status === "connecting" || session?.status === "streaming"
  );
  const canSubmit = $derived(!isActive && prompt.trim().length > 0);
  const sourceChangedSinceSubmit = $derived(
    submittedTextSnapshot !== null && sourceText !== submittedTextSnapshot
  );

  function stripHtmlCodeFence(raw: string): string {
    return raw
      .replace(/^\s*```(?:html)?\s*\r?\n?/i, "")
      .replace(/\r?\n?\s*```\s*$/i, "")
      .trim();
  }

  const outputText = $derived.by(() => {
    const raw = session?.text ?? "";
    if (!raw) return "";
    if (format === "html") {
      return sanitizeRichText(stripHtmlCodeFence(raw));
    }
    return raw;
  });

  const outputTags = $derived(
    format === "tags" ? parseGeneratedTags(outputText, isActive) : []
  );
  // Tags removed from the pills are left out of both Copy and Apply.
  const keptTags = $derived(
    outputTags.filter((tag) => !dismissedTags.has(tag))
  );
  const resultText = $derived(
    format === "tags" ? keptTags.join(", ") : outputText
  );
  const hasOutput = $derived(
    format === "tags" ? keptTags.length > 0 : outputText.length > 0
  );

  const canApply = $derived(
    supportsApply &&
      session?.status === "completed" &&
      resultText.length > 0 &&
      (!sourceChangedSinceSubmit || confirmOverwrite)
  );

  const resolvedActions = $derived.by(() => {
    const raw =
      actions !== undefined
        ? actions
        : presets !== undefined
          ? presets
          : DEFAULT_AI_PROMPT_ACTIONS;
    const seen = new Set<string>();
    const list: {
      label: string;
      prompt: string;
      template: string;
      hasPrompt: boolean;
    }[] = [];
    for (const item of raw) {
      if (typeof item === "string") {
        const label = item.trim();
        if (!label || seen.has(label)) continue;
        seen.add(label);
        list.push({ label, prompt: label, template: "", hasPrompt: false });
      } else {
        const label = item.label.trim();
        const actionPrompt = item.prompt?.trim() ?? "";
        const actionTemplate = item.template?.trim() ?? "";
        if (!label || seen.has(label)) continue;
        seen.add(label);
        list.push({
          label,
          prompt: actionPrompt,
          template: actionTemplate,
          hasPrompt: actionPrompt.length > 0
        });
      }
    }
    return list;
  });

  const statusBadgeVariant = $derived.by<BadgeVariant>(() => {
    const status: InferenceStatus | "idle" = session?.status ?? "idle";
    switch (status) {
      case "completed":
        return "published";
      case "connecting":
      case "streaming":
      case "incomplete":
        return "pending";
      case "failed":
        return "flagged";
      default:
        return "draft";
    }
  });

  $effect(() => {
    if (
      session &&
      session.status === "completed" &&
      notifiedSession !== session
    ) {
      notifiedSession = session;
      oncomplete?.(outputText);
    }
  });

  $effect(() => {
    const status = session?.status;
    const text = outputText;
    if (!outputEl || !text || !shouldAutoScroll) return;
    if (
      status === "completed" ||
      status === "failed" ||
      status === "incomplete" ||
      status === "cancelled"
    ) {
      shouldAutoScroll = false;
    }
    void tick().then(() => {
      if (outputEl) {
        outputEl.scrollTop = outputEl.scrollHeight;
      }
    });
  });

  function resetForNew() {
    session?.cancel();
    session = null;
    notifiedSession = null;
    dismissedTags.clear();
    prompt = "";
    submittedTextSnapshot = null;
    confirmOverwrite = false;
    copied = false;
    shouldAutoScroll = false;
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = null;
    }
  }

  $effect(() => {
    if (open) {
      if (!wasOpen) {
        wasOpen = true;
        resetForNew();
      }
      void tick().then(() => {
        inputEl?.focus();
      });
    } else if (wasOpen) {
      wasOpen = false;
      if (isActive) {
        session?.cancel();
      }
    }
  });

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen && !open) {
      wasOpen = true;
      resetForNew();
    }
    open = nextOpen;
    if (!nextOpen && isActive) {
      session?.cancel();
    }
  }

  function submitQuery(rawPrompt: string, templateKey = "") {
    const cleaned = rawPrompt.trim();
    const activeTemplate = templateKey.trim();
    if (isActive || (!cleaned && !activeTemplate)) {
      return;
    }

    const hasSource = sourceText.trim().length > 0;
    const trimmedCorpus = corpus?.trim() ?? "";
    const hasCorpus = trimmedCorpus.length > 0;
    const usesInputPlaceholder =
      cleaned.length > 0 && hasTemplateVariable(cleaned, "input");
    const hasNamedInputs =
      inputs !== undefined || variables !== undefined || usesInputPlaceholder;
    const mergedInputs = hasNamedInputs
      ? {
          ...(usesInputPlaceholder ? { input: prompt.trim() } : {}),
          ...(variables ?? {}),
          ...(inputs ?? {})
        }
      : undefined;

    submittedTextSnapshot = hasSource ? sourceText : null;
    confirmOverwrite = false;
    copied = false;
    dismissedTags.clear();
    shouldAutoScroll = true;

    if (activeTemplate) {
      session = inference({
        text: sourceText,
        template: activeTemplate,
        prompt: cleaned || undefined,
        corpus: hasCorpus ? trimmedCorpus : undefined,
        format: format === "html" ? "html" : undefined,
        inputs: mergedInputs,
        endpoint,
        fetchFn
      });
      return;
    }

    session = inference({
      text: hasSource || hasCorpus ? sourceText : cleaned,
      instruction:
        hasSource || hasCorpus
          ? cleaned
          : "Respond clearly and concisely to the user's request.",
      corpus: hasCorpus ? trimmedCorpus : undefined,
      format: format === "html" ? "html" : undefined,
      inputs: mergedInputs,
      endpoint,
      fetchFn
    });
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    submitQuery(prompt, template);
  }

  function handleActionClick(action: {
    label: string;
    prompt: string;
    template: string;
    hasPrompt: boolean;
  }) {
    const inputPrompt = prompt.trim();
    if (action.template) {
      const combinedPrompt = action.hasPrompt
        ? inputPrompt
          ? `${action.prompt}\n\n${inputPrompt}`
          : action.prompt
        : inputPrompt;
      submitQuery(combinedPrompt, action.template);
      return;
    }

    const usesInputVar =
      action.hasPrompt && hasTemplateVariable(action.prompt, "input");
    const effectivePrompt = action.hasPrompt
      ? inputPrompt && !usesInputVar
        ? `${action.prompt}\n\n${inputPrompt}`
        : action.prompt
      : action.prompt || inputPrompt || action.label;
    submitQuery(effectivePrompt, template);
  }

  function handleCancel() {
    session?.cancel();
  }

  function handleApply() {
    if (!canApply || !session) {
      return;
    }
    if (value !== undefined) {
      value = resultText;
    }
    onapply?.(resultText);
    confirmOverwrite = false;
    open = false;
  }

  function handleRemoveTag(tag: string) {
    dismissedTags.add(tag);
    // The removed pill's button held focus, so return focus to the prompt input.
    inputEl?.focus();
  }

  async function handleCopy() {
    if (!resultText) {
      return;
    }
    try {
      await navigator.clipboard?.writeText(resultText);
      copied = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied = false;
      }, 1500);
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  onDestroy(() => {
    session?.cancel();
    if (copyTimer) clearTimeout(copyTimer);
  });
</script>

<PopoverPrimitive.Root {open} onOpenChange={handleOpenChange}>
  <PopoverPrimitive.Trigger>
    {#snippet child({ props })}
      <AiTriggerButton
        {...props}
        {label}
        ariaLabel={triggerLabel}
        size={triggerSize}
        active={open}
        loading={isActive}
        {disabled}
        class={className} />
    {/snippet}
  </PopoverPrimitive.Trigger>

  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      {side}
      {align}
      sideOffset={8}
      strategy="fixed"
      data-slot="ai-prompt-popover"
      class="border-hairline bg-surface text-ink z-[10000] w-max max-w-[calc(100vw-2rem)] min-w-88 rounded-2xl border p-3.5 shadow-lg outline-none sm:min-w-96">
      <div class="space-y-3">
        <!-- Header -->
        <div class="flex items-center justify-between gap-2">
          <div class="text-ink flex items-center gap-1.5 text-xs font-semibold">
            <Icon
              icon="lucide:sparkles"
              class="text-peach-deep size-3.5"
              aria-hidden="true" />
            <span>{triggerLabel}</span>
            {#if session}
              <Badge
                variant={statusBadgeVariant}
                size="sm"
                data-ai-popover-status={session.status}>
                {session.status}
              </Badge>
            {/if}
          </div>

          <Button
            type="button"
            intent="ghost"
            size="icon"
            aria-label="Close AI popup"
            onclick={() => handleOpenChange(false)}>
            <Icon icon="lucide:x" class="size-3.5" aria-hidden="true" />
          </Button>
        </div>

        <!-- Prompt input + submit/stop button -->
        <form onsubmit={handleSubmit} class="flex items-center gap-2">
          <Input
            bind:ref={inputEl}
            bind:value={prompt}
            type="text"
            {placeholder}
            aria-label="AI prompt"
            disabled={isActive}
            class="bg-surface h-7 flex-1 text-xs" />

          {#if isActive}
            <Button
              type="button"
              intent="outline"
              size="sm"
              onclick={handleCancel}
              aria-label="Cancel generation">
              <Icon
                icon="lucide:square"
                class="size-3 fill-current"
                aria-hidden="true" />
              <span>Stop</span>
            </Button>
          {:else}
            <Button
              type="submit"
              intent="action"
              size="sm"
              disabled={!canSubmit}>
              <Icon icon="lucide:send" class="size-3.5" aria-hidden="true" />
              <span>Submit</span>
            </Button>
          {/if}
        </form>

        <!-- Quick action buttons -->
        {#if resolvedActions.length > 0}
          <div
            class="flex flex-nowrap gap-1.5 overflow-x-auto"
            data-ai-popover-actions>
            {#each resolvedActions as action (action.label)}
              <button
                type="button"
                disabled={isActive}
                onclick={() => handleActionClick(action)}
                class="border-hairline bg-parchment/70 text-ink-soft hover:border-peach-primary hover:bg-peach-mist/60 hover:text-ink shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50">
                {action.label}
              </button>
            {/each}
          </div>
        {/if}

        <!-- Streaming output / status feedback -->
        {#if session}
          <div
            class="border-hairline bg-cream/70 w-full max-w-full space-y-2.5 rounded-xl border p-2.5 [contain:inline-size]">
            {#if session.error}
              <p
                class="border-error-border bg-error-bg text-error-text rounded-lg border px-2.5 py-1.5 text-xs"
                role="alert">
                {session.error}
              </p>
            {:else if session.status === "cancelled"}
              <p
                class="border-hairline bg-parchment/80 text-ink-soft rounded-lg border px-2.5 py-1.5 text-xs"
                role="status">
                Generation cancelled. Partial output remains below.
              </p>
            {/if}

            {#if session.status === "completed" && supportsApply && sourceChangedSinceSubmit}
              <div
                class="border-warning-border bg-warning-bg text-warning-text space-y-1.5 rounded-lg border px-2.5 py-2 text-[11px]"
                role="alert">
                <p class="font-medium">
                  Source text changed while generating. Confirm before replacing
                  it.
                </p>
                <label class="inline-flex cursor-pointer items-center gap-1.5">
                  <Checkbox
                    bind:checked={confirmOverwrite}
                    aria-label="Allow overwriting changed source text" />
                  <span>Replace modified source anyway</span>
                </label>
              </div>
            {/if}

            <!-- start: thinking indicator, visible from submit until the reply is complete -->
            {#if isActive}
              <p
                class="text-ink-muted flex items-center gap-1.5 px-0.5 text-xs leading-relaxed"
                role="status"
                data-ai-popover-thinking>
                <Icon
                  icon="lucide:loader-circle"
                  class="size-3.5 animate-spin"
                  aria-hidden="true" />
                <span>Thinking…</span>
              </p>
            {/if}
            <!-- end: thinking indicator -->

            <!-- The output stays mounted but hidden until the first text arrives, so auto-scroll keeps its target. -->
            <div
              class={[
                "flex items-center gap-2",
                isActive && !hasOutput && "hidden"
              ]}>
              {#if format === "html" && outputText}
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized via sanitizeRichText -->
                <div
                  bind:this={outputEl}
                  data-ai-popover-output
                  class="ai-popover-html border-hairline bg-surface text-ink max-h-40 min-w-0 flex-1 space-y-1.5 overflow-y-auto rounded-lg border p-2 font-sans text-xs leading-relaxed break-words">
                  {@html outputText}
                </div>
              {:else if format === "tags"}
                <div
                  bind:this={outputEl}
                  data-ai-popover-output
                  class="border-hairline bg-surface max-h-40 min-w-0 flex-1 overflow-y-auto rounded-lg border p-1">
                  {#if keptTags.length > 0}
                    <Tags tags={keptTags} onremove={handleRemoveTag} />
                  {:else}
                    <p class="text-ink-muted p-1 text-xs leading-relaxed">
                      No tags to apply.
                    </p>
                  {/if}
                </div>
              {:else}
                <!-- Render plain-text output strictly as text (never {@html}). -->
                <pre
                  bind:this={outputEl}
                  data-ai-popover-output
                  class="border-hairline bg-surface text-ink max-h-40 min-w-0 flex-1 overflow-y-auto rounded-lg border p-1.5 font-sans text-xs leading-relaxed break-words whitespace-pre-wrap">{outputText}</pre>
              {/if}

              {#if session.status === "completed" && resultText.length > 0}
                <div class="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    intent="outline"
                    size="sm"
                    onclick={handleCopy}>
                    {#if copied}
                      <Icon
                        icon="lucide:check"
                        class="size-3"
                        aria-hidden="true" />
                      <span>Copied</span>
                    {:else}
                      <Icon
                        icon="lucide:copy"
                        class="size-3"
                        aria-hidden="true" />
                      <span>Copy</span>
                    {/if}
                  </Button>

                  {#if supportsApply}
                    <Button
                      type="button"
                      intent="default"
                      size="sm"
                      onclick={handleApply}
                      disabled={!canApply}>
                      {sourceChangedSinceSubmit && confirmOverwrite
                        ? "Replace source"
                        : "Apply"}
                    </Button>
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div>
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>

<style>
  .ai-popover-html :global(h1),
  .ai-popover-html :global(h2),
  .ai-popover-html :global(h3),
  .ai-popover-html :global(h4),
  .ai-popover-html :global(h5),
  .ai-popover-html :global(h6) {
    font-family: var(--font-display);
    font-weight: 600;
    line-height: 1.3;
    color: var(--color-ink);
  }
  .ai-popover-html :global(h1) {
    font-size: 1.375rem;
  }
  .ai-popover-html :global(h2) {
    font-size: 1.125rem;
  }
  .ai-popover-html :global(h3) {
    font-size: 1rem;
  }
  .ai-popover-html :global(h4) {
    font-size: 0.875rem;
  }
  .ai-popover-html :global(h5) {
    font-size: 0.75rem;
  }
  .ai-popover-html :global(h6) {
    font-size: 0.6875rem;
  }
  .ai-popover-html :global(ul) {
    list-style-type: disc;
    padding-left: 1.25rem;
  }
  .ai-popover-html :global(ol) {
    list-style-type: decimal;
    padding-left: 1.25rem;
  }
  .ai-popover-html :global(blockquote) {
    border-left: 2px solid var(--color-hairline);
    padding-left: 0.625rem;
    color: var(--color-ink-soft);
  }
  .ai-popover-html :global(a) {
    color: var(--color-peach-deep);
    text-decoration: underline;
  }
</style>
