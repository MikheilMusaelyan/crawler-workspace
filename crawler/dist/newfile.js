"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
(async () => {
    const browser = await playwright_1.chromium.launch({ headless: false });
    const page = await browser.newPage();
    const url = 'https://disney.wd5.myworkdayjobs.com/en-US/disneycareer/job/Santa-Monica-CA-USA/Lead-Software-Engineer_10131323/apply/applyManually';
    await page.goto(url, { waitUntil: 'networkidle' });
    // Workday uses different markup depending on state, cover all variants
    const SEL = 'div[role="button"][aria-label="Create Account"], ' +
        'button[data-automation-id="createAccountSubmitButton"], ' +
        'a[data-automation-id*="createAccount"], ' +
        'span:has-text("Create Account")';
    // wait until it appears
    await page.waitForSelector(SEL, { timeout: 30000 });
    const btn = page.locator(SEL).first();
    console.log('found', await btn.count(), 'visible', await btn.isVisible());
    await btn.scrollIntoViewIfNeeded();
    await btn.click({ force: true });
    console.log('clicked');
})();
