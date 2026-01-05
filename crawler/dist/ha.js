"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/fetchJobs.ts
const playwright_1 = require("playwright");
const fs_1 = __importDefault(require("fs"));
const service_1 = require("./service");
// Helper to safely extract stack/message from unknown error values
function getErrorDetails(err) {
    try {
        if (err instanceof Error) {
            return err.stack || err.message || String(err);
        }
    }
    catch (_) {
        // fallthrough
    }
    try {
        return JSON.stringify(err, Object.getOwnPropertyNames(err));
    }
    catch (_) {
        return String(err);
    }
}
// Send email but don't block forever — timeout after `ms` ms and proceed.
async function sendEmailWithTimeout(subject, body, ms = 10000) {
    try {
        await Promise.race([
            (0, service_1.sendEmail)(subject, body),
            new Promise((resolve) => setTimeout(() => resolve(), ms))
        ]);
    }
    catch (e) {
        console.error("HA: sendEmailWithTimeout failed:", e);
    }
}
async function fetchUSJobs(page = 1, size = 20) {
    try {
        // --- Launch browser (visible, not headless) ---
        const browser = await playwright_1.chromium.launch({
            headless: false,
            args: ["--start-maximized"]
        });
        const context = await browser.newContext({
            viewport: null // 👈 ensures it respects full screen size
        });
        const mypage = await context.newPage();
        const url = 'https://portal.311.nyc.gov/check-status/';
        await mypage.goto(url, { waitUntil: 'networkidle' });
        // --- Interact with input field ---
        // await mypage.waitForSelector('input#address-search-box-input', { timeout: 10000 });
        // const input = mypage.locator('input#address-search-box-input').first();
        // await input.fill('2811 Batchelder Street');
        // console.log('✅ Address typed');
        await mypage.selectOption('select#Borough', { index: 2 });
        const dateInput = await mypage.waitForSelector('input[placeholder="From"]', { timeout: 10000 });
        // Fill the date directly (match its format)
        await dateInput.fill('01/01/2025'); // example date
        console.log('✅ Date filled successfully');
        await mypage.selectOption('select#ProblemArea', { index: 3 });
        await mypage.selectOption('select#Problem', { index: 10 });
        await mypage.evaluate(() => window.scrollBy(0, 400));
        const searchButton = await mypage.waitForSelector('input[value="Search"]', { timeout: 10000 });
        await searchButton.click();
        console.log('✅ Search button clicked');
        // console.log(searchButton)
        // await mypage.waitForTimeout(1000); // waits 3 seconds
        // await mypage.getByRole('link', { name: 'Complaints' }).click();
        // console.log('✅ Search button clicked');
        // await mypage.locator('li.ui-menu-item').first().click({ timeout: 10000 });
        // console.log('✅ First suggestion clicked');
        console.log("🚀 Launching SikuliX automation...");
        await (0, service_1.runSikuliAndWait)('/Users/automation/Desktop/circles.sikuli'); // ⏳ Wait for Sikuli to finish (non-blocking promise)
        // console.log("✅ Sikuli automation finished, continuing to list items...");
        // await mypage.locator('button[aria-label="Select feature"]').first().click({ timeout: 30000 });
        // console.log('clicked select feature');
        // await mypage.waitForSelector("calcite-list-item", { timeout: 30000 });
        // const items = await mypage.locator("calcite-list-item").all();
        // for (const item of items) {
        //   console.log('clicking...');
        //   // await item.click();
        // }
    }
    catch (err) {
        console.error("❌ Playwright error:", err);
    }
}
// fetchUSJobs();
const mode = process.argv[2] || "default";
const firstLaunch = process.argv[3] == "True";
console.log("🧭 Running mode:", mode);
console.log("first launch:", firstLaunch);
async function init() {
    addFlag();
    try {
        if (mode === "scroll") {
            await scrollToMap();
        }
        else {
            console.log("111111111111111");
            await circles();
            // cleanupSRAddresses();
        }
    }
    catch (err) {
        console.error("❌ Playwright crashed:", err);
        try {
            await sendEmailWithTimeout("HA: Playwright crashed", `<pre>${getErrorDetails(err)}</pre>`, 10000);
        }
        catch (e) {
            console.error("Failed to send crash email:", e);
        }
        if (mode != "scroll") {
            (0, service_1.cleanupSRAddresses)();
        }
    }
    finally {
        removeFlag();
    }
}
init();
async function scrollToMap() {
    const mypage = await (0, service_1.connectToOpenChrome)();
    if (firstLaunch) {
        await mypage.selectOption('select#Borough', { index: 2 });
        const dateInput = await mypage.waitForSelector('input[placeholder="From"]', { timeout: 10000 });
        // Fill the date directly (match its format)
        await dateInput.fill('11/01/2025'); // example date
        console.log('✅ Date filled successfully');
        await mypage.selectOption('select#ProblemArea', { index: 3 });
        await mypage.selectOption('select#Problem', { index: 10 });
        await mypage.evaluate(() => window.scrollBy(0, 400));
        const searchButton = await mypage.waitForSelector('input[value="Search"]', { timeout: 10000 });
        await searchButton.click();
        console.log('✅ Search button clicked');
    }
    // Wait for the map container to be visible rather than using blind sleeps
    try {
        await mypage.locator('.map-container').waitFor({ state: 'visible', timeout: 5000 });
        await mypage.locator('.map-container').scrollIntoViewIfNeeded();
    }
    catch (e) {
        // fallback to short sleep if the element isn't found quickly
        await mypage.waitForTimeout(500);
    }
    console.log('Scrolled to map container');
}
// Minimal process-level handlers for this daemon too. If this process
// experiences unhandled failures, try to notify the operator.
process.on('uncaughtException', async (err) => {
    console.error('HA Uncaught exception:', err);
    try {
        await sendEmailWithTimeout('HA: Uncaught exception', `<pre>${getErrorDetails(err)}</pre>`, 10000);
    }
    catch (e) {
        console.error('Failed to email from HA:', e);
    }
    setTimeout(() => process.exit(1), 1500);
});
process.on('unhandledRejection', async (r) => {
    console.error('HA Unhandled rejection:', r);
    try {
        await sendEmailWithTimeout('HA: Unhandled rejection', `<pre>${getErrorDetails(r)}</pre>`, 10000);
    }
    catch (e) {
        console.error('Failed to email from HA:', e);
    }
    setTimeout(() => process.exit(1), 1500);
});
function addFlag() {
    fs_1.default.writeFileSync("/Users/automation/automation-data/playwright_flag.txt", "running");
    console.log("🟡 Flag created: /Users/automation/automation-data/playwright_flag.txt");
}
function removeFlag() {
    if (fs_1.default.existsSync("/Users/automation/automation-data/playwright_flag.txt")) {
        fs_1.default.unlinkSync("/Users/automation/automation-data/playwright_flag.txt");
        console.log("🟢 Flag removed: Playwright finished");
    }
}
// on each circle click of their sr
async function circles() {
    const mypage = await (0, service_1.connectToOpenChrome)();
    try {
        const browse_features_button = await mypage.waitForSelector('button[aria-label="Browse features"]', { timeout: 1500 });
        await browse_features_button.click();
        const back_button = await mypage.locator('calcite-button').nth((2));
        await mypage.waitForTimeout(300);
        await back_button.click();
        await mypage.waitForTimeout(500);
        const leftArrow = mypage.locator('calcite-action[title="Previous"]');
        await leftArrow.waitFor({ state: 'visible', timeout: 1500 });
        await leftArrow.click();
    }
    catch (e) {
        console.log(e);
    }
    const array = await (0, service_1.collectSRs)();
    console.log('\n\n length=' + array.length);
    // unique addresses from each of the other people's sr circles
    const uniqueArray = Array.from(new Map(array.map(item => {
        const key = `${item.parsedAddress.house_no}|${item.parsedAddress.street}`.toLowerCase();
        return [key, item];
    })).values());
    console.log('\n\n length=' + uniqueArray.length);
    console.log("\n\n\n\nappending to addresses (unique elements)", uniqueArray);
    (0, service_1.appendSRSAddresses)(uniqueArray);
    await scrollToMap();
    // return array;
}
// try {
//   fetch("https://api.nyc.gov/geoclient/v2/search.json?input=2811%20Batchelder%20St", {
// headers: {
// "Ocp-Apim-Subscription-Key": "f6130358c84c48c096d24cb12c1f1387"  // replace with your actual key
// }
// })
// .then(response => {
// if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
// return response.json();  // parse the JSON body
// })
// .then(data => {
// console.log("✅ API response:", data);
// })
// .catch(err => {
// console.error("❌ Fetch error:", err);
// });
