/**
 * A single feature row shown beside the code sample.
 */
export interface NetworkPolicyFeature {
  /** Iconify icon name, e.g. `lucide:lock`. */
  icon: string;
  /** Bold leading label. */
  title: string;
  /** Muted trailing text. */
  description: string;
}

/**
 * Syntax token kinds used by the code sample.
 */
export type NetworkPolicyTokenKind = "plain" | "keyword" | "method" | "string" | "comment";

/**
 * A styled slice of a code line.
 */
export interface NetworkPolicyToken {
  text: string;
  kind?: NetworkPolicyTokenKind;
}

/**
 * One line of the code sample: an ordered list of tokens. An empty array renders a blank line.
 */
export type NetworkPolicyCodeLine = NetworkPolicyToken[];
