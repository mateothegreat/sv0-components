/** Colour meaning of a status or callout. `neutral` is grey, `success` green, `info` blue, `warning` amber, `danger` red. */
export type DocumentTone = "neutral" | "success" | "info" | "warning" | "danger";

/** One metric in `DocumentBlock.Stats`. */
export type DocumentStat = {
  /** Label above the number, e.g. "Activation". */
  label: string;
  /** Big value, e.g. "68%". */
  value: string;
  /** Short change badge, e.g. "+14 pts". */
  delta?: string;
  /** Tone of the badge. @default "success" */
  tone?: DocumentTone;
  /** Line under the value. */
  note?: string;
};

/** One item in `DocumentBlock.Checklist`. */
export type DocumentChecklistItem = {
  /** Unique id. */
  id: string;
  /** Item text. */
  label: string;
  /** Whether it is done. */
  done: boolean;
  /** Owner initials shown on the right. */
  owner?: string;
};

/** One row in `DocumentBlock.Table`. */
export type DocumentTableRow = {
  /** Row id. */
  id: string;
  /** First column. */
  milestone: string;
  /** Date text. */
  date: string;
  /** Owner name. */
  owner: string;
  /** Status pill. */
  status: { label: string; tone: DocumentTone };
};
