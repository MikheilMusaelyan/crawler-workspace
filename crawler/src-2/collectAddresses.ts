import { Page, chromium } from "playwright";
import fs from "fs";
import { collectSRs, connectToOpenChrome, parseAddress, runSikuliAndWait, compareNewSRSList, sendEmail, findKeyByValue, launchPersistentChrome } from "./service";
import { ParsedAddress } from "./types";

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
const ADDRESSES_FILE = "/Users/mishkamusaelyan/automation-data/addresses.txt";

function loadAddresses(filePath: string): string[] {
  const raw = fs.readFileSync(filePath, "utf-8");

  return raw
    .split("\n")
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith("#"));
}

async function resetFiles(): Promise<void> {
  const files = [
    "/Users/mishkamusaelyan/automation-data/SRAddresses.txt",
    "/Users/mishkamusaelyan/automation-data/playwright_flag.txt",
    "/Users/mishkamusaelyan/automation-data/bis_complaints.txt",
  ];

  console.log('\n\n\n\n reseting files... \n\n\n\n');

  await Promise.all(
    files.map(
      (file) =>
        new Promise<void>((resolve, reject) => {
          fs.writeFile(file, "", "utf8", (err) => {
            if (err) reject(err);
            else resolve();
          });
        })
    )
  );
}

async function runForever() {
  const addresses = loadAddresses(ADDRESSES_FILE);

  if (!addresses.length) {
    throw new Error("No addresses found in addresses file");
  }

  console.log(`🔁 Loaded ${addresses.length} addresses`);
  console.log("♾️ Starting infinite loop");

  while (true) {
    for (const address of addresses) {
      console.log(`\n🏁 Processing address: ${address}`);

      try {
        await checkAddress(address);
      } catch (err) {
        console.error(`❌ Error processing ${address}`, err);
      }

      // small pause so we don’t hammer the site
      await new Promise(res => setTimeout(res, 2000));
    }

    console.log("🔄 Finished full address list — restarting from top\n");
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
  } catch (err) {
    console.error("💥 Fatal error:", err);
    process.exit(1);
  }
})();

async function checkAddress(address: string) {
  try {
    // --- Launch browser (visible, not headless) ---

    // const browser = await chromium.launch({
    //   headless: false,
    //   args: ["--start-maximized"]
    // });
    
    // const context = await browser.newContext({
    //   viewport: null // 👈 ensures it respects full screen size
    // });
    
    const mypage = (await launchPersistentChrome()).page;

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
    await runSikuliAndWait('/Users/mishkamusaelyan/Desktop/mysikuli.sikuli', [address]); // ⏳ Wait for Sikuli to finish (non-blocking promise)
    console.log("✅ Sikuli automation finished, continuing to list items...");
    const sorted: {
        problem: string;
        parsedAddress: ParsedAddress;
        status: string;
        submitted_date: string;
    }[] = await collectSRs();
    // console.log('sortedddddd srssss')
    // console.log(sorted)
    // console.log('sortedddddd')
    const newItems: {
        problem: string;
        parsedAddress: ParsedAddress;
        status: string;
        submitted_date: string;
    }[] = compareNewSRSList(sorted, address);

    // console.log("newitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemssnewitemss: ", newItems);

    if(newItems.length) {
      await sendEmail("New SR Info", `${newItems.length} new SRs found for address ${address}. More details coming soon...`);
      // send email
    }
    
    for(let item of newItems) {
      const value = item.problem;
      const key = findKeyByValue(value);
      console.log(key)
      
      // find similar problems
      if(key?.length) {
        console.log('\n\n\n\n\n\n\n\n\n\n\n\n\n WHAT IN THE FUCK IS HAPPENING \n\n\n\n\n\n\n\n\n\n\n');
        await searchOtherAddresses(mypage, key, value);
        const content = fs.readFileSync(
          "/Users/mishkamusaelyan/automation-data/bis_complaints.txt",
          "utf-8"
        ) ?? `No alarming changes in ${item.parsedAddress.borough} on addresses with the same problem.`;
        await sendEmail(
          "New SR Info",
          `<pre style="font-family: monospace; white-space: pre-wrap;">${content}</pre>`
        );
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
    
  } catch (err) {
    console.error("❌ Playwright error:", err);
  }
}

// for each problem search the whole brooklyn
async function searchOtherAddresses(mypage: Page, problemKey: string, problem: string) {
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
  await mypage.selectOption('select#Problem',  { label: problem });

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
  await runSikuliAndWait('/Users/mishkamusaelyan/Desktop/circles.sikuli'); // ⏳ Wait for Sikuli to finish (non-blocking promise)
}

// we search problems, for each problem we search a borough and click a circle. for each circle we click, we need to collect addresses

async function scroll(mypage: Page) {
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

















