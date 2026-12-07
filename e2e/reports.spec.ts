import { expect, test } from "@playwright/test";

import { publish, signedReport } from "./relay-client";

function uniqueGame(name: string): string {
  return `${name} ${Date.now()}-${Math.round(Math.random() * 1e6)}`;
}

test("shows stored reports from the relay, one card per port", async ({
  page,
}) => {
  const game = uniqueGame("Sonic Mania");
  await publish(
    signedReport({ game, status: "in-progress", title: "Boots to title" }),
  );
  await publish(
    signedReport({ game, status: "playable", title: "Act 2 audio fixed" }),
  );

  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);

  const cards = page.getByTestId("report-card");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(game);
  await expect(
    page.getByRole("button", { name: "Relay status: 1/1 relays" }),
  ).toBeVisible();
});

test("adds reports published while the page is open", async ({ page }) => {
  await page.goto("/#/reports");
  await expect(page.getByLabel("Loading reports")).toBeHidden();
  const game = uniqueGame("Perfect Dark");

  await publish(signedReport({ game, title: "Runs at full speed" }));

  await expect(
    page.getByRole("region", { name: "Live reports" }),
  ).toContainText(game);
});

test("filters by status from the filter menu and keeps it in the URL", async ({
  page,
}) => {
  const game = uniqueGame("Jak II");
  await publish(signedReport({ game, status: "complete" }));
  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);
  await expect(page.getByTestId("report-card")).toHaveCount(1);

  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("menuitem", { name: /^Status/ }).click();
  await page.getByRole("menuitemradio", { name: "Abandoned" }).click();

  await expect(page).toHaveURL(/status=abandoned/);
  await expect(
    page.getByRole("heading", { name: "No ports match these filters" }),
  ).toBeVisible();
});

test("shows reports from the browser cache when relays are unreachable", async ({
  page,
}) => {
  const game = uniqueGame("Ocarina");
  await publish(signedReport({ game }));
  await page.goto(`/#/reports?q=${encodeURIComponent(game)}`);
  await expect(page.getByTestId("report-card")).toHaveCount(1);

  await page.routeWebSocket(/localhost:7778/, (socket) => socket.close());
  await page.reload();

  await expect(page.getByTestId("report-card")).toHaveCount(1);
  await expect(
    page.getByText("Relays are unreachable. Showing cached reports."),
  ).toBeVisible({ timeout: 15_000 });
});
