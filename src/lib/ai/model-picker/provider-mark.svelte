<script lang="ts">
  /**
   * Default mark for a model's provider. Known providers get their mark; others show nothing.
   */
  let { provider }: { provider?: string } = $props();

  // Compared by equality, no regex.
  const kind = $derived(
    provider === "Anthropic" ? "anthropic" : provider === "OpenAI" ? "openai" : provider === "Google" ? "google" : "none"
  );
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
</script>

{#if kind === "anthropic"}
  <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true" fill="none" stroke="#d97757" stroke-width="2.2" stroke-linecap="round">
    {#each rays as angle (angle)}
      <line x1="12" y1="3" x2="12" y2="8" transform={`rotate(${angle} 12 12)`} />
    {/each}
  </svg>
{:else if kind === "openai"}
  <svg viewBox="0 0 24 24" class="size-4 text-foreground/90" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
    {#each [0, 60, 120] as angle (angle)}
      <ellipse cx="12" cy="12" rx="4.5" ry="9" transform={`rotate(${angle} 12 12)`} />
    {/each}
  </svg>
{:else if kind === "google"}
  <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
    <defs>
      <linearGradient id="model-picker-gemini" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#4285f4" />
        <stop offset="0.5" stop-color="#9b72cb" />
        <stop offset="1" stop-color="#f2a33a" />
      </linearGradient>
    </defs>
    <path d="M12 2C12.6 7.6 16.4 11.4 22 12C16.4 12.6 12.6 16.4 12 22C11.4 16.4 7.6 12.6 2 12C7.6 11.4 11.4 7.6 12 2Z" fill="url(#model-picker-gemini)" />
  </svg>
{/if}
