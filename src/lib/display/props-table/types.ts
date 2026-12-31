/** One row of a props table. */
export type PropRow = {
  /** Prop name as written in code, e.g. `mode`. */
  name: string;
  /** Type as written in code, e.g. `"tabs" | "split"`. */
  type: string;
  /** Default value as written in code. Omit when the prop has none. */
  default?: string;
  /** What the prop does. */
  description: string;
  /** Marks the prop as required. @default false */
  required?: boolean;
};
