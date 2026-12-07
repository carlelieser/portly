import { expect, test } from "@playwright/test";

import { publish, signedReport } from "./relay-client";

test("opens a port from the feed with its reports and history", async ({
  page,
}) => {
  const game = `Port Page ${Date.now()}`;
  await publish(
    signedReport({ game, status: "in-progress", title: "Menus work" }),
  );
  await publish(signedReport({ game, status: "playable", title: "Beatable" }));

  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);
  await page.getByTestId("report-card").click();

  await expect(
    page.getByRole("heading", { level: 1, name: game }),
  ).toBeVisible();
  await expect(page.getByText("1 of 2 authors agree")).toBeVisible();

  await page.getByRole("tab", { name: "History" }).click();
  await expect(
    page.getByRole("list", { name: "History" }).getByRole("listitem"),
  ).toHaveCount(2);

  await page.getByRole("link", { name: /Update this port/ }).click();
  await expect(page.getByRole("combobox", { name: "Game" })).toHaveText(game);
});
