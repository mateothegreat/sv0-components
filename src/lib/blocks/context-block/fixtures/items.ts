import type { ContextItem } from "../types";

/** Eight sources, mixed kinds, two with excerpts. Used by tests and the demo. */
export const sampleItems: ContextItem[] = [
  { id: "incident", name: "October dispute spike: incident review", type: "doc", detail: "Wiki · edited 3 d ago", tokens: 12600 },
  { id: "policy", name: "Chargeback policy v3", type: "doc", detail: "Policy wiki · 38 pages", tokens: 18400, excerpt: { tokens: 3200, note: "§4 Win-back window, §7 Evidence" } },
  { id: "payments-chat", name: "Payments sync · Oct 14", type: "chat", detail: "Past chat · 86 messages", tokens: 9200 },
  { id: "webhooks", name: "Processor webhooks reference", type: "doc", detail: "Docs · 14 pages", tokens: 5600, excerpt: { tokens: 1400, note: "dispute.created, dispute.updated" } },
  { id: "export", name: "disputes_oct.csv", type: "file", detail: "Export · 18,240 rows", tokens: 96800 },
  { id: "handler", name: "refunds/dispute_handler.ts", type: "file", detail: "payments-api · 412 lines", tokens: 6800 },
  { id: "escalations", name: "Support escalations: refunds", type: "chat", detail: "Past chat · 214 messages", tokens: 15300 },
  { id: "rules", name: "refunds/rules.yaml", type: "file", detail: "payments-api · 96 lines", tokens: 3100 }
];
