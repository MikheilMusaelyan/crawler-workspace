"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
(0, test_1.test)('log two Create Account buttons', async ({ page }) => {
    const url = 'https://disney.wd5.myworkdayjobs.com/disneycareer/job/Santa-Monica-CA-USA/Lead-Software-Engineer_10131323';
    // Go to your Workday page
    const newUrl = url
        // insert "/en-US" after the domain
        .replace('https://disney.wd5.myworkdayjobs.com/', 'https://disney.wd5.myworkdayjobs.com/en-US/')
        // append the apply path
        + '/apply/applyManually';
    await page.goto(newUrl);
    // 1️⃣ Using a CSS locator
    const cssButton1 = page.locator('div[role="button"][aria-label="Create Account"]');
    const cssButton2 = page.locator('button[data-automation-id="createAccountSubmitButton"]');
    // 2️⃣ Using ARIA roles (getByRole)
    const ariaButton1 = page.getByRole('button', { name: 'Create Account' });
    const ariaButton2 = page.getByRole('button', { name: 'Create Account', exact: true });
    // Now check if they exist and log them in the browser console
    const foundCSS1 = await cssButton1.count();
    const foundCSS2 = await cssButton2.count();
    const foundARIA1 = await ariaButton1.count();
    const foundARIA2 = await ariaButton2.count();
    console.log('CSS Button1 count:', foundCSS1);
    console.log('CSS Button2 count:', foundCSS2);
    console.log('ARIA Button1 count:', foundARIA1);
    console.log('ARIA Button2 count:', foundARIA2);
    // Optional: also log their innerHTML to see what they are
    if (foundCSS1 > 0) {
        console.log('CSS Button1 HTML:', await cssButton1.first().evaluate(el => el.outerHTML));
    }
    if (foundARIA1 > 0) {
        console.log('ARIA Button1 HTML:', await ariaButton1.first().evaluate(el => el.outerHTML));
    }
});
