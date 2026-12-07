import { expect, test } from "@playwright/test";

import { GATEWAY_CID, GATEWAY_PATH, GATEWAY_PORT } from "./gateway-port";

const GATEWAY_URL = `http://localhost:${GATEWAY_PORT}${GATEWAY_PATH}`;

test("runs under an IPFS gateway subpath", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400) missing.push(response.url());
  });

  await page.goto(GATEWAY_URL);

  await expect(
    page.getByRole("heading", { level: 1, name: /Community port progress/ }),
  ).toBeVisible();
  await expect(page.getByRole("contentinfo")).toContainText(
    GATEWAY_CID.slice(0, 8),
  );

  await page.getByRole("link", { name: /Browse ports/ }).click();
  await expect(page).toHaveURL(`${GATEWAY_URL}#/reports`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Reports" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: "Reports" }),
  ).toBeVisible();
  expect(missing).toEqual([]);
});
