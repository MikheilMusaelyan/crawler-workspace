"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.launchPersistentChrome = launchPersistentChrome;
exports.connectToOpenChrome = connectToOpenChrome;
exports.parseAddress = parseAddress;
exports.collectSRs = collectSRs;
exports.runSikuliAndWait = runSikuliAndWait;
exports.cleanupSRAddresses = cleanupSRAddresses;
exports.appendSRSAddresses = appendSRSAddresses;
exports.compareNewSRSList = compareNewSRSList;
exports.sendEmail = sendEmail;
exports.findKeyByValue = findKeyByValue;
const playwright_1 = require("playwright");
const child_process_1 = require("child_process");
const fs_1 = __importDefault(require("fs"));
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
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
let persistentContext = null;
let persistentPage = null;
async function launchPersistentChrome() {
    if (persistentContext && persistentPage) {
        console.log("♻️ Reusing existing Chromium instance");
        return { browser: persistentContext, page: persistentPage };
    }
    console.log("🚀 Launching persistent Chromium");
    // ✅ Use a profile dir that the `automation` user definitely owns
    const baseProfileDir = path_1.default.join(process.env.HOME || "/Users/automation", "Library", "Caches", "playwright-chrome-profile");
    fs_1.default.mkdirSync(baseProfileDir, { recursive: true });
    const launch = async (userDataDir) => {
        persistentContext = await playwright_1.chromium.launchPersistentContext(userDataDir, {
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
    }
    catch (err) {
        // If profile is locked or corrupted, fall back to a fresh temp profile
        console.warn("⚠️ Persistent profile failed, falling back to temp profile:", err?.message || err);
        const tempProfileDir = fs_1.default.mkdtempSync(path_1.default.join(os_1.default.tmpdir(), "pw-profile-"));
        return await launch(tempProfileDir);
    }
}
async function connectToOpenChrome() {
    const browser = await playwright_1.chromium.connectOverCDP("http://localhost:9222");
    const context = browser.contexts()[0];
    const page = context.pages()[0];
    try {
        await page.bringToFront();
    }
    catch (e) {
        console.log(e);
    }
    return page;
}
function parseAddress(address) {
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
    let borough = null;
    for (const b of boroughs) {
        if (cleaned.toUpperCase().includes(b)) {
            borough = b;
            break;
        }
    }
    return { house_no, street, borough };
}
async function collectSRs() {
    try {
        const mypage = await connectToOpenChrome();
        console.log('conencteedddd!!!!!!');
        const getSRInfo = async () => {
            try {
                const address = mypage.locator('div.esri-feature-content div p');
                try {
                    await address.first().waitFor({ state: 'visible', timeout: 10000 });
                }
                catch (e) {
                    throw new Error('Address text is empty');
                }
                const text = await address.innerText();
                if (text == "" || !text) {
                    throw new Error('Address text is empty');
                }
                const addressValue = await address.textContent();
                const parsedAddress = parseAddress(addressValue || '');
                console.log('✅ got address ' + parsedAddress);
                // Target the root container
                const container = mypage.locator('div.esri-feature-content div');
                const problem = await mypage
                    .locator('h2.esri-features__heading')
                    .evaluate(el => el.innerText.split('\n')[0].trim());
                // Extract each field using <b> + text node
                const status = await container.locator('b:text("Status:")').evaluate(el => el?.nextSibling?.textContent?.trim() || "");
                let submitted_date_raw = await container
                    .locator('b:text("Submitted Date:")')
                    .evaluate(el => el?.nextSibling?.textContent?.trim() || "");
                // Convert human date → ISO
                const submitted_date = new Date(submitted_date_raw).toISOString();
                console.log({ problem, parsedAddress, status, submitted_date });
                arr.push({ problem, parsedAddress, status, submitted_date });
            }
            catch (e) {
                console.log(e);
                throw e;
            }
        };
        await mypage.waitForTimeout(1000);
        const rightArrow = mypage.locator('calcite-action[title="Next"]');
        await rightArrow.waitFor({ state: 'visible', timeout: 3000 });
        await rightArrow.click();
        var amountOfSRs = -1;
        try {
            const amountOfSRsElement = mypage.locator("div.esri-feature-content div b").first();
            const aas = await amountOfSRsElement.textContent();
            console.log('content, ', aas);
            console.log("textcontext: " + aas);
            amountOfSRs = Number(await amountOfSRsElement.textContent()) || -3;
            console.log('found amount', amountOfSRs);
        }
        catch (e) {
            console.log('could not find amount of SRs, defaulting to 1');
        }
        console.log(amountOfSRs + ' SRs found');
        const arr = [];
        if (amountOfSRs == -1) {
            try {
                await getSRInfo();
            }
            catch (e) {
                console.log(e);
            }
        }
        else if (amountOfSRs > 0) {
            for (let i = 0; i < amountOfSRs; i++) {
                await rightArrow.click();
                await mypage.waitForTimeout(150);
                try {
                    await getSRInfo();
                }
                catch (e) {
                    console.log(e);
                }
            }
        }
        else {
            console.log(" Number(await amountOfSRsElement.textContent()) didn't work.");
        }
        const sorted = arr.sort((a, b) => new Date(a.submitted_date).getTime() -
            new Date(b.submitted_date).getTime());
        return sorted;
    }
    catch (e) {
        console.log(e);
        return [];
    }
}
function runSikuliAndWait(fileName, args) {
    return new Promise((resolve, reject) => {
        const hasArgs = Array.isArray(args) && args.length > 0;
        const argsString = hasArgs
            ? ` --args ${args.map(a => `"${a}"`).join(" ")}`
            : "";
        const command = `java -jar ~/Downloads/sikulixidemacm-2.0.6-20230417.154405-2.jar ` +
            `-r "${fileName}"${argsString}`;
        const sikuli = (0, child_process_1.exec)(command);
        sikuli.stdout?.on("data", (data) => {
            const text = data.toString();
            process.stdout.write(text);
            if (text.includes("SIKULI_DONE")) {
                console.log("✅ Sikuli finished, continuing...");
                resolve();
            }
        });
        sikuli.stderr?.on("data", (data) => console.error("⚠️ Sikuli:", data.toString()));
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
function cleanupSRAddresses() {
    try {
        if (fs_1.default.existsSync(SR_ADDRESSES_FILE)) {
            fs_1.default.writeFileSync(SR_ADDRESSES_FILE, "[]");
            console.log(`🧹 Cleared ${SR_ADDRESSES_FILE} — file reset to empty array.`);
        }
        else {
            console.log("⚠️ SRAddresses.txt not found — nothing to clean.");
        }
    }
    catch (err) {
        console.error("❌ Error cleaning SRAddresses.txt:", err);
    }
}
// on each circle click of their sr, we quickly run through the SRs
function appendSRSAddresses(list) {
    try {
        let existing = [];
        if (fs_1.default.existsSync(SR_ADDRESSES_FILE)) {
            const content = fs_1.default.readFileSync(SR_ADDRESSES_FILE, "utf-8").trim();
            if (content) {
                try {
                    existing = JSON.parse(content);
                }
                catch {
                    console.warn("⚠️ Existing SRAddresses file not valid JSON — recreating.");
                    existing = [];
                }
            }
        }
        // 📦 Combine and sort chronologically
        const updated = [...existing, ...list].sort((a, b) => new Date(a.submitted_date).getTime() -
            new Date(b.submitted_date).getTime());
        // .slice(0, 3);
        // for each NEW address of ours, for each iteration, we delete it after
        fs_1.default.writeFileSync(SR_ADDRESSES_FILE, JSON.stringify(updated, null, 2));
        if (list.length > 0) {
            console.log(`🔁 Updated ${SR_ADDRESSES_FILE} with ${updated.length} total items.`);
        }
        else {
            console.log(`✅ ${SR_ADDRESSES_FILE} unchanged (no new list provided).`);
        }
    }
    catch (err) {
        console.error("❌ Error appending SR addresses:", err);
    }
}
function compareNewSRSList(newList, address) {
    try {
        const permanentSRs = getPermanentSRPath(address);
        let existing = [];
        if (fs_1.default.existsSync(permanentSRs)) {
            const content = fs_1.default.readFileSync(permanentSRs, "utf-8").trim();
            if (content) {
                try {
                    existing = JSON.parse(content);
                }
                catch {
                    console.warn("⚠️ Existing SRS file not valid JSON — recreating.");
                    existing = [];
                }
            }
        }
        if (existing.length === 0) {
            fs_1.default.writeFileSync(permanentSRs, JSON.stringify(newList, null, 2));
            console.log(`🆕 Created new ${permanentSRs} with ${newList.length} items.`);
            return [];
        }
        // console.log('this is existing: ', existing)
        // console.log('this is newList: ', newList)
        const lastExistingDate = new Date(existing[existing.length - 1].submitted_date);
        // ✅ find index of first new item newer than that
        const startIndex = newList.findIndex(item => new Date(item.submitted_date) > lastExistingDate);
        const newItems = startIndex === -1 ? [] : newList.slice(startIndex);
        console.log('this is newItems: ', newItems);
        if (newItems.length > 0) {
            // Append new items and sort chronologically
            const updated = [...existing, ...newItems]
                .sort((a, b) => new Date(a.submitted_date).getTime() -
                new Date(b.submitted_date).getTime());
            fs_1.default.writeFileSync(permanentSRs, JSON.stringify(updated, null, 2));
            console.log(`🔁 Updated ${permanentSRs} with ${updated.length} items.`);
            console.log("🆕 New items detected:", updated);
            return updated;
        }
        else {
            console.log("✅ No new items — SRS file unchanged.");
            return [];
        }
    }
    catch (err) {
        console.error("❌ Error saving SRS list:", err);
        return [];
    }
}
const nodemailer_1 = __importDefault(require("nodemailer"));
/**
 * Sends an email using SMTP.
 * Configure your credentials below.
 */
async function sendEmail(subject, body) {
    // ⚠️  use environment variables for credentials in production
    const transporter = nodemailer_1.default.createTransport({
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
function findKeyByValue(value) {
    for (const [key, values] of Object.entries(SRObject)) {
        if (values.includes(value)) {
            return key;
        }
    }
    return null;
}
function normalizeAddressForFile(address) {
    return address
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}
function ensureDir(dir) {
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
}
function getPermanentSRPath(address) {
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
};
