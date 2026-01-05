"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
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
        console.error("sendEmailWithTimeout failed:", e);
    }
}
// selected for a static list to collect info just for 1 time
// Step 1: Get all parent options (ProblemArea)
//  const parentOptions = await mypage.$$eval("#ProblemArea option", (opts) =>
//  opts.map((o) => o.textContent?.trim()).filter((t): t is string => Boolean(t))
// );
// // Initialize result object
// const results: Record<string, string[]> = {};
// // Step 2: Iterate through each parent option
// for (const parentText of parentOptions) {
//  console.log(`Selecting parent option: ${parentText}`);
//  // Select parent option by visible text
//  await mypage.selectOption("#ProblemArea", { label: parentText });
//  // Wait for the dependent dropdown to update
//  await mypage.waitForTimeout(500);
//  // Step 3: Get sub-options from #Problem
//  const subOptions = await mypage.$$eval("#Problem option", (opts) =>
//    opts.map((o) => o.textContent?.trim()).filter((t): t is string => Boolean(t))
//  );
//  // Save mapping
//  if(parentText){
//  results[parentText] = subOptions;
//  }
//  console.log(`→ Found ${subOptions.length} sub-options for "${parentText}"`);
// }
// console.log("✅ Final mapping:\n", JSON.stringify(results, null, 2));
const ADDRESSES_FILE = "/Users/automation/automation-data/addresses.txt";
function loadAddresses(filePath) {
    const raw = fs_1.default.readFileSync(filePath, "utf-8");
    return raw
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith("#"));
}
async function resetFiles() {
    const files = [
        "/Users/automation/automation-data/SRAddresses.txt",
        "/Users/automation/automation-data/playwright_flag.txt",
        "/Users/automation/automation-data/bis_complaints.txt",
    ];
    console.log('\n\n\n\n reseting files... \n\n\n\n');
    await Promise.all(files.map((file) => new Promise((resolve, reject) => {
        fs_1.default.writeFile(file, "", "utf8", (err) => {
            if (err)
                reject(err);
            else
                resolve();
        });
    })));
}
// Central process-level handlers: if an uncaught exception or unhandled
// rejection happens anywhere in this process, attempt to reset files and
// notify the operator by email, then exit with a non-zero code.
process.on("uncaughtException", async (err) => {
    console.error("🔥 Uncaught exception:", err);
    try {
        await resetFiles();
    }
    catch (e) {
        console.error("Failed to reset files:", e);
    }
    try {
        const body = `<pre>${getErrorDetails(err)}</pre>`;
        await sendEmailWithTimeout("CRAWLER: Uncaught Exception", body, 10000);
    }
    catch (e) {
        console.error("Failed to send error email:", e);
    }
    // small delay so logs and email can flush
    setTimeout(() => process.exit(1), 1500);
});
process.on("unhandledRejection", async (reason) => {
    console.error("🔥 Unhandled rejection:", reason);
    try {
        await resetFiles();
    }
    catch (e) {
        console.error("Failed to reset files:", e);
    }
    try {
        const body = `<pre>${getErrorDetails(reason)}</pre>`;
        await sendEmailWithTimeout("CRAWLER: Unhandled Rejection", body, 10000);
    }
    catch (e) {
        console.error("Failed to send rejection email:", e);
    }
    setTimeout(() => process.exit(1), 1500);
});
// Graceful shutdown on signals (Ctrl+C / kill)
let _shuttingDown = false;
async function gracefulShutdown(signal) {
    if (_shuttingDown)
        return;
    _shuttingDown = true;
    console.log(`🛑 Received ${signal} — running graceful shutdown (reset files + notify)`);
    try {
        await resetFiles();
    }
    catch (e) {
        console.error("Failed to reset files during shutdown:", e);
    }
    try {
        await sendEmailWithTimeout(`CRAWLER: Shutdown (${signal})`, `<pre>Shutdown signal: ${signal}\n\n${getErrorDetails(new Error('shutdown invoked'))}</pre>`, 10000);
    }
    catch (e) {
        console.error("Failed to send shutdown email:", e);
    }
    // give a brief moment for I/O to flush, then exit with conventional code
    setTimeout(() => {
        const code = signal === 'SIGINT' ? 130 : 0;
        console.log(`Exiting with code ${code}`);
        process.exit(code);
    }, 1000);
}
process.on('SIGINT', () => { void gracefulShutdown('SIGINT'); });
process.on('SIGTERM', () => { void gracefulShutdown('SIGTERM'); });
async function runForever() {
    const addresses = loadAddresses(ADDRESSES_FILE);
    if (!addresses.length) {
        throw new Error("No addresses found in addresses file");
    }
    console.log(`🔁 Loaded ${addresses.length} addresses`);
    console.log("♾️ Starting hourly batches (one full for-loop per hour)");
    while (true) {
        const batchStart = Date.now();
        console.log(`🕒 Batch started at ${new Date(batchStart).toISOString()}`);
        for (const address of addresses) {
            console.log(`\n🏁 Processing address: ${address}`);
            try {
                await checkAddress(address);
            }
            catch (err) {
                console.error(`❌ Error processing ${address}`, err);
                try {
                    await resetFiles();
                    await sendEmailWithTimeout("CRAWLER: Error processing address", `<pre>${getErrorDetails(err)}</pre>`, 10000);
                }
                catch (e) {
                    console.error("Failed to reset/send after address error:", e);
                }
                // small backoff to avoid tight error loops
                await new Promise((r) => setTimeout(r, 30000));
            }
            // small pause so we don’t hammer the site
            await new Promise(res => setTimeout(res, 2000));
        }
        const elapsed = Date.now() - batchStart;
        const hourMs = 60 * 60 * 1000;
        if (elapsed < hourMs) {
            const waitFor = hourMs - elapsed;
            console.log(`✅ Batch finished in ${Math.round(elapsed / 1000)}s — waiting ${Math.round(waitFor / 1000)}s until next batch`);
            await new Promise((r) => setTimeout(r, waitFor));
        }
        else {
            console.log(`⚠️ Batch took longer than 1 hour (${Math.round(elapsed / 1000)}s) — restarting immediately`);
        }
    }
}
const SR_ADDRESSES_FILE = "permanentSR_2822_BROWN_STREET.json";
(async () => {
    // try {
    //   await sendEmail("s", "b");
    // } catch (err) {
    //   console.log(err)
    // }
    try {
        await runForever();
    }
    catch (err) {
        console.error("💥 Fatal error:", err);
        process.exit(1);
    }
})();
async function checkAddress(address) {
    try {
        // --- Launch browser (visible, not headless) ---
        // const browser = await chromium.launch({
        //   headless: false,
        //   args: ["--start-maximized"]
        // });
        // const context = await browser.newContext({
        //   viewport: null // 👈 ensures it respects full screen size
        // });
        const mypage = (await (0, service_1.launchPersistentChrome)()).page;
        const url = 'https://portal.311.nyc.gov/check-status/';
        await mypage.goto(url, { waitUntil: 'networkidle' });
        // --- Interact with input field ---
        await mypage.waitForSelector('input#address-search-box-input', { timeout: 10000 });
        const input = mypage.locator('input#address-search-box-input').first();
        await input.fill(address);
        console.log('✅ Address typed');
        await mypage.locator('li.ui-menu-item').first().click({ timeout: 10000 });
        console.log('✅ First suggestion clicked');
        await mypage.selectOption('select[aria-label="Select distance search range"]', { index: 1 });
        // await mypage.selectOption('select#ProblemArea', { index: 3 });
        // await mypage.selectOption('select#Problem', { index: 10});
        // await mypage.evaluate(() => window.scrollBy(0, 400));
        await mypage.locator('.map-container').scrollIntoViewIfNeeded();
        await mypage.waitForTimeout(700);
        const searchButton = await mypage.waitForSelector('input[value="Search"]', { timeout: 10000 });
        await searchButton.click();
        console.log('✅ Search button clicked');
        console.log("🚀 Launching SikuliX automation...");
        await (0, service_1.runSikuliAndWait)('/Users/automation/Desktop/mysikuli.sikuli', [address]); // ⏳ Wait for Sikuli to finish (non-blocking promise)
        console.log("✅ Sikuli automation finished, continuing to list items...");
        const sorted = await (0, service_1.collectSRs)();
        // console.log('sortedddddd srssss')
        // console.log(sorted)
        // console.log('sortedddddd')
        const newItems = (0, service_1.compareNewSRSList)(sorted, address);
        // console.log("newitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemss: ", newItems);
        if (newItems.length) {
            await (0, service_1.sendEmail)("New SR Info", `${newItems.length} new SRs found for address ${address}. More details coming soon...`);
            // send email
        }
        for (let item of newItems) {
            const value = item.problem;
            const key = (0, service_1.findKeyByValue)(value);
            console.log(key);
            // find similar problems
            if (key?.length) {
                console.log('\n\n\n\n\n\n\n\n\n\n\n\n\n WHAT IN THE FUCK IS HAPPENING \n\n\n\n\n\n\n\n\n\n\n');
                await searchOtherAddresses(mypage, key, value);
                const content = fs_1.default.readFileSync("/Users/automation/automation-data/bis_complaints.txt", "utf-8") ?? `No alarming changes in ${item.parsedAddress.borough} on addresses with the same problem.`;
                await (0, service_1.sendEmail)("New SR Info", `<pre style="font-family: monospace; white-space: pre-wrap;">${content}</pre>`);
                await mypage.bringToFront();
                await mypage.evaluate(() => window.focus());
                console.log('\n\n\n\n\n\n\n\n\n\n\n\n\n WHAT IN THE FUCK IS HAPPENING \n\n\n\n\n\n\n\n\n\n\n');
                await resetFiles();
            }
        }
        // await mypage.locator('button[aria-label="Select feature"]').first().click({ timeout: 30000 });
        // console.log('clicked select feature');
        // await mypage.waitForSelector("calcite-list-item span[slot='content']", { timeout: 30000 });
        // this happens at the end, after each circle is clicked
    }
    catch (err) {
        console.error("❌ Playwright error:", err);
    }
}
// for each problem search the whole brooklyn
async function searchOtherAddresses(mypage, problemKey, problem) {
    // --- Interact with input field ---
    // await mypage.waitForSelector('input#address-search-box-input', { timeout: 10000 });
    // const input = mypage.locator('input#address-search-box-input').first();
    // await input.fill('2811 Batchelder Street');
    // console.log('✅ Address typed');
    const url = 'https://portal.311.nyc.gov/check-status/';
    await mypage.goto(url, { waitUntil: 'networkidle' });
    await scroll(mypage);
    await mypage.selectOption('select#Borough', { index: 2 });
    const dateInput = await mypage.waitForSelector('input[placeholder="From"]', { timeout: 10000 });
    // Fill the date directly (match its format)
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    const mm = String(lastMonth.getMonth() + 1).padStart(2, '0');
    const dd = String(lastMonth.getDate()).padStart(2, '0');
    const yyyy = lastMonth.getFullYear();
    const formattedDate = `${mm}/${dd}/${yyyy}`;
    await dateInput.fill(formattedDate);
    console.log('✅ Date filled successfully');
    await mypage.selectOption('select#ProblemArea', { label: problemKey });
    await mypage.waitForTimeout(1000);
    await mypage.selectOption('select#Problem', { label: problem });
    // await mypage.selectOption('select#ProblemArea', { index: 3 });
    // await mypage.selectOption('select#Problem', { index: 10});
    // await mypage.evaluate(() => window.scrollBy(0, 400));
    await scroll(mypage);
    await mypage.waitForTimeout(1000);
    const searchButton = await mypage.waitForSelector('input[value="Search"]', { timeout: 10000 });
    await searchButton.click();
    console.log('✅ Search button clicked');
    // console.log(searchButton)
    // await mypage.waitForTimeout(1000); // waits 3 seconds
    // await mypage.getByRole('link', { name: 'Complaints' }).click();
    // console.log('✅ Search button clicked');
    // await mypage.locator('li.ui-menu-item').first().click({ timeout: 10000 });
    // console.log('✅ First suggestion clicked');
    console.log('\n\n\n\n\n\n\n\n\n\n\n\n\n 🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀 \n\n\n\n\n\n\n\n\n\n\n');
    console.log("🚀 Launching SikuliX automation...");
    await (0, service_1.runSikuliAndWait)('/Users/automation/Desktop/circles.sikuli'); // ⏳ Wait for Sikuli to finish (non-blocking promise)
}
// we search problems, for each problem we search a borough and click a circle. for each circle we click, we need to collect addresses
async function scroll(mypage) {
    await mypage.waitForTimeout(300);
    await mypage.locator('.map-container').scrollIntoViewIfNeeded();
    await mypage.waitForTimeout(500);
    console.log('Scrolled to map container');
}
// async function saveAddressesToTemp(newArr: any[]) {
//   try {
//     let existing: any[] = [];
//     // 🧠 Read old addresses
//     if (fs.existsSync(TEMP_FILE)) {
//       const content = fs.readFileSync(TEMP_FILE, "utf-8").trim();
//       if (content) {
//         try {
//           existing = JSON.parse(content);
//         } catch {
//           console.warn("⚠️ Existing file not valid JSON — recreating file.");
//         }
//       }
//     }
//     const combined = [...existing, ...newArr];
//     fs.writeFileSync(TEMP_FILE, JSON.stringify(combined, null, 2));
//     console.log(`📁 Saved ${combined.length} total addresses to ${TEMP_FILE}`);
//   } catch (err) {
//     console.error("❌ Error saving addresses:", err);
//   }
// }
// circles.py
// def open_clean_chrome_and_scroll(url):
//     os.system("/Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-playwright --new-window " + url + " &")
//     runPlaywright("scroll", "True")
