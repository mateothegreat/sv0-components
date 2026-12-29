<script lang="ts">
	import { Demo } from '@sv0/components/demos';
	import { Icon } from './index.js';
	import Home from "../../icons/lucide/home.svelte";
import Settings from "../../icons/lucide/settings.svelte";
import User from "../../icons/lucide/user.svelte";
</script>

<Demo.Root title="Icons" description="Icon components using Lucide icons.">
	<Demo.Section title="Default" description="Various icons from Lucide." class="
   flex gap-4
 ">
		<Home class="size-6" />
		<Settings class="size-6" />
		<User class="size-6" />
	</Demo.Section>
</Demo.Root>
