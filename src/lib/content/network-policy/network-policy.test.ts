import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/svelte";
import { linesToText, tokenClass } from "./code";
import { NetworkPolicy } from "./index";
import { defaultNetworkPolicyFeatures, defaultNetworkPolicyLines } from "./defaults";

describe("network policy code helpers", () => {
  it("joins tokens per line and keeps blank lines", () => {
    expect(
      linesToText([[{ text: "a" }, { text: "b", kind: "keyword" }], [], [{ text: "c" }]])
    ).toBe("ab\n\nc");
  });

  it("maps token kinds to colour classes", () => {
    expect(tokenClass("keyword")).toBe("text-purple-600 dark:text-purple-400");
    expect(tokenClass("string")).toBe("text-green-700 dark:text-green-500");
    expect(tokenClass("method")).toBe("text-green-700 dark:text-green-500");
    expect(tokenClass("comment")).toBe("text-muted-foreground");
    expect(tokenClass()).toBe("text-foreground");
  });
});

describe("NetworkPolicy.Root", () => {
  it("renders header, every feature row and the code sample", () => {
    const { container } = render(NetworkPolicy.Root, {
      props: {
        title: "Network Firewall with Credentials Brokering",
        description: "Control egress traffic.",
        features: defaultNetworkPolicyFeatures,
        lines: defaultNetworkPolicyLines
      }
    });

    expect(screen.getByText("Network Firewall with Credentials Brokering")).toBeTruthy();
    expect(screen.getByText("Enterprise-grade security")).toBeTruthy();
    expect(screen.getByText("Dynamic policies:")).toBeTruthy();
    expect(screen.getByText("Live policy updates")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="network-policy-feature-item"]').length).toBe(4);
    expect(container.querySelectorAll('[data-slot="network-policy-code-line"]').length).toBe(
      defaultNetworkPolicyLines.length
    );
    expect(screen.getByLabelText("Copy code snippet")).toBeTruthy();
  });
});
