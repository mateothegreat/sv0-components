import type { Snippet } from 'svelte';
import type { TransitionConfig } from 'svelte/transition';

export type PopoverState = 'open' | 'closed';

export type PopoverContext = {
	state: PopoverState;
	open: () => void;
	toggle: () => void;
	close: () => void;
	/** Trigger wrapper; clicks inside it are not treated as outside clicks. */
	triggerNode?: HTMLElement;
};

export type PopoverInstance = {
	state: PopoverState;
	open: () => void;
	toggle: () => void;
	close: () => void;
};

export type RootProps = {
	children: Snippet;
	open?: boolean;
	onOpen?: () => void;
	onClose?: () => void;
};

/** Attributes to spread onto the focusable element inside `Popover.Trigger`. */
export type TriggerAttrs = {
	'aria-haspopup': 'dialog';
	'aria-expanded': boolean;
};

export type TriggerProps = {
	children: Snippet<[TriggerAttrs]>;
};

export type ContentProps = {
	children: Snippet;
	portal?: boolean;
	side?: 'top' | 'right' | 'bottom' | 'left';
	align?: 'start' | 'center' | 'end';
	class?: string | string[];
	motion?: (node: Element) => TransitionConfig;
};
