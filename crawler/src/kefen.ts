import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function test() {
  // Profile directory owned by `automation`
  const userDataDir = path.join(
    process.env.HOME || "/Users/automation",
    "Library/Caches/pw-test-profile"
  );

  // Ensure directory exists and is writable
  fs.mkdirSync(userDataDir, { recursive: true });

  console.log("Using profile:", userDataDir);

  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,           // show real Chrome window
    channel: "chrome",         // use Chrome-for-Testing if available
    args: ["--start-maximized"]
  });

  const page = await context.newPage();
  await page.goto("https://example.com");

  console.log("✅ Chrome launched successfully.");
  console.log("Leave this open for 30 seconds…");

  await new Promise(res => setTimeout(res, 30_000));

  await context.close();
  console.log("Closed cleanly.");
}

test().catch(err => {
  console.error("❌ Playwright failed:", err);
  process.exit(1);
});
