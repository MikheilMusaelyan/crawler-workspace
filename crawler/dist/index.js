"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
const API_KEY = process.env.JOBDATAFEEDS_KEY || "4f37612bebmshdffbb90c228a6bdp1775dajsnfb174b2f1e74";
const test_1 = require("@playwright/test");
exports.default = (0, test_1.defineConfig)({
    use: {
        testIdAttribute: 'data-automation-id'
    }
});
// tell Playwright to treat data-automation-id as "test id"
const options = {
    method: 'GET',
    url: 'https://active-jobs-db.p.rapidapi.com/active-ats-24h',
    params: {
        limit: '25',
        offset: '0',
        title_filter: '"Engineer"',
        location_filter: '"United States" OR "United Kingdom"',
        description_type: 'text'
    },
    headers: {
        'x-rapidapi-key': '4f37612bebmshdffbb90c228a6bdp1775dajsnfb174b2f1e74',
        'x-rapidapi-host': 'active-jobs-db.p.rapidapi.com'
    }
};
async function fetchUSJobs(page = 1, size = 20) {
    // const params = {
    //   countryCode: 'us',  // filter by U.S.
    //   page,
    //   size
    // };
    try {
        //   const response = await axios.request(options);
        //   console.log(response.data.length);
        //   const data = response.data;
        //   const desiredDomains = [
        //     'ashbyhq',
        //     'workable',
        //     'greenhouse', // covers boards.greenhouse.io and job-boards.greenhouse.io
        //     'workdayjobs', // covers myworkdayjobs.com and other workday subdomains
        //   ];
        //   const filteredJobs = data.filter((job: any) => {
        //     const u = job.url?.toLowerCase() || '';
        //     return desiredDomains.some(domain => u.includes(domain));
        //   });
        //   console.log(`Fetched ${data.length} jobs, ${filteredJobs.length} matched your ATS list:`);
        //   var c = 0;
        //   for (const job of filteredJobs) {
        //     c++;
        //     console.log(job.url);
        //   }
        //   console.log(`Total matched jobs: ${c}`);
        const browser = await playwright_1.chromium.launch({ headless: false });
        const mypage = await browser.newPage();
        const url = 'https://lplfinancial.wd1.myworkdayjobs.com/External/job/Fort-MillCharlotte/Senior-Engineer--Software-Development--Full-stack-_R-046050';
        // 'https://disney.wd5.myworkdayjobs.com/disneycareer/job/Santa-Monica-CA-USA/Lead-Software-Engineer_10131323';
        const newUrl = url.replace('myworkdayjobs.com/', 'myworkdayjobs.com/en-US/')
            + '/apply/applyManually';
        await mypage.goto(newUrl, { waitUntil: 'networkidle' });
        const SEL = 
        // 'div[role="button"][aria-label="Sign In"], ' +
        // 'button[data-automation-id="signInSubmitButton"], ' +
        // 'a[data-automation-id*="signIn"], ' +
        // 'span:has-text("Sign In")';
        'div[role="button"][aria-label="Create Account"], ' +
            'button[data-automation-id="createAccountSubmitButton"], ' +
            'a[data-automation-id*="createAccount"], ' +
            'span:has-text("Create Account")';
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        await mypage.locator('button[data-automation-id="signInLink"]').click();
        await sleep(3767);
        await mypage.fill('input[data-automation-id="email"]', 'new1@mxetsi.com');
        await mypage.fill('input[data-automation-id="password"]', 'Balishi1!');
        await sleep(3767);
        await mypage.fill('input[data-automation-id="verifyPassword"]', 'Balishi1!');
        await mypage.locator('input[data-automation-id="createAccountCheckbox"]').check();
        await sleep(3767);
        // wait until it appears
        await mypage.waitForSelector(SEL, { timeout: 30000 });
        await sleep(3767);
        const btn = mypage.locator(SEL).first();
        await btn.scrollIntoViewIfNeeded();
        await btn.click({ force: true });
        await sleep(3767);
        await mypage.waitForSelector('div[data-behavior-click-outside-close="topmost"] input[data-automation-id="email"]', { state: 'visible' });
        const popup = mypage.locator('div[data-behavior-click-outside-close="topmost"]');
        // fill fields
        await popup.locator('input[data-automation-id="email"]').fill('new1@mxetsi.com');
        await popup.locator('input[data-automation-id="password"]').fill('Balishi1!');
        await mypage.request.post('https://disney.wd5.myworkdayjobs.com/en-US/disneycareer/login', {
            form: { username: 'new1@mxetsi.com', password: 'Balishi1!' }
        });
        await mypage.goto(newUrl, { waitUntil: 'networkidle' });
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        await sleep(3767);
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        await sleep(3767);
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        await sleep(3767);
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        await sleep(3767);
        // iterate over every dropdown button
        const dropdowns = mypage.locator('button[aria-haspopup="listbox"]');
        const count = await dropdowns.count();
        console.log(`Found ${count} dropdowns`);
        for (let i = 0; i < count; i++) {
            const btn = dropdowns.nth(i);
            // click the button itself, not the span icon
            await btn.scrollIntoViewIfNeeded();
            await btn.click({ force: true }); // force click if intercepting element
            await sleep(1000); // wait for animation
            // wait for the popper listbox to appear
            try {
                const popper = mypage.locator('div[data-behavior-click-outside-close="topmost"] ul[role="listbox"]').first();
                await popper.waitFor({ state: 'visible' });
                // pick an option – change the text or use nth() as needed
                await popper.locator('li').nth(1).click();
                await sleep(1000);
            }
            catch (err) {
                console.log('No popper appeared, skipping...');
            }
        }
        // finally check the terms checkbox
        await mypage.locator('input#termsAndConditions--acceptTermsAndAgreements').check();
        // Final Next click
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        await sleep(2000);
        await mypage.locator('button[data-automation-id="pageFooterNextButton"]').click();
        // // submit the form directly (no click)
        // await mypage.evaluate(() => {
        //   const form = document.querySelector('div[data-behavior-click-outside-close="topmost"] form');
        //   if(form instanceof HTMLFormElement){
        //     form?.submit();
        //   }
        // });
        // const closeBtn = mypage.locator('[data-behavior-click-outside-close="topmost"] button[aria-label="Close"]');
        // if (await closeBtn.isVisible().catch(() => false)) {
        //   await closeBtn.click({ force: true });
        //   console.log('Closed popup');
        // }
        // body > div[data-behavior-click-outside-close="topmost"] > div.css-7c78zv click
        // console.log('clicked');
        //     const button = mypage.getByRole('button', { name: 'Create Account' });
        //     await mypage.addLocatorHandler(button, async (locator) => {
        //       locator.click();
        //     }, {times: 3});
        //     await sleep(3000);
        // console.log(1)
        // await mypage.addLocatorHandler(
        //   mypage.locator('[data-automation-id="click_filter"]'), // overlay locator
        //   async overlay => {
        //     // if the overlay has a real close button, click it here
        //     // await overlay.locator('button[title="Close"]').click();
        //   }
        // );
        // later in your code
        // await mypage.locator('button[data-automation-id="createAccountSubmitButton"]').click();
        // await mypage.locator.evaluate((element) => element.click());
        /// workable
        //   await mypage.goto('https://jobs.workable.com/en/view/nwwDs36tsQ7qgtddypDewZ/hybrid-graphic-designer-in-new-york-at-create-wellness%2C-inc.?utm_medium=social_share&utm_source=copy_link', { waitUntil: 'domcontentloaded' });
        //   await mypage.locator('button[data-ui="cookie-consent-accept"]:visible').click({ timeout: 15000 });
        //   await mypage.locator('button[data-ui="overview-apply-now"]:visible').click({ timeout: 15000 });
        // // Personal information
        //   await mypage.fill('#firstname', 'first name');
        //   await mypage.fill('#lastname', 'last name');
        //   await mypage.fill('#email', 'mishkamusaeliani@gmail.com');
        //   await mypage.fill('input[name="phone"]', '347 680 7676');
        // // Profile
        //   // Add +
        //   await mypage.locator('button[data-ui="add-section"]').first().click({timeout: 15000});
        //   await mypage.fill('#school', "school");
        //   await mypage.fill('#field_of_study', "cs");
        //   await mypage.fill('#degree', "degree");
        //   await mypage.locator('input[name="start_date"]').click({ timeout: 15000 });
        //   await mypage.locator('.react-datepicker__month-0').click({ timeout: 15000 });
        //   await mypage.locator('input[name="end_date"]').click({ timeout: 15000 });
        //   await mypage.locator('.react-datepicker__month-5').click({ timeout: 15000 });
        //   await mypage.click('button:has-text("Update")');
        //   // Add +
        //   await mypage.locator('button[data-ui="add-section"]').nth(1).click({timeout: 15000});
        //   await mypage.fill('input#title', "title");
        //   await mypage.fill('input#company', "company");
        //   await mypage.fill('input#industry', "industry");
        //   await mypage.fill('textarea#summary', "summary");
        //   await mypage.locator('input[name="start_date"]').click({ timeout: 15000 });
        //   await mypage.locator('.react-datepicker__month-0').click({ timeout: 15000 });
        //   await mypage.locator('input[name="end_date"]').click({ timeout: 15000 });
        //   await mypage.locator('.react-datepicker__month-5').click({ timeout: 15000 });
        //   await mypage.click('button:has-text("Update")');
        // // Resume
        // // Details
        // const section = mypage.locator('h2#section-2_section_name').locator('xpath=../..');
        // const questionContainers = await mypage.locator('.styles__input-group--3aPac').all();
        // const questions = [];
        // for (const qc of questionContainers) {
        //   let questionText = '';
        //   const strongs = qc.locator('strong.styles__strong--2kqW6');
        //   if(await strongs.count() == 0) {
        //     continue;
        //   } else if (await strongs.count() > 1) {
        //     questionText = (await strongs.nth(1).textContent())?.trim() ?? '';
        //   } else if (await strongs.count() > 0) {
        //     questionText = (await strongs.first().textContent())?.trim() ?? '';
        //   } 
        //   // TEXTAREA
        //   if (await qc.locator('textarea').count() > 0) {
        //     const ta = qc.locator('textarea');
        //     await ta.fill('Sample text');
        //     questions.push({ type: 'textarea', question: questionText, answer: 'Sample text' });
        //   // INPUT OR SELECT-LIKE
        //   } 
        //   else if (await qc.locator('input[type="text"]').count() > 0 
        //   || await qc.locator('input[type="email"]').count() > 0 
        //   || await qc.locator('input[name="phone"]').count() > 0
        //   || await qc.locator('input[type="file"]').count() > 0
        //   ) {
        //     const textCount  = await qc.locator('input[type="text"]').count();
        //     const emailCount = await qc.locator('input[type="email"]').count();
        //     const phoneCount = await qc.locator('input[name="phone"]').count();
        //     const fileCount = await qc.locator('input[type="file"]').count();
        //     let selector = null;
        //     if (textCount > 0) {
        //       selector = 'input[type="text"]';
        //     } else if (emailCount > 0) {
        //       selector = 'input[type="email"]';
        //     } else if (phoneCount > 0) {
        //       selector = 'input[name="phone"]';
        //     } else if (fileCount > 0) {
        //       selector = 'input[type="file"]';
        //     }
        //     const input = qc.locator('input').first();
        //     const readonly = await input.evaluate(el => el.hasAttribute('readonly'));
        //     if (!readonly) {
        //       if (selector) {
        //         if(fileCount > 0) {
        //           console.log('filecount');
        //           await mypage.setInputFiles(
        //             'input[data-ui="resume"]',
        //             '/Users/automation/Desktop/Job Documents/Mikheil Musaelyan - CV.pdf'
        //           );
        //         } else {
        //           const myInput = qc.locator(selector).first();
        //           if (emailCount > 0) {
        //             await myInput.fill('email@gmail.com');
        //           } else if(phoneCount > 0) {
        //             await myInput.fill('3476807676');
        //           } else {
        //             await myInput.fill('Some value');
        //           }
        //           questions.push({ type: selector, question: questionText, selected: 'Some value' });
        //         }
        //       }
        //     } else {
        //       // custom select/combobox: click + pick option
        //       await input.click();
        //       const listboxId = await input.getAttribute('aria-controls');
        //       const listbox = qc.page().locator(`#${listboxId}`);
        //       await listbox.waitFor();
        //       // adjust the option selector to your markup:
        //       const firstOption = listbox.locator('[role="option"]').first();
        //       const optionText = (await firstOption.textContent())?.trim();
        //       await firstOption.click();
        //       questions.push({ type: 'select', question: questionText, selected: optionText });
        //     }
        //   // RADIOGROUP (custom UI)
        //   } else if (await qc.locator('fieldset[role="radiogroup"]').count() > 0) {
        //     // get visible radio options (by aria-label text)
        //     const optionSpans = qc.locator('fieldset[role="radiogroup"] [id^="radio_label_"]');
        //     const optionTexts = await optionSpans.allTextContents();
        //     // click the first option wrapper (visible div/label)
        //     const firstOptionWrapper = qc.locator('fieldset[role="radiogroup"] [data-ui="option"]').first();
        //     await firstOptionWrapper.click();
        //     const selectedText = optionTexts[0]?.trim();
        //     questions.push({ type: 'radio', question: questionText, options: optionTexts, selected: selectedText });
        //   } else if (await qc.locator('[role="group"]').count() > 0) {
        //     // *** checkbox/option group ***
        //     // get all option texts (spans with id^="checkbox_label_")
        //     const optionSpans = qc.locator('[role="group"] span[id^="checkbox_label_"]');
        //     const optionTexts = (await optionSpans.allTextContents()).map(t => t.trim());
        //     // click the first label (this will toggle its hidden checkbox)
        //     const firstLabel = qc.locator('[role="group"] label').first();
        //     await firstLabel.click();
        //     const selectedText = optionTexts[0];
        //     questions.push({
        //       type: 'option',
        //       question: questionText,
        //       options: optionTexts,
        //       selected: selectedText
        //     });
        //   } else {
        //     questions.push({ type: 'option', question: questionText });
        //   }
        // }
        // console.log(questions);
    }
    catch (error) {
        console.error('Error fetching jobs:', error);
    }
}
// Run for first page
fetchUSJobs();
