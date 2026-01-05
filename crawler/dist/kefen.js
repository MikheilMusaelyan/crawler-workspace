"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
async function test() {
    // Profile directory owned by `automation`
    const userDataDir = path_1.default.join(process.env.HOME || "/Users/automation", "Library/Caches/pw-test-profile");
    // Ensure directory exists and is writable
    fs_1.default.mkdirSync(userDataDir, { recursive: true });
    console.log("Using profile:", userDataDir);
    const context = await playwright_1.chromium.launchPersistentContext(userDataDir, {
        headless: false, // show real Chrome window
        channel: "chrome", // use Chrome-for-Testing if available
        args: ["--start-maximized"]
    });
    const page = await context.newPage();
    await page.goto("https://example.com");
    console.log("✅ Chrome launched successfully.");
    console.log("Leave this open for 30 seconds…");
    await new Promise(res => setTimeout(res, 30000));
    await context.close();
    console.log("Closed cleanly.");
}
test().catch(err => {
    console.error("❌ Playwright failed:", err);
    process.exit(1);
});
