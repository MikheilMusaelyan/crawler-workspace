import { Page, chromium } from "playwright";
import { exec } from "child_process";
import fs from "fs";
import { ParsedAddress } from './types'


// async function saveAddressesToTemp(newArr: any[]) {
//   try {
//     let existing: any[] = [];

//     // 🧠 If file exists, read and parse it
//     if (fs.existsSync(TEMP_FILE)) {
//       const content = fs.readFileSync(TEMP_FILE, "utf-8").trim();
//       if (content) {
//         try {
//           existing = JSON.parse(content);
//         } catch (err) {
//           console.warn("⚠️ Existing file not valid JSON — recreating file.");
//           existing = [];
//         }
//       }
//     }

//     // 🧩 Combine old + new
//     const combined = [...existing, ...newArr];
    
//     // console.log("combined: " + combined)

//     // 💾 Write back as valid JSON
//     fs.writeFileSync(TEMP_FILE, JSON.stringify(combined, null, 2));

//     console.log(`📁 Saved ${combined.length} total addresses to ${TEMP_FILE}`);
//   } catch (err) {
//     console.error("❌ Error saving addresses:", err);
//   }
// }

import path from "path";
import os from "os";
import { BrowserContext } from "playwright";

let persistentContext: BrowserContext | null = null;
let persistentPage: Page | null = null;

export async function launchPersistentChrome() {
  if (persistentContext && persistentPage) {
    console.log("♻️ Reusing existing Chromium instance");
    return { browser: persistentContext, page: persistentPage };
  }

  console.log("🚀 Launching persistent Chromium");

  // ✅ Use a profile dir that the `automation` user definitely owns
  const baseProfileDir = path.join(
    process.env.HOME || "/Users/automation",
    "Library",
    "Caches",
    "playwright-chrome-profile"
  );

  fs.mkdirSync(baseProfileDir, { recursive: true });

  const launch = async (userDataDir: string) => {
    persistentContext = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      args: [
        "--remote-debugging-port=9222",
        "--start-maximized",
        "--no-first-run",
        "--no-default-browser-check",
      ],
      viewport: null,
    });

    const pages = persistentContext.pages();
    persistentPage = pages.length > 0 ? pages[0] : await persistentContext.newPage();

    console.log("✅ Chrome ready at http://localhost:9222");
    console.log("📁 Using userDataDir:", userDataDir);

    return { browser: persistentContext, page: persistentPage };
  };

  try {
    return await launch(baseProfileDir);
  } catch (err: any) {
    // If profile is locked or corrupted, fall back to a fresh temp profile
    console.warn("⚠️ Persistent profile failed, falling back to temp profile:", err?.message || err);

    const tempProfileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pw-profile-"));
    return await launch(tempProfileDir);
  }
}


export async function connectToOpenChrome() {
    const browser = await chromium.connectOverCDP("http://localhost:9222");
    const context = browser.contexts()[0];
    const page = context.pages()[0];
    try {
        await page.bringToFront();
    } catch(e) {
        console.log(e)
    }
    return page;
  }
 

  export function parseAddress(address: string): ParsedAddress {
    // List of boroughs
    const boroughs = ["MANHATTAN", "BROOKLYN", "QUEENS", "BRONX", "STATEN ISLAND"];
  
    // Clean input (remove parentheses + trim extra spaces)
    const cleaned = address.replace(/\(.*?\)/g, "").trim();
  
    // Split by comma
    const parts = cleaned.split(",").map(p => p.trim());
  
    // --- House number and street ---
    const [firstPart] = parts;
    const houseNoMatch = firstPart.match(/^\s*([\d-]+)/);
    const house_no = houseNoMatch ? houseNoMatch[1] : "";
    const street = firstPart.replace(/^[\d-]+\s*/, "").toLowerCase();
  
    // --- Borough detection ---
    let borough: string | null = null;
    for (const b of boroughs) {
      if (cleaned.toUpperCase().includes(b)) {
        borough = b;
        break;
      }
    }
  
    return { house_no, street, borough };
  }

export async function collectSRs(): Promise<{
    problem: string,
    parsedAddress: ParsedAddress,
    status: string,
    submitted_date: string
}[] >{
    try {
        const mypage = await connectToOpenChrome();
        console.log('conencteedddd!!!!!!')
        const getSRInfo = async () => {
          try {
              const address = mypage.locator('div.esri-feature-content div p');

              try {
                await address.first().waitFor({ state: 'visible', timeout: 10_000 });
              } catch(e) {
                throw new Error('Address text is empty');
              }

              const text = await address.innerText();
              if (text == "" || !text) {
                throw new Error('Address text is empty');
              }
              
              const addressValue = await address.textContent()
              const parsedAddress: ParsedAddress = parseAddress(addressValue || '');
              console.log('✅ got address ' + parsedAddress);
          
              // Target the root container
              const container = mypage.locator('div.esri-feature-content div');
        
              const problem = await mypage
              .locator('h2.esri-features__heading')
              .evaluate(el => (el as HTMLElement).innerText.split('\n')[0].trim());
          
              // Extract each field using <b> + text node
              const status = await container.locator('b:text("Status:")').evaluate(
                el => el?.nextSibling?.textContent?.trim() || ""
              );

              let submitted_date_raw = await container
                .locator('b:text("Submitted Date:")')
                .evaluate(el => el?.nextSibling?.textContent?.trim() || "");

              // Convert human date → ISO
              const submitted_date = new Date(submitted_date_raw).toISOString();
          
              console.log({ problem, parsedAddress, status, submitted_date });
          
              arr.push({ problem, parsedAddress, status, submitted_date });
            } catch (e) {
              console.log(e);
              throw e;
            }
          }

          await mypage.waitForTimeout(1000);
      
          const rightArrow = mypage.locator('calcite-action[title="Next"]');
          await rightArrow.waitFor({ state: 'visible', timeout: 3000 });
          console.log('▶️ Clicking Next (initial)');
          await rightArrow.click();
          console.log('▶️ Clicked Next (initial)');
        
        
          // Attempt to detect an explicit SR count in the UI, but do not rely on it.
          // The page sometimes exposes non-numeric <b> text (e.g. 'SR Number:'),
          // which previously produced NaN → fallback -3 and skipped the Next loop.
          let amountOfSRs: number | null = null;
          try {
            const amountOfSRsElement = mypage.locator("div.esri-feature-content div b").first();
            const aas = (await amountOfSRsElement.textContent()) || '';
            console.log('content, ', aas);
            const m = aas.match(/(\d+)/);
            if (m) {
              amountOfSRs = parseInt(m[1], 10);
              console.log('parsed SR count from text:', amountOfSRs);
            } else {
              console.log('Could not parse numeric SR count from element text; will use Next-button iteration fallback.');
              amountOfSRs = null;
            }
          } catch (e) {
            console.log('could not find amount of SRs element; will use Next-button iteration fallback');
            amountOfSRs = null;
          }

          console.log((amountOfSRs === null ? 'unknown' : amountOfSRs) + ' SRs found (or unknown)');

          const arr: {
              problem: string,
              parsedAddress: ParsedAddress,
              status: string,
              submitted_date: string
          }[] = []

          // If we have a reliable count, we can use it, otherwise fall back to iterating
          // by clicking the Next button until it becomes not visible/disabled.
          // First, collect the currently-visible item.
          try { await getSRInfo(); } catch(e) { console.log('first getSRInfo failed:', e); }

          const maxIterations = 200;
          let iter = 0;

          while (iter < maxIterations) {
            iter++;
            try {
              // If we have a parsed count and we've collected that many already, stop
              if (amountOfSRs !== null && iter >= amountOfSRs) {
                console.log(`Reached parsed SR count (${amountOfSRs}) after ${iter} iterations`);
                break;
              }

              const visible = await rightArrow.isVisible().catch(() => false);
              const enabled = await rightArrow.isEnabled().catch(() => false);
              if (!visible || !enabled) {
                console.log(`▶️ Next arrow not clickable (visible=${visible} enabled=${enabled}) — stopping after ${iter - 1} clicks`);
                break;
              }

              console.log(`▶️ [iter ${iter}] Clicking Next`);
              await rightArrow.click();
              await mypage.waitForTimeout(250);
              console.log(`▶️ [iter ${iter}] Clicked Next`);
              try { await getSRInfo(); } catch (e) { console.log('getSRInfo during loop failed:', e); }
            } catch (e) {
              console.log('▶️ Error while clicking Next:', e);
              break;
            }
          }

          console.log(`Next-loop finished after ${iter} iterations`);
      
          const sorted = arr.sort(
            (a, b) =>
              new Date(a.submitted_date).getTime() -
              new Date(b.submitted_date).getTime()
          );
          
          return sorted;
    } catch(e) {
        console.log(e)
        return [];
    }
}

export function runSikuliAndWait(
  fileName: string,
  args?: string[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const hasArgs = Array.isArray(args) && args.length > 0;

    const argsString = hasArgs
      ? ` --args ${args!.map(a => `"${a}"`).join(" ")}`
      : "";

    const command =
    `java -jar ~/Downloads/sikulixidemacm-2.0.6-20230417.154405-2.jar ` +
    `-r "${fileName}"${argsString}`;

    const sikuli = exec(command);

    sikuli.stdout?.on("data", (data) => {
      const text = data.toString();
      process.stdout.write(text);

      if (text.includes("SIKULI_DONE")) {
        console.log("✅ Sikuli finished, continuing...");
        resolve();
      }
    });

    sikuli.stderr?.on("data", (data) =>
      console.error("⚠️ Sikuli:", data.toString())
    );

    sikuli.on("error", reject);
    sikuli.on("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Sikuli exited with code ${code}`));
      }
    });
  });
}
  


// 🧪 Dummy data for first run
// const firstBatch = [
//   { status: "Open", submitted_date: "2025-11-01", problem: "Leaking pipe in basement" },
//   { status: "Closed", submitted_date: "2025-11-03", problem: "Streetlight outage" },
//   { status: "In Progress", submitted_date: "2025-11-05", problem: "Noise complaint" },
// ];

// const srsList = [
//     {
//       problem: "Abandoned Vehicle",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2021-02-10T18:51:00.000Z"
//     },
//     {
//       problem: "Sewer Maintenance",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2021-04-22T18:05:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2023-02-21T00:53:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2023-07-26T12:11:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-01-31T03:55:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-10-01T18:01:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-10-09T18:19:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-10-09T22:43:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-10-17T22:40:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-10-19T18:05:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-11-03T17:30:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-11-04T22:09:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-11-06T00:54:00.000Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-11-06T00:08:00.001Z"
//     },
//     {
//       problem: "Illegal Parking",
//       parsedAddress: {
//         house_no: "2811",
//         street: "batchelder street",
//         borough: "BROOKLYN"
//       },
//       status: "Closed",
//       submitted_date: "2025-11-07T00:08:00.000Z"
//     }
//   ];
  

// // 🧪 Dummy data for second run (adds new one)

// const secondBatch = [
//   { status: "Open", submitted_date: "2028-11-18T11:00:00Z", problem: "Leaking pipe in basement"  },
//   { status: "Open", submitted_date: "2027-11-18T14:12:01Z", problem: "Leaking pipe in basement"  }
// ];

// (async () => {
//   console.log("➡️ Running first batch...");
//   await saveSRSList(srsList);

// //   console.log("\n➡️ Running second batch...");
// //   await saveSRSList(secondBatch);
// })();

const SR_ADDRESSES_FILE = "/Users/automation/automation-data/SRAddresses.txt";

export function cleanupSRAddresses(): void {
  try {
    if (fs.existsSync(SR_ADDRESSES_FILE)) {
      fs.writeFileSync(SR_ADDRESSES_FILE, "[]");
      console.log(`🧹 Cleared ${SR_ADDRESSES_FILE} — file reset to empty array.`);
    } else {
      console.log("⚠️ SRAddresses.txt not found — nothing to clean.");
    }
  } catch (err) {
    console.error("❌ Error cleaning SRAddresses.txt:", err);
  }
}

// on each circle click of their sr, we quickly run through the SRs
export function appendSRSAddresses(
  list: {
    problem: string;
    parsedAddress: ParsedAddress;
    status: string;
    submitted_date: string;
  }[]
): void {
  try {
    let existing: {
      problem: string;
      parsedAddress: ParsedAddress;
      status: string;
      submitted_date: string;
    }[] = [];

    if (fs.existsSync(SR_ADDRESSES_FILE)) {
      const content = fs.readFileSync(SR_ADDRESSES_FILE, "utf-8").trim();
      if (content) {
        try {
          existing = JSON.parse(content);
        } catch {
          console.warn("⚠️ Existing SRAddresses file not valid JSON — recreating.");
          existing = [];
        }
      }
    }

    // 📦 Combine and sort chronologically
    const updated = [...existing, ...list].sort(
      (a, b) =>
        new Date(a.submitted_date).getTime() -
        new Date(b.submitted_date).getTime()
    )
    .slice(0, 3);

    // for each NEW address of ours, for each iteration, we delete it after
    fs.writeFileSync(SR_ADDRESSES_FILE, JSON.stringify(updated, null, 2));

    if (list.length > 0) {
      console.log(`🔁 Updated ${SR_ADDRESSES_FILE} with ${updated.length} total items.`);
    } else {
      console.log(`✅ ${SR_ADDRESSES_FILE} unchanged (no new list provided).`);
    }
  } catch (err) {
    console.error("❌ Error appending SR addresses:", err);
  }
}

export function compareNewSRSList(
  newList: {
    problem: string;
    parsedAddress: ParsedAddress;
    status: string;
    submitted_date: string;
  }[],
  address: string
): {
    problem: string;
    parsedAddress: ParsedAddress;
    status: string;
    submitted_date: string;
}[] {
  try {
    const permanentSRs = getPermanentSRPath(address);
    let existing: { status: string; submitted_date: string; problem: string, parsedAddress: ParsedAddress }[] = [];


    if (fs.existsSync(permanentSRs)) {
      const content = fs.readFileSync(permanentSRs, "utf-8").trim();
      if (content) {
        try {
          existing = JSON.parse(content);
        } catch {
          console.warn("⚠️ Existing SRS file not valid JSON — recreating.");
          existing = [];
        }
      }
    }
    // Normalize and sort both lists by submitted_date (ascending)
    const parseDate = (d: any) => {
      try { return new Date(d); } catch (e) { return new Date(0); }
    }

    existing = (existing || []).slice().sort((a, b) => parseDate(a.submitted_date).getTime() - parseDate(b.submitted_date).getTime());
    newList = (newList || []).slice().sort((a, b) => parseDate(a.submitted_date).getTime() - parseDate(b.submitted_date).getTime());

    if (existing.length === 0) {
      fs.writeFileSync(permanentSRs, JSON.stringify(newList, null, 2));
      console.log(`🆕 Created new ${permanentSRs} with ${newList.length} items.`);
      // return everything as "new" would have been processed upstream, but we return [] here to avoid duplicate processing
      return [];
    }

    // Use the maximum existing submitted_date as the cutoff
    const maxExistingDate = existing.reduce((acc, it) => {
      const dt = parseDate(it.submitted_date);
      return dt.getTime() > acc.getTime() ? dt : acc;
    }, new Date(0));

    const newItems = newList.filter(item => parseDate(item.submitted_date) > maxExistingDate);

    console.log('this is newItems: ', newItems);

    if (newItems.length > 0) {
      const updated: { status: string; submitted_date: string; problem: string, parsedAddress: ParsedAddress }[] = [...existing, ...newItems].sort((a, b) => parseDate(a.submitted_date).getTime() - parseDate(b.submitted_date).getTime());
      fs.writeFileSync(permanentSRs, JSON.stringify(updated, null, 2));
      console.log(`🔁 Updated ${permanentSRs} with ${updated.length} items.`);
      console.log("🆕 New items detected:", newItems);
      return newItems;
    } else {
      console.log("✅ No new items — SRS file unchanged.");
      return [];
    }
  } catch (err) {
    console.error("❌ Error saving SRS list:", err);
    return []
  }
}


import nodemailer from "nodemailer";

/**
 * Sends an email using SMTP.
 * Configure your credentials below.
 */
export async function sendEmail(subject: string, body: string) {
  // ⚠️  use environment variables for credentials in production
  const transporter = nodemailer.createTransport({
    service: "gmail", // or "hotmail", "yahoo", "outlook"
    auth: {
      user: "mishkamusaeliani@gmail.com",
      pass: "yxairxbgzndbheyk"
    }
  });

  const info = await transporter.sendMail({
    from: `"Mishka Musaeliani" <${"mishkamusaeliani@gmail.com"}>`,
    to: "thiseasy56@gmail.com",
    subject,
    html: body
  });

  console.log("✉️  Email sent:", info.messageId);
}



export function findKeyByValue(value: string): string | null {
    for (const [key, values] of Object.entries(SRObject)) {
      if (values.includes(value)) {
        return key;
      }
    }
    return null;
}

function normalizeAddressForFile(address: string): string {
  return address
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getPermanentSRPath(address: string): string {
  const baseDir = "/Users/automation/automation-data/permanentSRs";
  ensureDir(baseDir); // ✅ THIS WAS MISSING

  const safe = normalizeAddressForFile(address);
  return `${baseDir}/permanentSR_${safe}.json`;
}

const SRObject = {
    "Air Quality": [
      "Air Quality",
      "Construction Lead Dust",
      "Indoor Air Quality"
    ],
    "Animals": [
      "Animal Facility - No Permit",
      "Animal-Abuse",
      "Dead Animal",
      "Harboring Bees/Wasps",
      "Illegal Animal Kept as Pet",
      "Illegal Animal Sold",
      "Pet Sale",
      "Trapping Pigeon",
      "Unleashed Dog",
      "Unlicensed Dog",
      "Unsanitary Animal Facility",
      "Unsanitary Animal Pvt Property",
      "Unsanitary Pigeon Condition"
    ],
    "Apartments and Buildings": [
      "Abandoned Building",
      "Adult Establishment",
      "Advertising Sign",
      "Appliance",
      "Asbestos",
      "Awning/Canopy/Marquee",
      "Boiler",
      "Building Condition",
      "Building Exit",
      "Building Sign",
      "Building Sprinkler System",
      "Certificate of Occupancy",
      "Construction In Progress",
      "COVID-19 Executive Order",
      "Crane",
      "Curb Cut/Driveway",
      "Debris",
      "Deck Safety",
      "Demolition",
      "DOB Posted Notice or Order",
      "Door/Window",
      "Electric",
      "Electrical Wiring",
      "Elevator",
      "Excavation",
      "Fence",
      "Flooring/Stairs",
      "Gas Hookup/ Piping",
      "General",
      "Heat/Hot Water",
      "Illegal Conversion",
      "Illegal Use",
      "Indoor Sewage",
      "Landmark Building",
      "Light from Parking Lot",
      "Mold",
      "No Building Permit",
      "Non-Residential Heat",
      "Outside Building",
      "Paint/Plaster",
      "Plumbing",
      "Plumbing Work in Past",
      "Plumbing Work in Progress",
      "Privately Owned Public Space",
      "Safety",
      "Safety Net",
      "Scaffold/Sidewalk Shed",
      "Single Occupancy Bathroom",
      "Single Room Occupancy",
      "Smoking",
      "Special Natural Area District",
      "Suspended/Hanging Scaffold",
      "Unlicensed Contractor",
      "Unsanitary Condition",
      "Unstable Building",
      "Vacant Apartment",
      "Vacant Apartment",
      "Vent/Exhaust System",
      "Wall /Retaining Wall",
      "Water Drainage",
      "Water Leak",
      "Window Guard",
      "Zoning Violation"
    ],
    "Beach, Pool or Sauna": [
      "Beach/Pool/Sauna Complaint",
      "Lifeguard"
    ],
    "Benefit Card Replacement": [
      "Benefit Card Replacement"
    ],
    "Bridges": [
      "Bridge Condition",
      "DEP Bridge Condition"
    ],
    "Bus Stop Shelter": [
      "Bus Stop Shelter Complaint",
      "Bus Stop Shelter Placement"
    ],
    "Cable": [
      "Cable Complaint"
    ],
    "Collections": [
      "Incorrect Data",
      "Missed Collection",
      "Seasonal Collection"
    ],
    "Consumers": [
      "Consumer Complaint"
    ],
    "Cooling Tower": [
      "Cooling Tower"
    ],
    "Day Care": [
      "Day Care"
    ],
    "Derelict Bicycle": [
      "Abandoned Bike"
    ],
    "DRIE": [
      "DRIE"
    ],
    "Ferry": [
      "Ferry Complaint",
      "Ferry Inquiry",
      "Ferry Permit"
    ],
    "Food Establishment": [
      "Food Establishment",
      "Food Poisoning",
      "Mobile Food Vendor",
      "Trans Fat",
      "Vendor Enforcement"
    ],
    "For Hire Vehicle": [
      "FHV Licensee Complaint",
      "For Hire Vehicle Complaint"
    ],
    "Hazardous or Waste Material": [
      "Dry Weather Discharge",
      "Hazardous Material",
      "Industrial Waste"
    ],
    "Health": [
      "Calorie Labeling",
      "Drinking Water",
      "Mosquitoes",
      "Poison Ivy",
      "Radioactive Material",
      "Smoking or Vaping",
      "Tanning",
      "Tattooing",
      "Tobacco or Non-Tobacco Sale",
      "Urgent Received By Office-ORH",
      "X-Ray Machine/Equipment"
    ],
    "Highways": [
      "DEP Highway Condition",
      "Highway Condition",
      "Highway Condition",
      "Highway Sign - Damaged",
      "Highway Sign - Dangling",
      "Highway Sign - Missing"
    ],
    "Homebound Evacuation": [
      "Homebound Evacuation 1",
      "Homebound Evacuation 2",
      "Homebound Evacuation 3",
      "Homebound Evacuation 4"
    ],
    "Homeless": [
      "Homeless Person Assistance"
    ],
    "Lead Kit Request": [
      "Lead"
    ],
    "LinkKiosks": [
      "LinkNYC"
    ],
    "Literature": [
      "ACS Literature Request",
      "DCWP Literature Request",
      "DEP Literature Request",
      "DOF Literature Request",
      "DORIS Literature Request",
      "DOT Literature Request",
      "DPR Literature Request",
      "HPD Literature Request",
      "OEM Literature Request",
      "SBS Literature Request"
    ],
    "Litter": [
      "Dirty Condition",
      "Illegal Dumping",
      "Litter Basket Complaint",
      "Litter Basket Request",
      "Lot Condition"
    ],
    "NA": [
      "Cannabis Retailer",
      "OEM Disable Vehicle"
    ],
    "Noise": [
      "Noise",
      "Noise - Commercial",
      "Noise - Helicopter",
      "Noise - House of Worship",
      "Noise - Park",
      "Noise - Residential",
      "Noise - Street/Sidewalk",
      "Noise - Vehicle"
    ],
    "Oil or Gas Spill": [
      "Oil or Gas Spill"
    ],
    "ParkingFacility": [
      "Municipal Parking Facility"
    ],
    "Parking Meters": [
      "Broken Parking Meter"
    ],
    "Parking Tickets": [
      "DOF Parking - DMV Clearance",
      "DOF Parking - Payment Issue",
      "DOF Parking - Request Copy",
      "DOF Parking - Request Status",
      "DOF Parking - Tax Exemption"
    ],
    "Parks Maintenance": [
      "Animal in a Park",
      "DPR Internal",
      "Maintenance or Facility",
      "Violation of Park Rules"
    ],
    "Payphone": [
      "Public Payphone Complaint"
    ],
    "Personnel": [
      "Sanitation Worker or Vehicle Complaint"
    ],
    "Property Taxes": [
      "DOF Property - City Rebate",
      "DOF Property - Owner Issue",
      "DOF Property - Payment Issue",
      "DOF Property - Property Value",
      "DOF Property - Reduction Issue",
      "DOF Property - Request Copy",
      "DOF Property - RPIE Issue",
      "DOF Property - Update Account"
    ],
    "Quality of Life": [
      "Bike/Roller/Skate Chronic",
      "Disorderly Youth",
      "Drinking",
      "Drug Activity",
      "Encampment",
      "Encampment",
      "Graffiti",
      "Illegal Fireworks",
      "Non-Emergency Police Matter",
      "Panhandling",
      "Posting Advertisement",
      "Squeegee",
      "Urinating in Public"
    ],
    "Rodent": [
      "Rodent"
    ],
    "Sanitation Condition": [
      "Recycling Basket Complaint",
      "Sidewalk Cleaning Sticker Request",
      "Transfer Station Complaint"
    ],
    "Sanitation Enforcement": [
      "Commercial Disposal Complaint",
      "DSNY Internal",
      "Dumpster Complaint",
      "Illegal Posting",
      "Institution Disposal Complaint",
      "Institution Disposal Complaint",
      "Institution Disposal Complaint",
      "Institution Disposal Complaint",
      "Residential Disposal Complaint",
      "Retailer Complaint"
    ],
    "School Maintenance": [
      "School Maintenance"
    ],
    "SCRIE": [
      "SCRIE"
    ],
    "Seniors": [
      "Case Management Agency Complaint",
      "Home Delivered Meal - Missed Delivery",
      "Legal Services Provider Complaint"
    ],
    "Sewer": [
      "Green Infrastructure",
      "Sewer Maintenance"
    ],
    "Sidewalks": [
      "Bench",
      "Curb Condition",
      "DEP Sidewalk Condition",
      "Obstruction",
      "Public Toilet",
      "Sidewalk Condition"
    ],
    "Snow": [
      "Snow or Ice"
    ],
    "Standing Water": [
      "Standing Water"
    ],
    "Street Signs": [
      "Street Sign - Damaged",
      "Street Sign - Dangling",
      "Street Sign - Missing"
    ],
    "Streets": [
      "DEP Street Condition",
      "Street Condition",
      "Street Sweeping Complaint"
    ],
    "Tax Payer Advocate": [
      "Advocate - Levy",
      "Advocate - Lien",
      "Advocate - Other",
      "Advocate - RPIE",
      "Advocate-Business Tax",
      "Advocate-Commercial Exemptions",
      "Advocate-Co-opCondo Abatement",
      "Advocate-Foreclosure",
      "Advocate-Personal Exemptions",
      "Advocate-Prop Class Incorrect",
      "Advocate-Prop Refunds/Credits",
      "Advocate-Property Value",
      "Advocate-SCRIE/DRIE",
      "Advocate-UBT",
      "Taxpayer Advocate Inquiry"
    ],
    "Taxi": [
      "For Hire Vehicle Report",
      "Green Taxi Complaint",
      "Green Taxi Report",
      "Taxi Complaint",
      "Taxi Compliment",
      "Taxi Licensee Complaint",
      "Taxi Report"
    ],
    "Taxi - Lost and Found": [
      "Found Property",
      "Lost Property"
    ],
    "Traffic and Parking": [
      "Abandoned Vehicle",
      "Blocked Driveway",
      "Illegal Parking",
      "Traffic"
    ],
    "Trees": [
      "Damaged Tree",
      "Dead/Dying Tree",
      "Illegal Tree Damage",
      "New Tree Request",
      "Overgrown Tree/Branches",
      "Root/Sewer/Sidewalk Condition",
      "Uprooted Stump",
      "Wood Pile Remaining"
    ],
    "Tunnels": [
      "DEP Tunnel Condition",
      "Tunnel Condition"
    ],
    "Vehicles": [
      "Abandoned Vehicle"
    ],
    "Water": [
      "Building Drinking Water Tank",
      "Waste Water Treatment Plant",
      "Water Conservation",
      "Water Maintenance",
      "Water Quality"
    ]
}