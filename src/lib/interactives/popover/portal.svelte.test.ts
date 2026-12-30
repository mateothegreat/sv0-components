import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import DefaultPortal from "./fixtures/default-portal.svelte";

test("default Popover.Content renders its children when opened, through the portal", async () => {
  render(DefaultPortal);
  await page.getByTestId("default-trigger").click();
  await expect.element(page.getByTestId("default-content")).toBeVisible();
  // The content is moved to the body, outside the component's own markup.
  const inBody = document.body.querySelector("[data-testid='default-content']");
  expect(inBody).not.toBeNull();
});
