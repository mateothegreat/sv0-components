/** One model the picker can choose. */
export type ModelOption = {
  /** Unique id, reported through `value` and `onValueChange`. */
  id: string;
  /** Name shown on the trigger and in the list, e.g. "Claude Sonnet 5.5". */
  name: string;
  /** Provider shown under the name, e.g. "Anthropic". */
  provider?: string;
  /** Short line describing the model. */
  description?: string;
};

/** One effort level, shown as a segment under the list. */
export type ModelEffort = {
  /** Value reported through `effort`. */
  value: string;
  /** Label on the segment, e.g. "Xhigh". */
  label: string;
  /** Hint shown on the right of the Effort row while this level is selected, e.g. "Deeper reasoning". */
  hint?: string;
};
