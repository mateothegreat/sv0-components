import { describe, expect, test } from "vitest";
import { popover } from "./popover.svelte";

/** Waits for the attachment's async positioning to settle. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

const setup = () => {
  const reference = document.createElement("button");
  reference.style.cssText = "position:absolute;left:100px;top:100px;width:80px;height:30px;";
  const node = document.createElement("div");
  node.style.cssText = "width:120px;height:40px;";
  document.body.append(reference, node);
  const cleanup = () => {
    reference.remove();
    node.remove();
  };
  return { reference, node, cleanup };
};

describe("popover attachment", () => {
  test("positions the node below the reference by default", async () => {
    const { reference, node, cleanup } = setup();
    const attachment = popover(node, { reference });
    await settle();
    expect(node.getAttribute("data-placement")).toBe("bottom");
    expect(Number.parseFloat(node.style.top)).toBeGreaterThan(100);
    attachment.destroy();
    cleanup();
  });

  test("destroy called before the first positioning finishes stops repositioning", async () => {
    const { reference, node, cleanup } = setup();
    const attachment = popover(node, { reference });
    attachment.destroy();
    await settle();

    // Moving the reference and firing resize should not move a destroyed popover.
    reference.style.top = "400px";
    window.dispatchEvent(new Event("resize"));
    await settle();

    expect(Number.parseFloat(node.style.top)).toBeLessThan(200);
    cleanup();
  });

  test("destroy stops auto-updating after positioning has finished", async () => {
    const { reference, node, cleanup } = setup();
    const attachment = popover(node, { reference });
    await settle();
    const before = node.style.top;
    attachment.destroy();

    reference.style.top = "400px";
    window.dispatchEvent(new Event("resize"));
    await settle();

    expect(node.style.top).toBe(before);
    cleanup();
  });

  test("repeated update calls leave only one live auto-update", async () => {
    const { reference, node, cleanup } = setup();
    const attachment = popover(node, { reference });
    attachment.update({ reference });
    attachment.update({ reference });
    attachment.update({ reference });
    await settle();
    attachment.destroy();

    reference.style.top = "400px";
    window.dispatchEvent(new Event("resize"));
    await settle();

    expect(Number.parseFloat(node.style.top)).toBeLessThan(200);
    cleanup();
  });
});
