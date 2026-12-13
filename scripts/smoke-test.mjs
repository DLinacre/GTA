import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { chromium as playwright } from "@playwright/test";
import chromium from "@sparticuz/chromium";

const require = createRequire(import.meta.url);
const base = process.env.BASE_URL || "http://localhost:3000";
const testPwa = process.env.TEST_PWA === "1";
let server;
let browser;

async function ready() {
  try {
    const response = await fetch(base, {
      method: "HEAD",
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

if (!process.env.BASE_URL && !(await ready())) {
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "0.0.0.0"],
    { stdio: "ignore" },
  );
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await ready()) break;
    if (server.exitCode !== null)
      throw new Error(
        "The production server exited. Run npm run build before npm test.",
      );
    await new Promise((done) => setTimeout(done, 500));
  }
  if (!(await ready())) {
    server.kill("SIGTERM");
    throw new Error("The production server did not become ready on port 3000.");
  }
}

if (process.platform === "linux" && !process.env.CHROMIUM_PATH) {
  if (!existsSync("/tmp/al2023/lib/libnss3.so")) {
    await require("@sparticuz/chromium/build/lambdafs.js").default.inflate(
      resolve("node_modules/@sparticuz/chromium/bin/al2023.tar.br"),
    );
  }
  process.env.LD_LIBRARY_PATH = ["/tmp/al2023/lib", process.env.LD_LIBRARY_PATH]
    .filter(Boolean)
    .join(":");
}

try {
  browser = await playwright.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (process.platform === "linux"
        ? await chromium.executablePath()
        : undefined),
    args: process.env.CHROMIUM_PATH ? ["--no-sandbox"] : chromium.args,
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "WELCOME TO VICE CITY." }).waitFor();
  assert.equal(await page.locator(".resource-card").count(), 3);
  assert.equal(await page.locator(".executable-panel").count(), 1);
  assert.equal(
    await page
      .getByRole("button", { name: "No download available" })
      .isDisabled(),
    true,
  );
  assert.ok(
    (await page
      .getByText("Not independently verified", { exact: true })
      .count()) >= 1,
  );
  assert.ok(
    (await page.getByText("Not performed", { exact: true }).count()) >= 1,
  );
  assert.equal(
    await page
      .locator(".badge")
      .filter({ hasText: /^(SAFE|VERIFIED)$/ })
      .count(),
    0,
  );

  await page.getByRole("searchbox").fill("torrent");
  assert.equal(await page.locator(".resource-card").count(), 1);
  assert.equal(
    await page.locator(".resource-card h3").innerText(),
    "qBittorrent",
  );
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.getByRole("button", { name: "Executables", exact: true }).click();
  assert.equal(await page.locator(".resource-card").count(), 0);
  assert.equal(await page.locator(".executable-panel").count(), 1);
  await page
    .getByRole("button", { name: "All resources", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Installation & security", exact: true })
    .click();
  await page.locator("#vodka-details").waitFor();
  await page
    .getByRole("button", { name: "Installation & instructions", exact: true })
    .click();
  await page.locator("#qbittorrent-details").waitFor();
  await page
    .getByRole("button", { name: "Game information & ownership", exact: true })
    .click();
  await page.locator("#game-details").waitFor();

  const links = await page
    .locator("a[href]")
    .evaluateAll((anchors) =>
      anchors.map((anchor) => ({
        href: anchor.getAttribute("href"),
        target: anchor.getAttribute("target"),
        rel: anchor.getAttribute("rel"),
      })),
    );
  for (const link of links) {
    assert.notEqual(link.href, "#");
    assert.ok(!link.href?.startsWith("javascript:"));
    if (link.href?.startsWith("#"))
      assert.equal(
        (await page.locator(link.href).count()) > 0,
        true,
        `Missing anchor ${link.href}`,
      );
    if (link.href?.startsWith("https://")) {
      assert.equal(link.target, "_blank");
      assert.ok(link.rel?.includes("noopener"));
      assert.ok(link.rel?.includes("noreferrer"));
    }
  }
  const external = new Set(
    links
      .filter((link) => link.href?.startsWith("https://"))
      .map((link) => link.href),
  );
  for (const href of [
    "https://github.com/DLinacre/GTA",
    "https://github.com/DLinacre/GTA/issues",
    "https://github.com/skuza-oss/vodka/releases/download/v0.7.0/VODKA-Setup.exe",
    "https://github.com/skuza-oss/vodka/releases/download/v0.7.0/SHA256SUMS.txt",
    "https://www.qbittorrent.org/",
    "https://sourceforge.net/projects/qbittorrent/files/qbittorrent-win32/",
    "https://www.rockstargames.com/VI",
  ])
    assert.ok(external.has(href), `Missing external link ${href}`);

  await page.getByRole("button", { name: "Copy VODKA download link" }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "https://github.com/skuza-oss/vodka/releases/download/v0.7.0/VODKA-Setup.exe",
  );
  await page
    .getByRole("button", { name: "Copy qBittorrent official website link" })
    .click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "https://www.qbittorrent.org/",
  );
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page
    .getByRole("button", { name: "01 Get the essentials", exact: false })
    .click();
  await page.locator("#step-01").waitFor();

  const data = Buffer.from("vice-city-local-hash-test");
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "test.txt", mimeType: "text/plain", buffer: data });
  await page.locator(".hash-result code").waitFor();
  const expected = createHash("sha256").update(data).digest("hex");
  assert.equal(await page.locator(".hash-result code").innerText(), expected);
  await page.getByLabel("Expected SHA-256").fill("0".repeat(64));
  await page
    .getByText("Mismatch — this file does not match your supplied checksum.")
    .waitFor();
  await page.getByLabel("Expected SHA-256").fill(expected);
  await page
    .getByText("Match — the file matches your supplied checksum.")
    .waitFor();
  await page.getByRole("button", { name: "Copy calculated SHA-256" }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    expected,
  );

  await page
    .getByRole("button", { name: "Can I download GTA VI from this hub?" })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "Can I download GTA VI from this hub?" })
      .getAttribute("aria-expanded"),
    "true",
  );
  await page.getByRole("button", { name: "Install app", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);

  for (const path of [
    "/manifest.webmanifest",
    "/sw.js",
    "/offline",
    "/robots.txt",
    "/sitemap.xml",
    "/icons/icon.svg",
    "/images/vice-city-hero.webp",
    "/images/vice-city-card.webp",
  ]) {
    assert.equal(
      (await page.request.get(new URL(path, base).href)).status(),
      200,
      path,
    );
  }
  const manifest = await (
    await page.request.get(new URL("/manifest.webmanifest", base).href)
  ).json();
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons)
    assert.equal(
      (await page.request.get(new URL(icon.src, base).href)).status(),
      200,
      icon.src,
    );

  if (testPwa) {
    await page.evaluate(() =>
      Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Service worker did not activate")),
            15000,
          ),
        ),
      ]),
    );
    await page.waitForFunction(() =>
      Boolean(navigator.serviceWorker.controller),
    );
    const cdp = await context.newCDPSession(page);
    const installability = await cdp.send("Page.getInstallabilityErrors");
    assert.deepEqual(installability.installabilityErrors, []);
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page
      .getByRole("heading", { name: "WELCOME TO VICE CITY." })
      .waitFor();
    await context.setOffline(false);
  }

  for (const width of [320, 375, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(base, { waitUntil: "networkidle" });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      true,
      `Horizontal overflow at ${width}px`,
    );
    const titleRight = await page
      .locator("#hero-title > span")
      .evaluate((element) => element.getBoundingClientRect().right);
    assert.ok(titleRight <= width, `Hero title clips at ${width}px`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.locator("#mobile-nav").waitFor();
  await page
    .locator("#mobile-nav")
    .getByRole("link", { name: "Downloads", exact: true })
    .click();
  assert.equal(await page.locator("#mobile-nav").count(), 0);
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.getByRole("button", { name: "Back to top" }).waitFor();
  await page.getByRole("button", { name: "Back to top" }).click();
  await page.waitForFunction(() => window.scrollY < 5);
  assert.deepEqual(errors, []);
  console.log(
    `PASS: desktop/mobile layouts, navigation, filters, links, clipboard, theme persistence, checksum match/mismatch, security states${testPwa ? ", PWA installability and offline reload" : ", PWA assets"}, and no browser errors.`,
  );
} finally {
  await browser?.close();
  server?.kill("SIGTERM");
}
