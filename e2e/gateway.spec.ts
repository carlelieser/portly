import { readFile } from "node:fs/promises";
import path from "node:path";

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

  await page.getByRole("link", { name: "Browse ports", exact: true }).click();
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

test("shows the CID a DNSLink domain serves", async ({ page }) => {
  // Stand in for a gateway answering on a custom domain.
  await page.route("https://portly.example/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    await route.fulfill({
      body: await readFile(path.join("dist", file)),
      contentType: file.endsWith(".js")
        ? "text/javascript"
        : file.endsWith(".css")
          ? "text/css"
          : "text/html",
      headers: { "x-ipfs-path": `/ipfs/${GATEWAY_CID}/${file}` },
    });
  });

  await page.goto("https://portly.example/");

  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Served from portly.example");
  await expect(footer).toContainText(GATEWAY_CID.slice(0, 8));
});

test("shows the Arweave transaction on an ar.io sandbox subdomain", async ({
  page,
}) => {
  const tx = "k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4";
  const origin =
    "https://spfz5emgukdd7l2wjfgzi4nef6bzxjvpqh5cidioxdxhuuzv5hpa.turbo-gateway.com";
  // Stand in for an ar.io gateway serving the upload's manifest.
  await page.route(`${origin}/**`, async (route) => {
    const { pathname } = new URL(route.request().url());
    const file = pathname.slice(`/${tx}/`.length) || "index.html";
    await route.fulfill({
      body: await readFile(path.join("dist", file)),
      contentType: file.endsWith(".js")
        ? "text/javascript"
        : file.endsWith(".css")
          ? "text/css"
          : "text/html",
    });
  });

  await page.goto(`${origin}/${tx}/?#/about`);

  await expect(page.locator("#mirror")).toContainText("Arweave TX");
  await expect(page.locator("#mirror")).not.toContainText(
    "isn't served from IPFS",
  );
  await expect(page.getByRole("contentinfo")).toContainText(tx.slice(0, 8));
});
