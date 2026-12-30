<script lang="ts">
  import { Button } from "#lib/interactives/buttons/button/index.js";
    import { inference, type InferenceState } from "#lib/inference.svelte.js";
  import { sanitizeRichText } from "#lib/rich-text.js";
  import { cn } from "#lib/utils/index.js";
  import Icon from "@iconify/svelte";
  import { onDestroy, tick } from "svelte";

  export interface ChatAttachment {
    id: string;
    name: string;
    size: number;
    type: string;
    file?: File;
  }

  export interface ChatPromptPreset {
    label: string;
    prompt: string;
  }

  interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    attachments?: ChatAttachment[];
    status?: "streaming" | "completed" | "failed" | "cancelled";
    error?: string | null;
  }

  interface Props {
    title?: string;
    placeholder?: string;
    endpoint?: string;
    corpus?: string;
    prompts?: readonly ChatPromptPreset[];
    open?: boolean;
    onAttach?: (files: File[]) => void;
    fetchFn?: typeof fetch;
    class?: string;
  }

  const DEFAULT_PROMPTS: readonly ChatPromptPreset[] = [
    { label: "Brainstorm recipe", prompt: "Suggest a weeknight dinner recipe idea with a short ingredient list and timing notes." },
    { label: "Substitutions", prompt: "What are the best calm, practical pantry substitutions for an ingredient I am missing?" },
    { label: "Fix a dish", prompt: "Help me troubleshoot a dish that tastes flat, too salty, or overcooked." },
    {
      label: "Generate troubleshooting & hacks blog ideas",
      prompt: `
          Generate 20 blog post topics for a recipe site about kitchen troubleshooting
          and hacks.

          Split them into two groups, "Troubleshooting" (12) and "Hacks" (8), numbered
          continuously from 1 to 20.

          Format each as: **Title:** excerpt

          Titles:
          - 2 to 5 words, in title case.
          - Name the problem or trick plainly, the way a cook would say it.
          - Vary the patterns: a question, a diagnosis, a command. Don't start more than
            two titles the same way.

          Excerpts:
          - One or two sentences, 20 words at most.
          - Troubleshooting: name the symptom, then hint at the cause or fix.
          - Hacks: name the payoff, and the catch if there is one.
          - Spark curiosity without giving away the whole answer.
          - Plain, conversational language addressed to "you". No hype or exclamation
            marks.

          Cover a mix of baking, meat, sauces, sides and pantry skills. Make each topic
          something a home cook can test. Don't state results or food science you aren't
          sure of. For untested hacks, pose the question instead of claiming it works.
          Don't suggest unsafe food handling.

          Output:
          - Output as simple html.
      `
    }
  ];

  let {
    title = "Kitchen AI Assistant",
    placeholder = "Ask anything or attach a file…",
    endpoint,
    corpus,
    prompts = DEFAULT_PROMPTS,
    open = $bindable(false),
    onAttach,
    fetchFn,
    class: className = ""
  }: Props = $props();

  interface ChatThreadSummary {
    id: string;
    title: string;
    created: string;
    updated: string;
  }

  let input = $state("");
  let messages = $state<ChatMessage[]>([]);
  let activeThreadId = $state<string | null>(null);
  let activeThreadTitle = $state<string | null>(null);
  let historyOpen = $state(false);
  let historyLoading = $state(false);
  let historyError = $state<string | null>(null);
  let threads = $state<ChatThreadSummary[]>([]);
  let copiedMessageId = $state<string | null>(null);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;
  let attachments = $state<ChatAttachment[]>([]);
  let promptsOpen = $state(false);
  let activeSession = $state<InferenceState | null>(null);
  let activeMessageId = $state<string | null>(null);

  let scrollEl = $state<HTMLDivElement | null>(null);
  let inputEl = $state<HTMLTextAreaElement | null>(null);
  let fileInputEl = $state<HTMLInputElement | null>(null);

  let isStreaming = $derived(activeSession?.status === "connecting" || activeSession?.status === "streaming");
  let canSend = $derived((input.trim().length > 0 || attachments.length > 0) && !isStreaming);

  // Sync streaming inference session into the active assistant message.
  $effect(() => {
    const session = activeSession;
    const msgId = activeMessageId;
    if (!session || !msgId) return;

    const text = session.text;
    const status = session.status;
    const error = session.error;

    const idx = messages.findIndex((m) => m.id === msgId);
    if (idx !== -1) {
      const nextStatus: ChatMessage["status"] =
        status === "connecting" || status === "streaming" ? "streaming" : status === "completed" ? "completed" : status === "cancelled" ? "cancelled" : "failed";
      messages[idx] = {
        ...messages[idx],
        content: text,
        status: nextStatus,
        error
      };
    }

    if (status === "completed" || status === "failed" || status === "incomplete" || status === "cancelled") {
      const finishedThreadId = activeThreadId;
      const shouldName = status === "completed" && finishedThreadId && (!activeThreadTitle || activeThreadTitle === "New chat");
      if (finishedThreadId && text.trim()) {
        void persistMessage(finishedThreadId, "assistant", text).then(() => {
          if (shouldName && finishedThreadId) {
            void autoNameThread(finishedThreadId);
          }
        });
      }
      activeSession = null;
      activeMessageId = null;
    }

    void scrollToBottom();
  });

  onDestroy(() => {
    activeSession?.cancel();
    if (copyTimer) clearTimeout(copyTimer);
  });

  const toPlainTextWithLineBreaks = (html: string): string => {
    if (typeof document === "undefined") {
      return html.replace(/<[^>]*>/g, "").trim();
    }
    const el = document.createElement("div");
    el.innerHTML = sanitizeRichText(html);
    el.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    el.querySelectorAll("li").forEach((li) => {
      li.prepend(document.createTextNode("- "));
      li.append(document.createTextNode("\n"));
    });
    el.querySelectorAll("p, h1, h2, h3, h4, h5, h6, blockquote, div, ul, ol").forEach((block) => {
      block.append(document.createTextNode("\n"));
    });
    return (el.textContent ?? "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  const copyMessage = async (msg: ChatMessage) => {
    const raw = msg.content.trim();
    if (!raw) return;
    const text = msg.role === "assistant" ? toPlainTextWithLineBreaks(raw) : raw;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copiedMessageId = msg.id;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        if (copiedMessageId === msg.id) copiedMessageId = null;
      }, 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const scrollToBottom = async () => {
    await tick();
    if (scrollEl) {
      scrollEl.scrollTop = scrollEl.scrollHeight;
    }
  };

  const toggleOpen = async () => {
    open = !open;
    if (open) {
      await tick();
      inputEl?.focus();
      await scrollToBottom();
    } else {
      promptsOpen = false;
    }
  };

  const handleFilesSelected = (e: Event) => {
    const el = e.currentTarget as HTMLInputElement;
    const files = Array.from(el.files ?? []);
    if (files.length === 0) return;

    const added: ChatAttachment[] = files.map((file) => ({
      id: makeId(),
      name: file.name,
      size: file.size,
      type: file.type,
      file
    }));
    attachments = [...attachments, ...added];
    onAttach?.(files);
    el.value = "";
  };

  const removeAttachment = (id: string) => {
    attachments = attachments.filter((a) => a.id !== id);
  };

  const ensureThread = async (): Promise<string | null> => {
    if (activeThreadId) return activeThreadId;
    try {
      const res = await fetch("/admin/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ title: "New chat" })
      });
      if (!res.ok) return null;
      const created = (await res.json()) as ChatThreadSummary;
      activeThreadId = created.id;
      activeThreadTitle = created.title;
      return created.id;
    } catch {
      return null;
    }
  };

  const persistMessage = async (threadId: string, role: "user" | "assistant", content: string, displayLabel = "") => {
    if (!content.trim()) return;
    try {
      await fetch(`/admin/api/chats/${encodeURIComponent(threadId)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ role, content, displayLabel: displayLabel })
      });
    } catch {
      // Keep local chat usable even if persistence fails.
    }
  };

  const autoNameThread = async (threadId: string) => {
    try {
      const res = await fetch(`/admin/api/chats/${encodeURIComponent(threadId)}/name`, {
        method: "POST",
        headers: { Accept: "application/json" }
      });
      if (!res.ok) return;
      const updated = (await res.json()) as ChatThreadSummary;
      if (activeThreadId === threadId) {
        activeThreadTitle = updated.title;
      }
      threads = threads.map((t) => (t.id === threadId ? { ...t, title: updated.title } : t));
    } catch {
      // Ignore naming errors.
    }
  };

  const loadHistory = async () => {
    historyLoading = true;
    historyError = null;
    try {
      const res = await fetch("/admin/api/chats", { headers: { Accept: "application/json" } });
      if (res.status === 401) {
        historyError = "Sign in to view saved chats.";
        threads = [];
        return;
      }
      if (!res.ok) {
        historyError = "Could not load chat history.";
        return;
      }
      threads = (await res.json()) as ChatThreadSummary[];
    } catch {
      historyError = "Could not reach server.";
    } finally {
      historyLoading = false;
    }
  };

  const toggleHistory = async () => {
    historyOpen = !historyOpen;
    promptsOpen = false;
    if (historyOpen) {
      await loadHistory();
    }
  };

  const openThread = async (id: string) => {
    activeSession?.cancel();
    activeSession = null;
    activeMessageId = null;
    try {
      const res = await fetch(`/admin/api/chats/${encodeURIComponent(id)}`, { headers: { Accept: "application/json" } });
      if (!res.ok) return;
      const data = (await res.json()) as ChatThreadSummary & {
        messages?: Array<{ id: string; role: "user" | "assistant"; content: string; displayLabel?: string }>;
      };
      activeThreadId = data.id;
      activeThreadTitle = data.title;
      messages = (data.messages ?? []).map((m) => ({
        id: m.id,
        role: m.role,
        content: m.role === "user" && m.displayLabel ? m.displayLabel : m.content,
        status: "completed"
      }));
      historyOpen = false;
      await scrollToBottom();
    } catch {
      // Ignore load errors.
    }
  };

  const deleteThread = async (id: string, e: MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/admin/api/chats/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) return;
      threads = threads.filter((t) => t.id !== id);
      if (activeThreadId === id) {
        handleClear();
      }
    } catch {
      // Ignore delete errors.
    }
  };

  const sendPrompt = async (promptText: string, displayLabel: string, sentAttachments: ChatAttachment[] = []) => {
    if (isStreaming || (!promptText.trim() && sentAttachments.length === 0)) return;

    promptsOpen = false;
    historyOpen = false;

    const userMsg: ChatMessage = {
      id: makeId(),
      role: "user",
      content: displayLabel,
      attachments: sentAttachments.length > 0 ? sentAttachments : undefined
    };
    const assistantMsgId = makeId();
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      status: "streaming"
    };

    messages = [...messages, userMsg, assistantMsg];
    await scrollToBottom();

    const attachmentNote = sentAttachments.length > 0 ? `\n\nAttached files: ${sentAttachments.map((a) => a.name).join(", ")}` : "";
    const fullUserContent = `${promptText}${attachmentNote}`.trim();

    const threadId = await ensureThread();
    if (threadId) {
      void persistMessage(threadId, "user", fullUserContent, displayLabel !== fullUserContent ? displayLabel : "");
    }
    const historyCorpus = [
      corpus ?? "",
      ...messages
        .slice(0, -2)
        .filter((m) => m.content.trim())
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    ]
      .filter(Boolean)
      .join("\n\n");

    activeMessageId = assistantMsgId;
    activeSession = inference({
      prompt: `${promptText}${attachmentNote}`.trim(),
      corpus: historyCorpus || undefined,
      format: "html",
      text: "",
      endpoint,
      fetchFn
    });
  };

  const loadPrompt = async (preset: ChatPromptPreset) => {
    await sendPrompt(preset.prompt, preset.label);
  };

  const handleSend = async () => {
    if (!canSend) return;

    const promptText = input.trim();
    const sentAttachments = [...attachments];
    input = "";
    attachments = [];
    await sendPrompt(promptText, promptText, sentAttachments);
  };

  const handleStop = () => {
    activeSession?.cancel();
  };

  const handleClear = () => {
    activeSession?.cancel();
    activeSession = null;
    activeMessageId = null;
    activeThreadId = null;
    activeThreadTitle = null;
    messages = [];
    attachments = [];
    promptsOpen = false;
    historyOpen = false;
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    } else if (e.key === "Escape" && open) {
      open = false;
      promptsOpen = false;
    }
  };
</script>

<!-- start: floating AI chat trigger -->
<button
  type="button"
  onclick={() => void toggleOpen()}
  aria-label={open ? "Close AI chat" : "Open AI chat"}
  aria-expanded={open}
  data-slot="ai-chat-trigger"
  class={cn(
    "fixed right-5 bottom-5 z-50 inline-flex size-13 cursor-pointer items-center justify-center rounded-full border border-peach-deep/20 bg-peach-deep text-white shadow-[var(--shadow-lift)] transition-transform hover:scale-105 hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach-primary",
    className
  )}>
  {#if open}
    <Icon icon="lucide:x" class="size-5" aria-hidden="true" />
  {:else}
    <Icon icon="lucide:sparkles" class="size-5" aria-hidden="true" />
  {/if}
</button>
<!-- end: floating AI chat trigger -->

<!-- start: AI chat modal -->
{#if open}
  <div
    role="dialog"
    aria-label={title}
    data-slot="ai-chat-modal"
    class="fixed right-5 bottom-22 z-50 flex h-[min(36rem,calc(100dvh-7rem))] w-[min(26rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-hairline bg-surface text-ink shadow-[var(--shadow-lift)]">
    <!-- start: header -->
    <header class="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-cream/90 px-4 py-3">
      <div class="flex min-w-0 items-center gap-2">
        <span class="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-peach-mist text-peach-deep">
          <Icon icon="lucide:sparkles" class="size-4" aria-hidden="true" />
        </span>
        <h2 class="truncate font-display text-sm font-semibold text-ink">{activeThreadTitle || title}</h2>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <Button type="button" intent="ghost" size="icon" onclick={() => void toggleHistory()} aria-label="Chat history" aria-expanded={historyOpen} title="Chat history">
          <Icon icon="lucide:history" class={cn("size-3.5", historyOpen ? "text-peach-deep" : "text-ink-muted")} aria-hidden="true" />
        </Button>
        <Button type="button" intent="ghost" size="icon" onclick={handleClear} aria-label="New chat" title="New chat">
          <Icon icon="lucide:square-pen" class="size-3.5 text-ink-muted" aria-hidden="true" />
        </Button>
        <Button type="button" intent="ghost" size="icon" onclick={() => (open = false)} aria-label="Close AI chat" title="Close">
          <Icon icon="lucide:x" class="size-4 text-ink-muted" aria-hidden="true" />
        </Button>
      </div>
    </header>
    <!-- end: header -->

    <!-- start: scrolling outputs container -->
    <div bind:this={scrollEl} data-ai-chat-outputs class="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {#if historyOpen}
        <div class="space-y-2" data-ai-chat-history>
          <p class="px-1 text-[10px] font-semibold tracking-wider text-ink-muted uppercase">Chat History</p>
          {#if historyLoading}
            <div class="flex items-center justify-center gap-2 py-8 text-xs text-ink-muted">
              <Icon icon="lucide:loader-circle" class="size-4 animate-spin" aria-hidden="true" />
              Loading chats…
            </div>
          {:else if historyError}
            <p class="rounded-xl border border-error-border bg-error-bg px-3 py-2 text-xs text-error-text">{historyError}</p>
          {:else if threads.length === 0}
            <p class="py-8 text-center text-xs text-ink-muted">No saved chats yet.</p>
          {:else}
            <div class="space-y-1">
              {#each threads as thread (thread.id)}
                <div
                  class={cn(
                    "group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors",
                    thread.id === activeThreadId ? "border-peach-soft bg-peach-mist/50" : "border-hairline bg-cream/60 hover:border-peach-primary/50"
                  )}>
                  <button type="button" onclick={() => void openThread(thread.id)} class="min-w-0 flex-1 cursor-pointer text-left">
                    <p class="truncate text-xs font-medium text-ink">{thread.title}</p>
                    <p class="text-[10px] text-ink-muted">{new Date(thread.updated).toLocaleString()}</p>
                  </button>
                  <button
                    type="button"
                    onclick={(e) => void deleteThread(thread.id, e)}
                    aria-label="Delete {thread.title}"
                    title="Delete chat"
                    class="cursor-pointer rounded-md p-1 text-ink-muted hover:bg-parchment hover:text-error-text">
                    <Icon icon="lucide:trash-2" class="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {:else if messages.length === 0}
        <div class="flex h-full flex-col items-center justify-center gap-3 text-center">
          <span class="inline-flex size-10 items-center justify-center rounded-full bg-sage-mist text-sage-deep">
            <Icon icon="lucide:message-square-text" class="size-5" aria-hidden="true" />
          </span>
          <div class="space-y-1">
            <p class="text-sm font-medium text-ink">How can I help?</p>
            <p class="max-w-[18rem] text-xs text-ink-muted">Ask a question, attach files, or load a saved prompt below.</p>
          </div>
          {#if prompts.length > 0}
            <div class="mt-1 flex flex-wrap justify-center gap-1.5">
              {#each prompts as preset (preset.label)}
                <button
                  type="button"
                  onclick={() => void loadPrompt(preset)}
                  class="cursor-pointer rounded-full border border-hairline bg-parchment/70 px-3 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-peach-primary hover:bg-peach-mist/60 hover:text-ink">
                  {preset.label}
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {:else}
        {#each messages as msg (msg.id)}
          <div class={cn("flex flex-col gap-1", msg.role === "user" ? "items-end" : "items-start")}>
            <div
              class={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed break-words",
                msg.role === "user" ? "bg-ink whitespace-pre-wrap text-white" : "border border-hairline bg-cream text-ink"
              )}>
              {#if msg.content}
                {#if msg.role === "assistant"}
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized via sanitizeRichText -->
                  <div class="ai-chat-html space-y-1">{@html sanitizeRichText(msg.content)}</div>
                {:else}
                  {msg.content}
                {/if}
              {:else if msg.status === "streaming"}
                <span class="inline-flex items-center gap-1.5 text-ink-muted">
                  <Icon icon="lucide:loader-circle" class="size-3.5 animate-spin" aria-hidden="true" />
                  Thinking…
                </span>
              {/if}
              {#if msg.attachments && msg.attachments.length > 0}
                <div class="mt-2 flex flex-wrap gap-1">
                  {#each msg.attachments as file (file.id)}
                    <span class="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
                      <Icon icon="lucide:paperclip" class="size-2.5" aria-hidden="true" />
                      {file.name}
                    </span>
                  {/each}
                </div>
              {/if}
              {#if msg.content.trim() && msg.status !== "streaming"}
                <div class="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onclick={() => void copyMessage(msg)}
                    aria-label={copiedMessageId === msg.id ? "Copied" : "Copy message"}
                    title={copiedMessageId === msg.id ? "Copied" : "Copy"}
                    class={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] transition-colors",
                      msg.role === "user" ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-ink-muted hover:bg-parchment hover:text-ink"
                    )}>
                    {#if copiedMessageId === msg.id}
                      <Icon icon="lucide:check" class="size-3" aria-hidden="true" />
                      <span>Copied</span>
                    {:else}
                      <Icon icon="lucide:copy" class="size-3" aria-hidden="true" />
                      <span>Copy</span>
                    {/if}
                  </button>
                </div>
              {/if}
            </div>
            {#if msg.error}
              <p class="max-w-[88%] rounded-lg border border-error-border bg-error-bg px-2.5 py-1 text-[11px] text-error-text" role="alert">
                {msg.error}
              </p>
            {/if}
          </div>
        {/each}
      {/if}
    </div>
    <!-- end: scrolling outputs container -->

    <!-- start: input container -->
    <div class="relative shrink-0 border-t border-hairline bg-cream/60 p-3">
      {#if promptsOpen && prompts.length > 0}
        <div data-ai-chat-prompts class="absolute right-3 bottom-14 left-3 mb-2 max-h-70 overflow-y-auto rounded-2xl border border-hairline bg-surface p-1.5 shadow-[var(--shadow-lift)]">
          <p class="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-ink-muted uppercase">Load Prompt</p>
          {#each prompts as preset (preset.label)}
            <button
              type="button"
              onclick={() => void loadPrompt(preset)}
              class="flex w-full cursor-pointer flex-col items-start rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-parchment/80">
              <span class="text-xs font-medium text-ink">{preset.label}</span>
              <span class="line-clamp-1 text-[11px] text-ink-muted">{preset.prompt}</span>
            </button>
          {/each}
        </div>
      {/if}

      {#if attachments.length > 0}
        <div class="mb-2 flex flex-wrap gap-1.5" data-ai-chat-attachments>
          {#each attachments as file (file.id)}
            <span class="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2.5 py-0.5 text-[11px] text-ink-soft">
              <Icon icon="lucide:paperclip" class="size-3 text-ink-muted" aria-hidden="true" />
              <span class="max-w-[10rem] truncate">{file.name}</span>
              <button
                type="button"
                onclick={() => removeAttachment(file.id)}
                aria-label="Remove {file.name}"
                class="cursor-pointer rounded-full p-0.5 text-ink-muted hover:bg-parchment hover:text-ink">
                <Icon icon="lucide:x" class="size-2.5" aria-hidden="true" />
              </button>
            </span>
          {/each}
        </div>
      {/if}

      <div class="rounded-2xl border border-hairline bg-surface p-2">
        <textarea
          bind:this={inputEl}
          bind:value={input}
          rows={2}
          {placeholder}
          aria-label="Chat message"
          onkeydown={handleKeydown}
          class="max-h-28 min-h-[2.75rem] w-full resize-none border-0 bg-transparent p-1 text-xs leading-relaxed text-ink shadow-none outline-none focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-none" ></textarea>

        <div class="mt-1.5 flex items-center justify-between gap-2 border-t border-hairline pt-1.5">
          <div class="flex items-center gap-1">
            <input bind:this={fileInputEl} type="file" multiple class="hidden" onchange={handleFilesSelected} aria-label="Attach files" />
            <Button type="button" intent="ghost" size="icon" onclick={() => fileInputEl?.click()} aria-label="Attach file" title="Attach file">
              <Icon icon="lucide:paperclip" class="size-4 text-ink-soft" aria-hidden="true" />
            </Button>
            <Button type="button" intent="ghost" size="icon" onclick={() => (promptsOpen = !promptsOpen)} aria-label="Load prompt" aria-expanded={promptsOpen} title="Load prompt">
              <Icon icon="lucide:book-open-text" class="size-4 text-ink-soft" aria-hidden="true" />
            </Button>
          </div>

          {#if isStreaming}
            <Button type="button" intent="outline" size="sm" onclick={handleStop} aria-label="Stop response">
              <Icon icon="lucide:square" class="size-3 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </Button>
          {:else}
            <Button type="button" intent="action" size="sm" disabled={!canSend} onclick={() => void handleSend()} aria-label="Send message">
              <Icon icon="lucide:send" class="size-3.5" aria-hidden="true" />
              <span>Send</span>
            </Button>
          {/if}
        </div>
      </div>
    </div>
    <!-- end: input container -->
  </div>
{/if}

<!-- end: AI chat modal -->

<style>
  .ai-chat-html :global(p) {
    margin: 0;
  }
  .ai-chat-html :global(h1),
  .ai-chat-html :global(h2),
  .ai-chat-html :global(h3),
  .ai-chat-html :global(h4),
  .ai-chat-html :global(h5),
  .ai-chat-html :global(h6) {
    font-family: var(--font-display);
    font-weight: 600;
    line-height: 1.25;
    margin: 0.375rem 0 0.125rem;
    color: var(--color-ink);
  }
  .ai-chat-html :global(*:first-child) {
    margin-top: 0;
  }
  .ai-chat-html :global(h1) {
    font-size: 1.0625rem;
  }
  .ai-chat-html :global(h2) {
    font-size: 0.9375rem;
  }
  .ai-chat-html :global(h3) {
    font-size: 0.875rem;
  }
  .ai-chat-html :global(ul) {
    list-style-type: disc;
    padding-left: 1.125rem;
    margin: 0;
  }
  .ai-chat-html :global(ol) {
    list-style-type: decimal;
    padding-left: 1.125rem;
    margin: 0;
  }
  .ai-chat-html :global(li + li) {
    margin-top: 0.125rem;
  }
  .ai-chat-html :global(blockquote) {
    border-left: 2px solid var(--color-hairline);
    padding-left: 0.5rem;
    margin: 0;
    color: var(--color-ink-soft);
  }
  .ai-chat-html :global(a) {
    color: var(--color-peach-deep);
    text-decoration: underline;
  }
</style>
