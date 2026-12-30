<script lang="ts">
  import { Wizard } from "../index";
  import type { WizardStep } from "../types";

  let {
    steps,
    onComplete,
    finishLabel
  }: { steps: WizardStep[]; onComplete?: () => void; finishLabel?: string } = $props();
</script>

<Wizard.Root {steps} onComplete={onComplete}>
  <Wizard.Navigation />
  <Wizard.Content />
  <Wizard.Controls {finishLabel} />
</Wizard.Root>
