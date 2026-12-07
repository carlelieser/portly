import { expect, test, type Page } from "@playwright/test";

async function choose(page: Page, group: string, option: string) {
  await page
    .getByRole("radiogroup", { name: group })
    .getByRole("radio", { name: option })
    .click();
}

test("publishes a report and shows it in the feed", async ({ page }) => {
  const game = `Submitted Game ${Date.now()}`;
  await page.goto("/#/submit");

  await page.getByRole("combobox", { name: "Game" }).click();
  await page.getByPlaceholder("Search or type a game").fill(game);
  await page.keyboard.press("Escape");
  await choose(page, "Platform", "Linux");
  await page
    .getByRole("textbox", { name: "Project", exact: true })
    .fill("e2e-port");
  await choose(page, "Project type", "Source port");
  await choose(page, "Status", "In progress");
  await page
    .getByLabel("Headline", { exact: true })
    .fill("Renders the first level");
  await page
    .getByLabel("Source link", { exact: true })
    .fill("https://codeberg.org/example/e2e");
  await page.getByLabel(/legally obtained game files/).check();
  await page.getByRole("button", { name: "Publish" }).click();

  await expect(page.getByText("Report published")).toBeVisible();

  await page.goto("/#/reports");
  await expect(
    page.getByTestId("report-card").filter({ hasText: game }),
  ).toBeVisible();
});
