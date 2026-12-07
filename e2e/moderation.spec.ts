import { expect, test } from "@playwright/test";

import { publish, signedReport } from "./relay-client";

test("muting an author hides their reports until unmuted", async ({ page }) => {
  const game = `Moderation ${Date.now()}`;
  await publish(
    signedReport({ game, status: "in-progress", title: "Menus work" }),
  );
  await publish(signedReport({ game, status: "playable", title: "Beatable" }));

  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);
  await page.getByTestId("report-card").click();
  await page.getByRole("tab", { name: "Reports (2)" }).click();
  await page
    .getByRole("listitem")
    .filter({ hasText: "Beatable" })
    .getByRole("button", { name: "Report actions" })
    .click();
  await page.getByRole("menuitem", { name: "Mute author" }).click();

  await expect(page.getByRole("tab", { name: "Reports (1)" })).toBeVisible();
  await page.getByRole("tab", { name: "Overview" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Menus work" }),
  ).toBeVisible();

  await page.goto("/#/settings?tab=curation");
  const muted = page.getByRole("list", { name: "Muted authors" });
  await expect(muted.getByRole("listitem")).toHaveCount(1);
  await muted.getByRole("button", { name: /Remove/ }).click();

  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);
  await page.getByTestId("report-card").click();
  await expect(page.getByRole("tab", { name: "Reports (2)" })).toBeVisible();
});
