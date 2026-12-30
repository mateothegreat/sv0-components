import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { CommentThread, initialsOf } from "./index";
import Thread from "./fixtures/thread.svelte";

describe("initialsOf", () => {
  it("takes the first letters of up to two words", () => {
    expect(initialsOf("Ada Lovelace")).toBe("AL");
    expect(initialsOf("synccn")).toBe("S");
    expect(initialsOf("  ada   king lord ")).toBe("AK");
    expect(initialsOf("")).toBe("");
  });
});

describe("CommentThread", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Thread, { target, props: props as never });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders messages and replies as different elements", () => {
    const root = render();
    expect(root.querySelectorAll("[data-slot='comment-thread-message']")).toHaveLength(2);
    expect(root.querySelectorAll("[data-slot='comment-thread-reply']")).toHaveLength(1);
  });

  it("indents a reply with a connector line and a smaller avatar", () => {
    const root = render();
    const reply = root.querySelector("[data-slot='comment-thread-reply']") as HTMLElement;
    expect(reply.className).toContain("border-l");
    expect(reply.className).toContain("ml-[22px]");
    const avatar = reply.querySelector("span[aria-hidden='true']") as HTMLElement;
    expect(avatar.className).toContain("size-8");
    expect(avatar.textContent).toBe("Y");
  });

  it("uses the larger avatar for messages", () => {
    const root = render();
    const message = root.querySelector("[data-slot='comment-thread-message']") as HTMLElement;
    const avatar = message.querySelector("span[aria-hidden='true']") as HTMLElement;
    expect(avatar.className).toContain("size-10");
    expect(avatar.textContent).toBe("S");
  });

  it("shows the author, time and body", () => {
    const root = render();
    expect(root.textContent).toContain("Should the empty state link to the import guide");
    expect(root.textContent).toContain("1h ago");
    expect(root.textContent).toContain("Open the dialog.");
  });

  it("shows the like count and calls onLike", () => {
    let likes = 0;
    const root = render({ onLike: () => likes++ });
    const buttons = Array.from(root.querySelectorAll("button[aria-label='Like']")) as HTMLButtonElement[];
    expect(buttons.length).toBeGreaterThan(0);
    buttons[0].click();
    flushSync();
    expect(likes).toBe(1);
    expect(root.textContent).toContain("2");
  });

  it("shows a filled heart and Unlike label when liked", () => {
    const root = render({ liked: true });
    expect(root.querySelector("button[aria-label='Unlike']")).not.toBeNull();
    expect(root.querySelector("button[aria-label='Unlike']")?.getAttribute("aria-pressed")).toBe("true");
  });

  it("renders Reply only when onReply is given and calls it", () => {
    const without = render();
    expect(Array.from(without.querySelectorAll("button")).some((b) => b.textContent?.includes("Reply"))).toBe(false);
    target?.remove();
    if (instance) unmount(instance);

    let replies = 0;
    const withReply = render({ onReply: () => replies++ });
    const reply = Array.from(withReply.querySelectorAll("button")).find((b) => b.textContent?.includes("Reply")) as HTMLButtonElement;
    expect(reply).toBeDefined();
    reply.click();
    expect(replies).toBeGreaterThan(0);
    expect(withReply).toBeDefined();
  });

  it("exports Root, Message and Reply under CommentThread", () => {
    expect(CommentThread.Root).toBeTypeOf("function");
    expect(CommentThread.Message).toBeTypeOf("function");
    expect(CommentThread.Reply).toBeTypeOf("function");
  });
});
