import { expect, test } from "@playwright/test";

const SECTION_TITLES = [
  "status",
  "hero",
  "data",
  "lists",
  "cards",
  "bento",
  "beam",
  "terminal",
];

test("built site renders every Magic UI section without errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/#/dev/gallery");

  for (const title of SECTION_TITLES) {
    await expect(page.getByTestId(`gallery-${title}`)).toBeVisible();
  }
  expect(errors).toEqual([]);
});
