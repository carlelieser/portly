import { expect, test } from "@playwright/test";

import { publish, signedReport } from "./relay-client";

test("shows live reports on the landing page and leads to the feed", async ({
  page,
}) => {
  const game = `Landing ${Date.now()}`;
  await publish(signedReport({ game, title: "Shown on the landing page" }));

  await page.goto("/#/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Community port progress/ }),
  ).toBeVisible();
  await expect(
    page.getByTestId("report-card").filter({ hasText: game }).first(),
  ).toBeAttached();

  await page.getByRole("link", { name: "Browse ports", exact: true }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Reports" }),
  ).toBeVisible();
});

test("jumps to mirror instructions from the footer", async ({ page }) => {
  await page.goto("/#/");

  await page.getByRole("link", { name: "Mirror it" }).click();

  await expect(
    page.getByRole("heading", { name: "Mirror it" }),
  ).toBeInViewport();
});
