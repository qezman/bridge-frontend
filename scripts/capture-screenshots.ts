// Screenshots every screen and resilience state in both themes (env: BASE_URL, STANDBY_URL, THEMES, ONLY, READ_ONLY)

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { chromium, type BrowserContext, type Page } from "playwright";

type Theme = "light" | "dark";
type Scenario = (page: Page, theme: Theme, context: BrowserContext) => Promise<void>;

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const STANDBY = process.env.STANDBY_URL;
const OUT = process.env.OUT_DIR ?? fileURLToPath(new URL("../docs/screenshots", import.meta.url));
const THEMES = (process.env.THEMES ?? "light,dark").split(",") as Theme[];
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 860 };

const API = /\/(transfers|rates|health)(\/|\?|$)/;
const isApi = (url: string) => API.test(new URL(url).pathname + new URL(url).search);

async function shot(page: Page, theme: Theme, name: string, { fullPage = true } = {}) {
  const dir = path.join(OUT, theme);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  await page.waitForTimeout(350); // let entrance motion settle

  if (fullPage) {
    // Grow the viewport to the page height so the fixed tab bar sits at the bottom
    const viewport = page.viewportSize() ?? MOBILE;
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({
      width: viewport.width,
      height: Math.max(height, viewport.height),
    });
    await page.screenshot({ path: file });
    await page.setViewportSize(viewport);
  } else {
    await page.screenshot({ path: file });
  }
  console.log(`  saved ${theme}/${name}.png`);
}

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole("heading", { level: 1, name }).waitFor();

async function fillAmount(page: Page, amount = "150") {
  await page.goto(`${BASE}/`);
  await heading(page, "How much are you sending?");
  const input = page.getByLabel("You send", { exact: true });
  await input.fill(amount);
  await input.blur();
}

async function fillRecipient(page: Page) {
  await page.getByRole("button", { name: "Continue" }).click();
  await heading(page, "Who are you sending to?");
  await page.getByLabel("Full name").fill("Adaeze Okafor");
  await page.getByRole("combobox", { name: "Bank" }).fill("acce");
  await page.getByRole("option", { name: "Access Bank" }).click();
  await page.getByLabel("Account number").fill("0123456789");
}

async function toReview(page: Page) {
  await fillAmount(page);
  await fillRecipient(page);
  await page.getByRole("button", { name: "Review transfer" }).click();
  await heading(page, "Check and send");
}

const sendButton = (page: Page) => page.getByRole("button", { name: /^Send \d/ });

// Each scenario gets a fresh browser context, so in-memory state is clean
const scenarios: Record<string, Scenario> = {
  "01-send-amount": async (page, theme) => {
    await fillAmount(page);
    await shot(page, theme, "01-send-amount");
  },

  "02-send-amount-error": async (page, theme) => {
    await fillAmount(page, "5");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByText("The smallest amount you can send is 10.00 GBP.").waitFor();
    await shot(page, theme, "02-send-amount-error");
  },

  "03-send-amount-loading": async (page, theme) => {
    await page.route("**/rates", () => {}); // never answers
    await page.goto(`${BASE}/`);
    await page.locator(".skeleton").first().waitFor();
    await shot(page, theme, "03-send-amount-loading");
  },

  "04-send-rates-error": async (page, theme) => {
    await page.route("**/rates", (route) => route.abort("internetdisconnected"));
    await page.goto(`${BASE}/`);
    await page.getByText("We couldn't load today's rates").waitFor();
    await shot(page, theme, "04-send-rates-error");
  },

  "05-send-recipient": async (page, theme) => {
    await fillAmount(page);
    await fillRecipient(page);
    await shot(page, theme, "05-send-recipient");
  },

  "06-send-recipient-bank-search": async (page, theme) => {
    await fillAmount(page);
    await page.getByRole("button", { name: "Continue" }).click();
    await heading(page, "Who are you sending to?");
    await page.getByLabel("Full name").fill("Adaeze Okafor");
    await page.getByRole("combobox", { name: "Bank" }).fill("ban");
    await page.getByRole("listbox").waitFor();
    await shot(page, theme, "06-send-recipient-bank-search", { fullPage: false });
  },

  "07-send-recipient-errors": async (page, theme) => {
    await fillAmount(page);
    await page.getByRole("button", { name: "Continue" }).click();
    await heading(page, "Who are you sending to?");
    await page.getByLabel("Full name").fill("Ada");
    await page.getByLabel("Account number").fill("01234");
    await page.getByRole("button", { name: "Review transfer" }).click();
    await page.getByText("Account numbers have 10 digits.").waitFor();
    await shot(page, theme, "07-send-recipient-errors");
  },

  "08-send-review": async (page, theme) => {
    await toReview(page);
    await shot(page, theme, "08-send-review");
  },

  "09-status-journey": async (page, theme) => {
    await toReview(page);
    await sendButton(page).click();
    await heading(page, "Transfer sent");
    await shot(page, theme, "09-status-sent");
    await page
      .getByRole("heading", { level: 1, name: /On its way to/ })
      .waitFor({ timeout: 15_000 });
    await shot(page, theme, "10-status-processing");
    await page
      .getByRole("heading", { level: 1, name: /Delivered to/ })
      .waitFor({ timeout: 30_000 });
    await page.waitForTimeout(900); // the arrival moment
    await shot(page, theme, "11-status-delivered");
  },

  "12-status-loading": async (page, theme) => {
    await page.route(/\/transfers\/[0-9a-f-]+$/, () => {});
    await page.goto(`${BASE}/track/${randomUUID()}`);
    await page.locator(".skeleton").first().waitFor();
    await shot(page, theme, "12-status-loading");
  },

  "13-status-not-found": async (page, theme) => {
    await page.goto(`${BASE}/track/${randomUUID()}`);
    await heading(page, "We can't find that transfer");
    await shot(page, theme, "13-status-not-found");
  },

  "14-activity": async (page, theme) => {
    await page.goto(`${BASE}/activity`);
    await page.getByRole("list", { name: "Recent transfers" }).waitFor();
    await shot(page, theme, "14-activity");
  },

  "15-activity-loading": async (page, theme) => {
    await page.route(/\/transfers\?/, () => {});
    await page.goto(`${BASE}/activity`);
    await page.locator(".skeleton").first().waitFor();
    await shot(page, theme, "15-activity-loading");
  },

  "16-activity-empty": async (page, theme) => {
    await page.route(/\/transfers\?/, (route) =>
      route.fulfill({
        json: { transfers: [], served_by_region: "eu-west-1" },
        headers: { "x-served-by-region": "eu-west-1" },
      }),
    );
    await page.goto(`${BASE}/activity`);
    await page.getByText("No transfers yet").waitFor();
    await shot(page, theme, "16-activity-empty");
  },

  "17-activity-error": async (page, theme) => {
    await page.route(/\/transfers\?/, (route) => route.abort("internetdisconnected"));
    await page.goto(`${BASE}/activity`);
    await page.getByText("We couldn't load your activity").waitFor();
    await shot(page, theme, "17-activity-error");
  },

  "18-region-sheet": async (page, theme) => {
    await page.goto(`${BASE}/`);
    await page.getByRole("button", { name: /Served from/ }).click();
    await page.getByRole("dialog", { name: "Where Bridge runs" }).waitFor();
    await shot(page, theme, "18-region-sheet", { fullPage: false });
  },

  "19-recovery-checking": async (page, theme) => {
    await toReview(page);
    await page.route("**/transfers", (route) =>
      route.request().method() === "POST" ? route.abort("connectionreset") : route.continue(),
    );
    await sendButton(page).click();
    await page.getByText(/Checking again in/).waitFor();
    await shot(page, theme, "19-recovery-checking");
  },

  "20-recovery-offline": async (page, theme, context) => {
    await toReview(page);
    await context.setOffline(true);
    await sendButton(page).click();
    await page.getByText(/You're offline/).waitFor();
    await shot(page, theme, "20-recovery-offline");
    // Back online: the same key is retried and the transfer goes through
    await context.setOffline(false);
    await heading(page, "Transfer sent");
  },

  "21-recovery-stalled": async (page, theme) => {
    await page.clock.install();
    await toReview(page);
    await page.route("**/transfers", (route) =>
      route.request().method() === "POST" ? route.abort("timedout") : route.continue(),
    );
    await sendButton(page).click();
    for (let i = 0; i < 8; i += 1) {
      await page.clock.runFor(16_000);
      await page.waitForTimeout(150);
    }
    await page.getByText("We still couldn't confirm your transfer.").waitFor();
    await shot(page, theme, "21-recovery-stalled");
  },

  "22-region-switched": async (page, theme) => {
    if (!STANDBY) return console.log("  skipped (set STANDBY_URL)");
    const standby = STANDBY;
    await fillAmount(page);
    await page.getByText("eu-west-1").first().waitFor();
    // Fail over: from now on every API call is answered by the other region
    await page.route(
      (url) => isApi(url.href),
      async (route) => {
        const url = route.request().url().replace(BASE, standby);
        await route.continue({ url });
      },
    );
    await page.getByRole("link", { name: "Activity" }).first().click();
    await page.getByText("We moved to a backup server. Everything is working.").waitFor();
    await page.waitForTimeout(250);
    await shot(page, theme, "22-region-switched", { fullPage: false });
  },

  "23-read-only-amount": async (page, theme) => {
    if (!process.env.READ_ONLY) return console.log("  skipped (set READ_ONLY=1)");
    await fillAmount(page);
    await page.getByText("Sending is briefly paused", { exact: true }).waitFor();
    await shot(page, theme, "23-read-only-amount");
  },

  "24-read-only-review": async (page, theme) => {
    if (!process.env.READ_ONLY) return console.log("  skipped (set READ_ONLY=1)");
    await toReview(page);
    await page.getByText("Sending is briefly paused", { exact: true }).waitFor();
    await shot(page, theme, "24-read-only-review");
  },

  "25-read-only-region-sheet": async (page, theme) => {
    if (!process.env.READ_ONLY) return console.log("  skipped (set READ_ONLY=1)");
    await page.goto(`${BASE}/`);
    await page.getByText("Sending is briefly paused", { exact: true }).waitFor();
    await page.getByRole("button", { name: /Served from/ }).click();
    await page.getByRole("dialog", { name: "Where Bridge runs" }).waitFor();
    await shot(page, theme, "25-read-only-region-sheet", { fullPage: false });
  },

  "26-desktop-amount": async (page, theme) => {
    await page.setViewportSize(DESKTOP);
    await fillAmount(page);
    await shot(page, theme, "26-desktop-amount", { fullPage: false });
  },

  "27-desktop-review": async (page, theme) => {
    await page.setViewportSize(DESKTOP);
    await toReview(page);
    await shot(page, theme, "27-desktop-review");
  },

  "28-desktop-activity": async (page, theme) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(`${BASE}/activity`);
    await page.getByRole("list", { name: "Recent transfers" }).waitFor();
    await shot(page, theme, "28-desktop-activity", { fullPage: false });
  },

  "29-desktop-status": async (page, theme) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(`${BASE}/activity`);
    await page.getByRole("list", { name: "Recent transfers" }).waitFor();
    await page.getByRole("list", { name: "Recent transfers" }).getByRole("link").first().click();
    await page
      .getByRole("heading", { level: 1, name: /Delivered to|On its way|Transfer sent/ })
      .waitFor();
    await shot(page, theme, "29-desktop-status");
  },
};

async function main() {
  const browser = await chromium.launch();
  const failures: string[] = [];
  const names = Object.keys(scenarios).filter((name) => !ONLY || ONLY.includes(name));

  for (const theme of THEMES) {
    console.log(`\n${theme}`);
    for (const name of names) {
      const context = await browser.newContext({
        viewport: MOBILE,
        deviceScaleFactor: 2,
        colorScheme: theme,
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      try {
        await scenarios[name]?.(page, theme, context);
        if (errors.length) throw new Error(`page errors: ${errors.join("; ")}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const firstLine = message.split("\n")[0];
        failures.push(`${theme}/${name}: ${firstLine}`);
        console.log(`  FAILED ${name}: ${process.env.VERBOSE ? message : firstLine}`);
      } finally {
        await context.close();
      }
    }
  }

  await browser.close();
  if (failures.length) {
    console.error(`\n${failures.length} scenario(s) failed:\n${failures.join("\n")}`);
    process.exit(1);
  }
  console.log("\nall scenarios passed");
}

await main();
