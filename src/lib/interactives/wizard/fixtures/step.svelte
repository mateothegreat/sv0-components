<script lang="ts">
  import { useWizard } from "../context";

  const wizard = useWizard();
</script>

<p data-testid="step-body">Body of {wizard.current.id}</p>
