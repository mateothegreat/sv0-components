import { describe, it, expect, afterEach } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { Wizard, WizardState, useWizard, type WizardStep } from "./index";
import StepFixture from "./fixtures/step.svelte";

const step = (id: string, validate?: WizardStep["validate"]): WizardStep => ({
  id,
  title: `Title ${id}`,
  validate,
  component: StepFixture
});

describe("WizardState", () => {
  it("starts on the first step with only that step reachable", () => {
    const state = new WizardState([step("a"), step("b"), step("c")]);
    expect(state.index).toBe(0);
    expect(state.isFirst).toBe(true);
    expect(state.canGoBack).toBe(false);
    expect(state.isReachable(0)).toBe(true);
    expect(state.isReachable(1)).toBe(false);
    expect(state.canGoForward).toBe(false);
  });

  it("advances after a step validates and unlocks the next step", async () => {
    const state = new WizardState([step("a"), step("b")]);
    expect(await state.next()).toBe(true);
    expect(state.index).toBe(1);
    expect(state.isComplete(0)).toBe(true);
    expect(state.isReachable(1)).toBe(true);
    expect(state.isLast).toBe(true);
  });

  it("stays on the step and records the message when validation fails", async () => {
    const state = new WizardState([step("a", () => "Name is required.")]);
    expect(await state.next()).toBe(false);
    expect(state.index).toBe(0);
    expect(state.error).toBe("Name is required.");
    expect(state.isComplete(0)).toBe(false);
  });

  it("supports async validation", async () => {
    const state = new WizardState([
      step("a", () => new Promise((resolve) => setTimeout(() => resolve(true), 5))),
      step("b")
    ]);
    expect(await state.next()).toBe(true);
    expect(state.index).toBe(1);
  });

  it("clears a previous error once validation passes", async () => {
    let attempt = 0;
    const state = new WizardState([
      step("a", () => (attempt++ === 0 ? "try again" : true)),
      step("b")
    ]);
    await state.next();
    expect(state.error).toBe("try again");
    await state.next();
    expect(state.error).toBeNull();
    expect(state.index).toBe(1);
  });

  it("lets the user go back to a finished step and forward again without re-validating", async () => {
    let validations = 0;
    const state = new WizardState([
      step("a", () => {
        validations++;
        return true;
      }),
      step("b")
    ]);
    await state.next();
    state.back();
    expect(state.index).toBe(0);
    expect(state.canGoBack).toBe(false);
    expect(state.canGoForward).toBe(true);
    state.forward();
    expect(state.index).toBe(1);
    expect(validations).toBe(1);
  });

  it("never allows skipping ahead to an unfinished step", () => {
    const state = new WizardState([step("a"), step("b"), step("c")]);
    state.goTo(2);
    expect(state.index).toBe(0);
    state.forward();
    expect(state.index).toBe(0);
  });

  it("allows goTo a completed step and ignores goTo to the current step", async () => {
    const state = new WizardState([step("a"), step("b"), step("c")]);
    await state.next();
    await state.next();
    expect(state.index).toBe(2);
    state.goTo(0);
    expect(state.index).toBe(0);
    state.goTo(0);
    expect(state.index).toBe(0);
    state.goTo(2);
    expect(state.index).toBe(2);
  });

  it("does not move back from the first step", () => {
    const state = new WizardState([step("a")]);
    state.back();
    expect(state.index).toBe(0);
  });

  it("runs onComplete once after the last step validates and keeps the final index", async () => {
    let completed = 0;
    const state = new WizardState([step("a"), step("b")], {
      onComplete: () => {
        completed++;
      }
    });
    await state.next();
    expect(completed).toBe(0);
    await state.next();
    expect(completed).toBe(1);
    expect(state.index).toBe(1);
    expect(state.firstIncomplete).toBe(2);
    expect(state.isReachable(1)).toBe(true);
  });

  it("does not run onComplete when the last step fails validation", async () => {
    let completed = 0;
    const state = new WizardState([step("a", () => "nope")], {
      onComplete: () => {
        completed++;
      }
    });
    await state.next();
    expect(completed).toBe(0);
  });

  it("ignores next() while a previous one is still running", async () => {
    let runs = 0;
    const state = new WizardState([
      step("a", () => {
        runs++;
        return new Promise((resolve) => setTimeout(() => resolve(true), 5));
      }),
      step("b")
    ]);
    const first = state.next();
    expect(state.busy).toBe(true);
    expect(await state.next()).toBe(false);
    expect(await first).toBe(true);
    expect(runs).toBe(1);
    expect(state.busy).toBe(false);
  });

  it("reports isReachable false for out-of-range indexes", () => {
    const state = new WizardState([step("a")]);
    expect(state.isReachable(-1)).toBe(false);
    expect(state.isReachable(5)).toBe(false);
    expect(state.isComplete(5)).toBe(false);
  });
});

describe("Wizard components", () => {
  let target: HTMLElement;
  let component: ReturnType<typeof mount> | undefined;

  afterEach(() => {
    if (component) unmount(component);
    component = undefined;
    target?.remove();
  });

  const render = async (
    steps: WizardStep[],
    onComplete?: () => void
  ): Promise<HTMLElement> => {
    target = document.createElement("div");
    document.body.appendChild(target);
    const { default: Harness } = await import("./fixtures/harness.svelte");
    component = mount(Harness, { target, props: { steps, onComplete, finishLabel: "Done" } });
    flushSync();
    return target;
  };

  const button = (root: HTMLElement, label: string) =>
    Array.from(root.querySelectorAll("button")).find((b) => b.textContent?.trim() === label) as
      | HTMLButtonElement
      | undefined;

  const settle = async () => {
    for (let i = 0; i < 4; i++) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      flushSync();
    }
  };

  it("renders the first step, its title and body", async () => {
    const root = await render([step("a"), step("b")]);
    expect(root.querySelector("h3")?.textContent).toBe("Title a");
    expect(root.querySelector("[data-testid='step-body']")?.textContent).toBe("Body of a");
    expect(root.textContent).toContain("Step 1 of 2");
  });

  it("disables Back on the first step and moves through steps with Next", async () => {
    const root = await render([step("a"), step("b")]);
    expect(button(root, "Back")?.disabled).toBe(true);
    button(root, "Next")?.click();
    await settle();
    expect(root.querySelector("[data-testid='step-body']")?.textContent).toBe("Body of b");
    expect(button(root, "Back")?.disabled).toBe(false);
    expect(button(root, "Done")).toBeDefined();
  });

  it("shows the validation error and keeps the user on the step", async () => {
    const root = await render([step("a", () => "Required.")]);
    button(root, "Done")?.click();
    await settle();
    expect(root.querySelector("[role='alert']")?.textContent).toBe("Required.");
    expect(root.querySelector("[data-testid='step-body']")?.textContent).toBe("Body of a");
  });

  it("navigates back via Back and to completed steps via the navigation", async () => {
    const root = await render([step("a"), step("b"), step("c")]);
    button(root, "Next")?.click();
    await settle();
    button(root, "Back")?.click();
    await settle();
    expect(root.querySelector("[data-testid='step-body']")?.textContent).toBe("Body of a");

    const stepOneButton = root.querySelector("nav button") as HTMLButtonElement;
    expect(stepOneButton.disabled).toBe(true);
    const stepTwoButton = root.querySelectorAll("nav button")[1] as HTMLButtonElement;
    expect(stepTwoButton.disabled).toBe(false);
    stepTwoButton.click();
    await settle();
    expect(root.querySelector("[data-testid='step-body']")?.textContent).toBe("Body of b");
  });

  it("disables later steps in the navigation until reached", async () => {
    const root = await render([step("a"), step("b"), step("c")]);
    const buttons = root.querySelectorAll("nav button");
    expect((buttons[2] as HTMLButtonElement).disabled).toBe(true);
  });

  it("calls onComplete when the last step finishes", async () => {
    let done = 0;
    const root = await render([step("a")], () => {
      done++;
    });
    button(root, "Done")?.click();
    await settle();
    expect(done).toBe(1);
  });

  it("throws when a step reads the wizard outside a Root", () => {
    expect(() => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const instance = mount(StepFixture, { target: host });
      unmount(instance);
      host.remove();
    }).toThrow();
    expect(useWizard).toBeTypeOf("function");
    expect(Wizard.Root).toBeDefined();
  });
});
