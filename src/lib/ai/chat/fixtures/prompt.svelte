<script lang="ts">
  import { AIChatInput, type AIValues, type AIVariableSpec } from "../index";

  const template = "Write a follow-up to {{contact}} at {{company}}. Use {{attachment}} for the answers, keep the tone {{tone}} and stay under {{length}} words.";

  const variables: AIVariableSpec[] = [
    { name: "contact" },
    { name: "company" },
    { name: "attachment", type: "file", files: ["northwind-call-notes.md", "pricing.md"] },
    { name: "tone", type: "select", options: [{ value: "warm" }, { value: "direct" }, { value: "formal" }] },
    { name: "length", type: "number", min: 50, max: 400, step: 10, defaultNumber: 150 }
  ];

  let values = $state<AIValues>({ contact: "Priya Raman", company: "Northwind Freight" });
</script>

<AIChatInput title="Demo follow-up" subtitle="Saved prompt · used 48 times" {template} {variables} bind:values />
<output data-testid="tone">{values.tone ?? "unset"}</output>
<output data-testid="length">{values.length ?? "unset"}</output>
