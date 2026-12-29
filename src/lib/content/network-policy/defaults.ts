import type { NetworkPolicyCodeLine, NetworkPolicyFeature } from "./types";

/** Default feature rows from the Cult UI network firewall section. */
export const defaultNetworkPolicyFeatures: NetworkPolicyFeature[] = [
  {
    icon: "lucide:shield-check",
    title: "Dynamic policies:",
    description: "allow-all, deny-all, or user-defined rules"
  },
  {
    icon: "lucide:lock",
    title: "Credentials injected on egress:",
    description: "never enter sandbox scope"
  },
  {
    icon: "lucide:globe",
    title: "Domain-based allowlists",
    description: "with wildcard support"
  },
  {
    icon: "lucide:refresh-cw",
    title: "Live policy updates",
    description: "without restarting processes"
  }
];

/** Default highlighted code sample from the Cult UI network firewall section. */
export const defaultNetworkPolicyLines: NetworkPolicyCodeLine[] = [
  [
    { text: "const", kind: "keyword" },
    { text: " sandbox = " },
    { text: "await", kind: "keyword" },
    { text: " Sandbox." },
    { text: "create", kind: "method" },
    { text: "({" }
  ],
  [{ text: "  network: {" }],
  [{ text: "    policy: " }, { text: "'allow-all'", kind: "string" }, { text: "," }],
  [{ text: "  }," }],
  [{ text: "});" }],
  [],
  [{ text: "// Install dependencies with full network access", kind: "comment" }],
  [
    { text: "await", kind: "keyword" },
    { text: " sandbox." },
    { text: "runCommand", kind: "method" },
    { text: "({ cmd: " },
    { text: "'npm'", kind: "string" },
    { text: ", args: [" },
    { text: "'install'", kind: "string" },
    { text: "] });" }
  ],
  [],
  [{ text: "// Lock down network before running untrusted code", kind: "comment" }],
  [
    { text: "await", kind: "keyword" },
    { text: " sandbox." },
    { text: "setNetworkPolicy", kind: "method" },
    { text: "({" }
  ],
  [{ text: "  policy: " }, { text: "'user-defined'", kind: "string" }, { text: "," }],
  [
    { text: "  allowedDomains: [" },
    { text: "'api.openai.com'", kind: "string" },
    { text: ", " },
    { text: "'*.vercel.app'", kind: "string" },
    { text: "']," }
  ],
  [{ text: "  // Credentials injected on egress - never in sandbox", kind: "comment" }],
  [{ text: "  transformations: [{" }],
  [{ text: "    domain: " }, { text: "'api.openai.com'", kind: "string" }, { text: "," }],
  [
    { text: "    headers: { Authorization: " },
    { text: "'Bearer $OPENAI_API_KEY'", kind: "string" },
    { text: " }" }
  ],
  [{ text: "  }]," }],
  [{ text: "});" }]
];
