<script lang="ts">
	import { Drawer as DrawerPrimitive } from "vaul-svelte";

	export type Props = DrawerPrimitive.CloseProps;

	let { ref = $bindable(null), ...restProps }: Props = $props();
</script>

<DrawerPrimitive.Close bind:ref data-slot="drawer-close" {...restProps} />
