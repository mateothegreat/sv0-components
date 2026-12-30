import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import Picker from "./fixtures/picker.svelte";

test("shows the detail label next to the name on the trigger", async () => {
  render(Picker, { detail: "Xhigh" } as never);
  await expect.element(page.getByText("Xhigh")).toBeInTheDocument();
});

test("shows the selected model name on the trigger", async () => {
  render(Picker);
  await expect.element(page.getByRole("button", { name: "Claude Sonnet 5.5" })).toBeInTheDocument();
});

test("opens a list of every model when the name is clicked", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  const options = page.getByRole("option");
  await expect.element(options.first()).toBeVisible();
  await expect.element(page.getByRole("option", { name: /GPT-6.1 Sol/ })).toBeVisible();
  await expect.element(page.getByRole("option", { name: /Mistral Large 4/ })).toBeVisible();
});

test("the trigger shows an open state while the list is showing", async () => {
  render(Picker);
  const trigger = page.getByRole("button", { name: "Claude Sonnet 5.5" });
  await expect.element(trigger).toHaveAttribute("data-state", "closed");
  await trigger.click();
  await expect.element(trigger).toHaveAttribute("data-state", "open");
  await page.getByRole("searchbox").fill("gpt");
  await page.getByRole("option", { name: /GPT-6.1 Sol/ }).click();
  await expect.element(page.getByRole("button", { name: "GPT-6.1 Sol" })).toHaveAttribute("data-state", "closed");
});

test("filters the list as you type", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  await page.getByRole("searchbox").fill("mistral");
  await expect.element(page.getByRole("option", { name: /Mistral Large 4/ })).toBeVisible();
  await expect.element(page.getByRole("option", { name: /GPT-6.1 Sol/ })).not.toBeInTheDocument();
});

test("chooses a model with a click, updates the value, and closes", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  await page.getByRole("option", { name: /GPT-6.1 Sol/ }).click();
  await expect.element(page.getByRole("button", { name: "GPT-6.1 Sol" })).toBeInTheDocument();
  await expect.element(page.getByTestId("value")).toHaveTextContent("gpt");
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
});

test("chooses with the arrow keys and Enter", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  const search = page.getByRole("searchbox");
  await search.click();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await expect.element(page.getByTestId("value")).toHaveTextContent("gpt");
});

test("closes on Escape without changing the model", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  const search = page.getByRole("searchbox");
  await search.click();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
  await expect.element(page.getByTestId("value")).toHaveTextContent("sonnet");
});

test("shows the empty message when nothing matches", async () => {
  render(Picker);
  await page.getByRole("button", { name: "Claude Sonnet 5.5" }).click();
  await page.getByRole("searchbox").fill("zzz");
  await expect.element(page.getByText("No models match")).toBeVisible();
});
