// import { chromium } from "playwright";
// import { exec } from "child_process";
// import fs from "fs";
// import { connectToOpenChrome, parseAddress } from "./service";

// [
//     'Air Quality',
//     'Animals',
//     'Apartments and Buildings',
//     'Beach, Pool or Sauna',
//     'Benefit Card Replacement',
//     'Bridges',
//     'Bus Stop Shelter',
//     'Cable',
//     'Collections',
//     'Consumers',
//     'Cooling Tower',
//     'Day Care',
//     'Derelict Bicycle',
//     'DRIE',
//     'Ferry',
//     'Food Establishment',
//     'For Hire Vehicle',
//     'Hazardous or Waste Material',
//     'Health',
//     'Highways',
//     'Homebound Evacuation',
//     'Homeless',
//     'Lead Kit Request',
//     'Link Kiosks',
//     'Literature',
//     'Litter',
//     'NA',
//     'Noise',
//     'Oil or Gas Spill',
//     'Parking Facility',
//     'Parking Meters',
//     'Parking Tickets',
//     'Parks Maintenance',
//     'Payphone',
//     'Personnel',
//     'Property Taxes',
//     'Quality of Life',
//     'Rodent',
//     'Sanitation Condition',
//     'Sanitation Enforcement',
//     'School Maintenance',
//     'SCRIE',
//     'Seniors',
//     'Sewer',
//     'Sidewalks',
//     'Snow',
//     'Standing Water',
//     'Street Signs',
//     'Streets',
//     'Tax Payer Advocate',
//     'Taxi',
//     'Taxi - Lost and Found',
//     'Traffic and Parking',
//     'Trees',
//     'Tunnels',
//     'Vehicles',
//     'Water'
// ]

// const SRObject = {
//     "AirQuality": [
//       "Air Quality",
//       "Construction Lead Dust",
//       "Indoor Air Quality"
//     ],
//     "Animals": [
//       "Animal Facility - No Permit",
//       "Animal-Abuse",
//       "Dead Animal",
//       "Harboring Bees/Wasps",
//       "Illegal Animal Kept as Pet",
//       "Illegal Animal Sold",
//       "Pet Sale",
//       "Trapping Pigeon",
//       "Unleashed Dog",
//       "Unlicensed Dog",
//       "Unsanitary Animal Facility",
//       "Unsanitary Animal Pvt Property",
//       "Unsanitary Pigeon Condition"
//     ],
//     "ApartmentsandBuildings": [
//       "Abandoned Building",
//       "Adult Establishment",
//       "Advertising Sign",
//       "Appliance",
//       "Appliance",
//       "Appliance",
//       "Appliance",
//       "Appliance",
//       "Appliance",
//       "Asbestos",
//       "Awning/Canopy/Marquee",
//       "Boiler",
//       "Building Condition",
//       "Building Condition",
//       "Building Exit",
//       "Building Sign",
//       "Building Sprinkler System",
//       "Certificate of Occupancy",
//       "Construction In Progress",
//       "COVID-19 Executive Order",
//       "Crane",
//       "Curb Cut/Driveway",
//       "Debris",
//       "Deck Safety",
//       "Demolition",
//       "DOB Posted Notice or Order",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Door/Window",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electric",
//       "Electrical Wiring",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Elevator",
//       "Excavation",
//       "Fence",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Flooring/Stairs",
//       "Gas Hookup/ Piping",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "General",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Heat/Hot Water",
//       "Illegal Conversion",
//       "Illegal Use",
//       "Indoor Sewage",
//       "Landmark Building",
//       "Light from Parking Lot",
//       "Mold",
//       "No Building Permit",
//       "Non-Residential Heat",
//       "Outside Building",
//       "Outside Building",
//       "Outside Building",
//       "Outside Building",
//       "Outside Building",
//       "Outside Building",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Paint/Plaster",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing",
//       "Plumbing Work in Past",
//       "Plumbing Work in Progress",
//       "Privately Owned Public Space",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety",
//       "Safety Net",
//       "Scaffold/Sidewalk Shed",
//       "Single Occupancy Bathroom",
//       "Single Room Occupancy",
//       "Smoking",
//       "Special Natural Area District",
//       "Suspended/Hanging Scaffold",
//       "Unlicensed Contractor",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unsanitary Condition",
//       "Unstable Building",
//       "Vacant Apartment",
//       "Vacant Apartment",
//       "Vent/Exhaust System",
//       "Wall /Retaining Wall",
//       "Water Drainage",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Water Leak",
//       "Window Guard",
//       "Zoning Violation"
//     ],
//     "Beach,PoolorSauna": [
//       "Beach/Pool/Sauna Complaint",
//       "Lifeguard"
//     ],
//     "BenefitCardReplacement": [
//       "Benefit Card Replacement"
//     ],
//     "Bridges": [
//       "Bridge Condition",
//       "DEP Bridge Condition"
//     ],
//     "BusStopShelter": [
//       "Bus Stop Shelter Complaint",
//       "Bus Stop Shelter Placement"
//     ],
//     "Cable": [
//       "Cable Complaint"
//     ],
//     "Collections": [
//       "Incorrect Data",
//       "Missed Collection",
//       "Seasonal Collection"
//     ],
//     "Consumers": [
//       "Consumer Complaint"
//     ],
//     "CoolingTower": [
//       "Cooling Tower"
//     ],
//     "DayCare": [
//       "Day Care"
//     ],
//     "DerelictBicycle": [
//       "Abandoned Bike"
//     ],
//     "DRIE": [
//       "DRIE"
//     ],
//     "Ferry": [
//       "Ferry Complaint",
//       "Ferry Inquiry",
//       "Ferry Permit"
//     ],
//     "FoodEstablishment": [
//       "Food Establishment",
//       "Food Poisoning",
//       "Mobile Food Vendor",
//       "Trans Fat",
//       "Vendor Enforcement"
//     ],
//     "ForHireVehicle": [
//       "FHV Licensee Complaint",
//       "For Hire Vehicle Complaint"
//     ],
//     "HazardousorWaste Material": [
//       "Dry Weather Discharge",
//       "Hazardous Material",
//       "Industrial Waste"
//     ],
//     "Health": [
//       "Calorie Labeling",
//       "Drinking Water",
//       "Mosquitoes",
//       "Poison Ivy",
//       "Radioactive Material",
//       "Smoking or Vaping",
//       "Tanning",
//       "Tattooing",
//       "Tobacco or Non-Tobacco Sale",
//       "Urgent Received By Office-ORH",
//       "X-Ray Machine/Equipment"
//     ],
//     "Highways": [
//       "DEP Highway Condition",
//       "Highway Condition",
//       "Highway Condition",
//       "Highway Sign - Damaged",
//       "Highway Sign - Dangling",
//       "Highway Sign - Missing"
//     ],
//     "HomeboundEvacuation": [
//       "Homebound Evacuation 1",
//       "Homebound Evacuation 2",
//       "Homebound Evacuation 3",
//       "Homebound Evacuation 4"
//     ],
//     "Homeless": [
//       "Homeless Person Assistance"
//     ],
//     "LeadKitRequest": [
//       "Lead"
//     ],
//     "LinkKiosks": [
//       "LinkNYC"
//     ],
//     "Literature": [
//       "ACS Literature Request",
//       "DCWP Literature Request",
//       "DEP Literature Request",
//       "DOF Literature Request",
//       "DORIS Literature Request",
//       "DOT Literature Request",
//       "DPR Literature Request",
//       "HPD Literature Request",
//       "OEM Literature Request",
//       "SBS Literature Request"
//     ],
//     "Litter": [
//       "Dirty Condition",
//       "Illegal Dumping",
//       "Litter Basket Complaint",
//       "Litter Basket Request",
//       "Lot Condition"
//     ],
//     "NA": [
//       "Cannabis Retailer",
//       "OEM Disable Vehicle"
//     ],
//     "Noise": [
//       "Noise",
//       "Noise - Commercial",
//       "Noise - Helicopter",
//       "Noise - House of Worship",
//       "Noise - Park",
//       "Noise - Residential",
//       "Noise - Street/Sidewalk",
//       "Noise - Vehicle"
//     ],
//     "OilorGasSpill": [
//       "Oil or Gas Spill"
//     ],
//     "ParkingFacility": [
//       "Municipal Parking Facility"
//     ],
//     "ParkingMeters": [
//       "Broken Parking Meter"
//     ],
//     "ParkingTickets": [
//       "DOF Parking - DMV Clearance",
//       "DOF Parking - Payment Issue",
//       "DOF Parking - Request Copy",
//       "DOF Parking - Request Status",
//       "DOF Parking - Tax Exemption"
//     ],
//     "ParksMaintenance": [
//       "Animal in a Park",
//       "DPR Internal",
//       "Maintenance or Facility",
//       "Violation of Park Rules"
//     ],
//     "Payphone": [
//       "Public Payphone Complaint"
//     ],
//     "Personnel": [
//       "Sanitation Worker or Vehicle Complaint"
//     ],
//     "PropertyTaxes": [
//       "DOF Property - City Rebate",
//       "DOF Property - Owner Issue",
//       "DOF Property - Payment Issue",
//       "DOF Property - Property Value",
//       "DOF Property - Reduction Issue",
//       "DOF Property - Request Copy",
//       "DOF Property - RPIE Issue",
//       "DOF Property - Update Account"
//     ],
//     "QualityofLife": [
//       "Bike/Roller/Skate Chronic",
//       "Disorderly Youth",
//       "Drinking",
//       "Drug Activity",
//       "Encampment",
//       "Encampment",
//       "Graffiti",
//       "Illegal Fireworks",
//       "Non-Emergency Police Matter",
//       "Panhandling",
//       "Posting Advertisement",
//       "Squeegee",
//       "Urinating in Public"
//     ],
//     "Rodent": [
//       "Rodent"
//     ],
//     "SanitationCondition": [
//       "Recycling Basket Complaint",
//       "Sidewalk Cleaning Sticker Request",
//       "Transfer Station Complaint"
//     ],
//     "SanitationEnforcement": [
//       "Commercial Disposal Complaint",
//       "DSNY Internal",
//       "Dumpster Complaint",
//       "Illegal Posting",
//       "Institution Disposal Complaint",
//       "Residential Disposal Complaint",
//       "Retailer Complaint"
//     ],
//     "SchoolMaintenance": [
//       "School Maintenance"
//     ],
//     "SCRIE": [
//       "SCRIE"
//     ],
//     "Seniors": [
//       "Case Management Agency Complaint",
//       "Home Delivered Meal - Missed Delivery",
//       "Legal Services Provider Complaint"
//     ],
//     "Sewer": [
//       "Green Infrastructure",
//       "Sewer Maintenance"
//     ],
//     "Sidewalks": [
//       "Bench",
//       "Curb Condition",
//       "DEP Sidewalk Condition",
//       "Obstruction",
//       "Public Toilet",
//       "Sidewalk Condition"
//     ],
//     "Snow": [
//       "Snow or Ice"
//     ],
//     "StandingWater": [
//       "Standing Water"
//     ],
//     "StreetSigns": [
//       "Street Sign - Damaged",
//       "Street Sign - Dangling",
//       "Street Sign - Missing"
//     ],
//     "Streets": [
//       "DEP Street Condition",
//       "Street Condition",
//       "Street Sweeping Complaint"
//     ],
//     "TaxPayerAdvocate": [
//       "Advocate - Levy",
//       "Advocate - Lien",
//       "Advocate - Other",
//       "Advocate - RPIE",
//       "Advocate-Business Tax",
//       "Advocate-Commercial Exemptions",
//       "Advocate-Co-opCondo Abatement",
//       "Advocate-Foreclosure",
//       "Advocate-Personal Exemptions",
//       "Advocate-Prop Class Incorrect",
//       "Advocate-Prop Refunds/Credits",
//       "Advocate-Property Value",
//       "Advocate-SCRIE/DRIE",
//       "Advocate-UBT",
//       "Taxpayer Advocate Inquiry"
//     ],
//     "Taxi": [
//       "For Hire Vehicle Report",
//       "Green Taxi Complaint",
//       "Green Taxi Report",
//       "Taxi Complaint",
//       "Taxi Compliment",
//       "Taxi Licensee Complaint",
//       "Taxi Report"
//     ],
//     "Taxi-LostandFound": [
//       "Found Property",
//       "Lost Property"
//     ],
//     "TrafficandParking": [
//       "Abandoned Vehicle",
//       "Blocked Driveway",
//       "Illegal Parking",
//       "Traffic"
//     ],
//     "Trees": [
//       "Damaged Tree",
//       "Dead/Dying Tree",
//       "Illegal Tree Damage",
//       "New Tree Request",
//       "Overgrown Tree/Branches",
//       "Root/Sewer/Sidewalk Condition",
//       "Uprooted Stump",
//       "Wood Pile Remaining"
//     ],
//     "Tunnels": [
//       "DEP Tunnel Condition",
//       "Tunnel Condition"
//     ],
//     "Vehicles": [
//       "Abandoned Vehicle"
//     ],
//     "Water": [
//       "Building Drinking Water Tank",
//       "Waste Water Treatment Plant",
//       "Water Conservation",
//       "Water Maintenance",
//       "Water Quality"
//     ]
// }


// async function collectAddresses() {
//   const mypage = await connectToOpenChrome();

//   try {

//     // 1+ problem
//     await mypage.waitForSelector("calcite-list-item span[slot='content']", { timeout: 5000 });
//     var spans = await mypage.locator("calcite-list-item span[slot='content']").all();
//     spans = spans.slice(1);

//     for (const span of spans) {
//       const textBeforeBr = await span.evaluate((el) => {
//         const child = el.childNodes[0];
//         return child && child.nodeType === Node.TEXT_NODE ? child.textContent?.trim() : "";
//       });
//       console.log(textBeforeBr);
//     }
//   } catch(e) {
//     // 1 problem

//     // console.log(e)
//     // const address = await mypage.waitForSelector(".esri-feature-content div p", { timeout: 5000 });
//     // const addressValue = await address.textContent()
//     // console.log(addressValue)
//     // const parsedAddress = addressValue ? parseAddress(addressValue) : "";
    

//     await mypage.waitForSelector("h2[slot='header-content']", { timeout: 5000 });

//     const textBeforeBr = await mypage.locator("h2[slot='header-content']").evaluate((el) => {
//       const firstNode = el.childNodes[0];
//       return firstNode && firstNode.nodeType === Node.TEXT_NODE
//         ? firstNode.textContent?.trim()
//         : "";
//     });

//     console.log(textBeforeBr);
//   }
// }