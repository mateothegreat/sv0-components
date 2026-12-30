<script lang="ts">
  import { Arena, ArenaHandler, simulatedRunner } from "../index";

  let { count = 2, delayMs = 5 }: { count?: number; delayMs?: number } = $props();

  const names = ["Model A", "Model B", "Model C"];
  const handlers = $derived(Array.from({ length: count }, (_, i) =>
    new ArenaHandler({
      id: `m${i}`,
      label: names[i] ?? `Model ${i + 1}`,
      run: simulatedRunner(`Answer from ${names[i] ?? `model ${i + 1}`} about the prompt.`, { delayMs })
    })
  ));
</script>

<Arena.Root {handlers}>
  <Arena.Prompt presets={["Top customers in SQL"]} />
  <Arena.Grid>
    {#each handlers as handler (handler.id)}
      <Arena.Pane {handler} />
    {/each}
  </Arena.Grid>
  <Arena.Votes />
</Arena.Root>
