<script lang="ts">
  import type { Snippet } from "svelte";
  import { Icon } from "@sv0/components/display/icons";
  import { cn } from "@sv0/components/utils/shadcn";
  import CodeBlock from "./code-block.svelte";
  import { linesToText, tokenClass } from "./code";
  import type { NetworkPolicyCodeLine, NetworkPolicyFeature } from "./types";

  /**
   * Network firewall marketing section: header, feature list, and code sample.
   *
   * @property eyebrow - Small label above the title.
   * @property title - Section heading.
   * @property description - Muted paragraph under the title.
   * @property features - Feature rows beside the code sample.
   * @property lines - Tokenised code sample.
   */
  let {
    eyebrow = "Enterprise-grade security",
    title,
    description,
    features,
    lines,
    class: className,
    ...rest
  }: {
    eyebrow?: string;
    title: string;
    description: string;
    features: NetworkPolicyFeature[];
    lines: NetworkPolicyCodeLine[];
    class?: string;
    children?: Snippet;
  } & Record<string, unknown> = $props();

  const codeToCopy = $derived(linesToText(lines));
</script>

<section
  data-slot="network-policy"
  class={cn("w-full bg-background py-16 md:py-24", className)}
  {...rest}>
  <div class="mx-auto max-w-[1080px] px-4 md:px-8">
    <div data-slot="network-policy-header" class="mb-16 text-center">
      <div
        data-slot="network-policy-eyebrow"
        class="mb-4 inline-flex items-center gap-2 text-muted-foreground text-sm">
        <Icon icon="lucide:lock" size={16} class="" />
        <span>{eyebrow}</span>
      </div>
      <h2
        data-slot="network-policy-title"
        class="mb-6 text-balance font-bold text-3xl text-foreground md:text-4xl">
        {title}
      </h2>
      <p
        data-slot="network-policy-description"
        class="mx-auto max-w-3xl text-balance text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>

    <div
      data-slot="network-policy-grid"
      class="grid grid-cols-1 items-start gap-8 lg:grid-cols-[300px_1fr] lg:items-center lg:gap-12">
      <div data-slot="network-policy-features" class="space-y-8 lg:my-auto">
        {#each features as feature (`${feature.title}-${feature.description}`)}
          <div data-slot="network-policy-feature-item" class="flex items-start gap-4">
            <span
              data-slot="network-policy-feature-icon"
              class="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-foreground shadow-[0_0_0_1px_rgba(0,0,0,0.08)] outline-4 outline-black/2">
              <Icon icon={feature.icon} size={16} class="" />
            </span>
            <div data-slot="network-policy-feature-text" class="pt-2">
              <span
                data-slot="network-policy-feature-title"
                class="font-medium text-foreground text-sm">{feature.title}</span>
              {" "}
              <span
                data-slot="network-policy-feature-description"
                class="text-muted-foreground text-sm">{feature.description}</span>
            </div>
          </div>
        {/each}
      </div>

      <CodeBlock {codeToCopy}>
        <pre
          data-slot="network-policy-code"
          class="leading-relaxed whitespace-pre-wrap"
          style="tab-size: 2">{#each lines as line, i (i)}<div
              data-slot="network-policy-code-line"
              class="wrap-break-word whitespace-pre-wrap text-foreground">{#each line as token, j (j)}<span
                  class={tokenClass(token.kind)}>{token.text}</span>{/each}{#if line.length === 0}&nbsp;{/if}</div>{/each}</pre>
      </CodeBlock>
    </div>
  </div>
</section>
