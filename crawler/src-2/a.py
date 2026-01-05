mysikuli.py

from sikuli import *
import time
import sys
import traceback

# =========================
# BOOT / ARGUMENT LOGGING
# =========================

print("========== SIKULI BOOT ==========")
print("RAW sys.argv:", sys.argv)

args = sys.argv[1:]
print("PARSED args (sys.argv[1:]):", args)

address = args[0] if len(args) > 0 else None
print("RESOLVED address:", repr(address))
print("================================\n")

def log(msg):
    ts = time.strftime("[%H:%M:%S]")
    print("%s %s" % (ts, msg))

# =========================
# TARGET ADDRESS CHECK
# =========================

def find_target_address():
    log("---- find_target_address() ENTER ----")

    if not address:
        log("⚠️ address is None or empty → skipping address check")
        return False

    popup_region = Region(321,420,283,336)
    log("Popup region defined: %s" % popup_region)

    try:
        text_found = popup_region.text()
        log("RAW OCR TEXT:")
        log(repr(text_found))
    except Exception as e:
        log("❌ OCR FAILED:")
        log(traceback.format_exc())
        return False

    if not text_found:
        log("⚠️ OCR returned empty / None text")
        return False


    addr_norm = normalize(address)
    text_norm = normalize(text_found)
    
    log("ADDRESS (normalized): %s" % addr_norm)
    log("OCR TEXT (normalized): %s" % text_norm)
    
    if addr_norm in text_norm:
        log("✅ TARGET ADDRESS FOUND ✅")
        log("SIKULI_DONE")
        return True
    else:
        log("❌ TARGET ADDRESS NOT FOUND")
        return False

    log("ADDRESS (upper): %s" % addr_upper)
    log("OCR TEXT (upper): %s" % text_upper)

    if addr_upper in text_upper:
        log("✅ TARGET ADDRESS FOUND ✅")
        log("SIKULI_DONE")
        return True
    else:
        log("❌ TARGET ADDRESS NOT FOUND")
        return False

# =========================
# BROWSE FEATURES CHECK
# =========================

def find_browse_features():
    log("---- find_browse_features() ENTER ----")

    target_text = "BROWSE FEATURES"
    popup_region = Region(321,420,283,336)
    log("Popup region defined: %s" % popup_region)

    try:
        text_found = popup_region.text()
        log("RAW OCR TEXT:")
        log(repr(text_found))
    except Exception:
        log("❌ OCR FAILED:")
        log(traceback.format_exc())
        return False

    if not text_found:
        log("⚠️ OCR returned empty text")
        return False

    text_upper = text_found.upper()
    log("OCR TEXT (upper): %s" % text_upper)

    if target_text in text_upper:
        log("✅ 'BROWSE FEATURES' STRING FOUND IN OCR")

        try:
            log("Attempting findText('%s')" % target_text)
            match = popup_region.findText(target_text)
            log("findText() result: %s" % match)

            if match:
                click(match)
                log("🖱️ Clicked 'Browse Features' via OCR match")

                if exists("1759951160074.png"):
                    log("Back button image exists")
                    click("1759951160074.png")
                    log("Clicked back button")
                    wait(0.5)

                    if exists("1762295808187.png"):
                        log("< icon exists")
                        click("1762295808187.png")
                        log("Clicked < icon")
            else:
                log("⚠️ findText returned None (no match)")
        except Exception:
            log("❌ findText() EXCEPTION:")
            log(traceback.format_exc())

        return True
    else:
        log("❌ 'BROWSE FEATURES' NOT FOUND IN OCR")
        return False

# =========================
# MAIN AUTOMATION
# =========================

def open_clean_chrome_and_scroll(url):
    log("---- open_clean_chrome_and_scroll() ENTER ----")
    log("Target URL: %s" % url)

    try:
        s = Screen()
        log("Screen object created")

        width = s.w
        height = s.h
        log("Screen size: %sx%s" % (width, height))

        x = int(width * 0.9)
        y = int(height * 0.5)
        log("Initial click location: (%s, %s)" % (x, y))

        s.click(Location(x, y))
        log("Clicked initial location")

        circles = []

        for pattern_file in [
            Pattern("1759950701174.png").similar(.83),
            Pattern("1759950689124.png").similar(.80),
            "1759955732404.png"
        ]:
            log("Searching for pattern: %s" % pattern_file)
            try:
                found = list(s.findAll(pattern_file))
                log("FOUND %s matches" % len(found))
                circles += found
            except FindFailed:
                log("❌ NO matches for %s" % pattern_file)
            except Exception:
                log("❌ EXCEPTION during findAll:")
                log(traceback.format_exc())

        log("TOTAL circles found: %s" % len(circles))

        for idx, circle in enumerate(circles, start=1):
            log("---- Circle #%s ----" % idx)
            log("Circle match: %s" % circle)

            click(circle)
            log("👉 Clicked circle #%s" % idx)

            wait(0.5)

            find_browse_features()

            wait(0.2)

            if find_target_address():
                log("🎯 SUCCESS — breaking loop")
                break

            if s.exists("1759953339420.png"):
                log("Close popup image exists")
                click("1759953339420.png")
                log("❌ Closed popup")

    except Exception:
        log("❌ FATAL EXCEPTION IN MAIN:")
        log(traceback.format_exc())

def normalize(s):
    try:
        if isinstance(s, unicode):
            return s.encode("utf-8", "ignore").decode("utf-8").upper()
        else:
            return s.decode("utf-8", "ignore").upper()
    except:
        return str(s).upper()
    
# =========================
# RUN
# =========================

url = "https://nyc311.microsoftcrmportals.com/check-status/"
log("🚀 SCRIPT START")
open_clean_chrome_and_scroll(url)
log("🎯 SCRIPT FINISHED")














circles.py

from sikuli import *
import os, time, sys

def log(msg):
    timestamp = time.strftime("[%H:%M:%S]")
    print(msg)

def open_clean_chrome_and_scroll(url):
   

    log("scrolling done, continuing")

    s = Screen() 
    width = s.w
    height = s.h
    x = int(width * 0.9)
    y = int(height * 0.5)

    s.click(Location(x, y))

    wait(1)
    
    try:
        log("🌐 Starting automation...")
        if 1:
            if 1:
                circles = []
                
                for pattern_file in [
                    Pattern("1759950701174.png").similar(.83),
                    Pattern("1759950689124.png").similar(.80),
                    "1759955732404.png"
                ]:
                    try:
                        found = list(s.findAll(pattern_file))
                        circles += found
                    except:
                        log("No matches for %s" % pattern_file)
                        
                count = 0
                for idx, circle in enumerate(circles, start=1):
                    
                    log("starting next idx")
                    click(circle)
                    log("👉 Clicked circle %s" % idx)
                    
                    runPlaywright("default", "False")
                    if s.exists("1762113903766.png"):
                        click("1762113903766.png")
                        log("closed popup")
                        
                run_new_sikuli_script("/Users/mishkamusaelyan/Desktop/mysikuli.sikuli/doe.sikuli")
              
                    
    except Exception as e:
        log(e)

def run_new_sikuli_script(path):
    try:
        # launch another Sikuli script with the same JAR that’s currently running
        cmd = 'java -jar ~/Downloads/sikulixidemacm-2.0.6-20230417.154405-2.jar -r "%s"' % path
        log("🚀 Running new Sikuli script: %s" % path)
        os.system(cmd + " &")  # run asynchronously
    except Exception as e:
        log("❌ Failed to run new Sikuli script: %s" % e)

import subprocess

def runPlaywright(mode="default", firstLaunch="False"):
    try:
        log("▶️ Running Playwright (background)...")
        cmd = "cd /Users/mishkamusaelyan/Development/Back_End_Development/crawler && npx ts-node src/ha.ts {} {}".format(mode, firstLaunch)
        log("🟢 trying runplaywright.")

        log("starting playwright")
        subprocess.Popen(["bash", "-c", cmd])
        log("wait_for_playwright_to_finish")
        wait(0.5)
        wait_for_playwright_to_finish()  # ensures Sikuli waits until Playwright flag cleared
    except Exception as e:
        log("❌ Error running npm start: %s" % e)

def wait_for_playwright_to_finish():
    log("⏳ Waiting for Playwright to finish...")

    # Wait up to 10 s for flag to appear
    for i in range(10):
        if os.path.exists("/Users/mishkamusaelyan/automation-data/playwright_flag.txt"):
            log("🟡 Playwright started (flag found)")
            break
        log("… waiting for flag to appear")
        wait(1)
    else:
        log("⚠️ No flag appeared — Playwright may not have started")
        return

    # Now wait for flag to disappear
    while os.path.exists("/Users/mishkamusaelyan/automation-data/playwright_flag.txt"):
        log("yes it is there, still running")
        wait(1)
    log("🟢 Playwright done — continuing.")


url = "https://nyc311.microsoftcrmportals.com/check-status/"
open_clean_chrome_and_scroll(url)
log("🎯 Script finished.")






doe.py

from sikuli import *
import os, time, json
import subprocess
import re
from datetime import datetime, date, timedelta

similarSRs = "/Users/mishkamusaelyan/automation-data/SRAddresses.txt"

def log(msg):
    timestamp = time.strftime("[%H:%M:%S]")
    print("[%s] %s" % (timestamp, msg))

def load_addresses():
    if not os.path.exists(similarSRs):
        log("❌ No address file found at %s" % similarSRs)
        return []

    try:
        with open(similarSRs, "r") as f:
            data = json.load(f)
            if isinstance(data, list):
                log("📦 Loaded %d addresses from file" % len(data))
                return data
            else:
                log("⚠️ File not array — clearing file.")
                return []
    except Exception as e:
        log("❌ Failed to load addresses: %s" % e)
        return []

def open_chrome(url):
    try:
        os.system("open -a 'Google Chrome'")
        wait(1)
    except:
        log("❌ Could not open Google Chrome")
    
def search_address(house_no, street, borough, url):
    App.focus("Google Chrome")
    wait(0.5)
    type("l", Key.CMD)
    paste(url)
    type(Key.ENTER)
    wait(0.5)
    s = Region(0, 60, Screen().w, Screen().h - 100)
    if exists(Pattern("search_by_property.png").similar(.80), 10):    
        m = getLastMatch()
        target_loc = m.getTarget()
        offset_loc = Location(target_loc.getX() + 30, target_loc.getY() + 25)
        click(offset_loc)
        log("🔍 Opened address input section")
        borough_popup_region = Region(421,504,575,241)
        wait(0.5)
        log("🔍 Scanning popup region for text...")
        borough_text = borough_popup_region.text().upper()
        log("OCR result: %s" % borough_text)
        borough_text = borough_text.encode('utf-8', 'ignore').decode('utf-8', 'ignore')
        borough_text = borough_text.upper()

        if borough.upper() in borough_text:
            log("Found borough text match: %s" % borough)
            try:
                match = borough_popup_region.findText(borough.upper())
                if match:
                    click(match)
                    log("Clicked borough match")
            except FindFailed:
                log("⚠️ findText() failed, clicked region center instead.")

        try:
            if borough_popup_region.exists(Pattern("house_no.png").similar(.80), 5):
                m = borough_popup_region.getLastMatch()
                label_center = m.getTarget()

                houseno_input_box = Location(label_center.getX() + 60, label_center.getY())
                click(houseno_input_box)
                wait(0.3)
                paste(house_no)
                log("Entered house number: %s" % house_no)

                street_input_box = Location(label_center.getX() + 150, label_center.getY())
                click(street_input_box)
                wait(0.3)
                paste(street)
                log("Entered street: %s" % street)

                go_button = Location(label_center.getX() + 315, label_center.getY())
                click(go_button)
                log("Clicked Go")

                if exists(Pattern("property_file_overview.png").similar(.60), 30):
                    for i in range(30):
                        type(Key.DOWN)
                    
                    if exists("c_blue.png", 1.5):
                        click("c_blue.png")
                        copyTable()
                    elif exists("c_black.png", 1.5):
                        click("c_black.png")
                        copyTable()
                        log("Clicked 'Complaints' or result link.")
            else:
                log("Could not find 'House No:' label image.")
        except FindFailed:
            log("findText() failed unexpectedly.")

def copyTable():
    try:
        c = 0
        while(c < 1):
            c += 1
            s = Screen() 
            width = s.w 
            height = s.h 
            x = int(width * 0.9) 
            y = int(height * 0.5) 
            next_button = Pattern("next_button.png").targetOffset(-90,0)
            s.click(Location(x, y))
            # --- find table start ---
            p = Pattern("p.png").similar(.77).targetOffset(-30,-8)
            wait(p,10)
            click()
            log("Table detected")
            
            # Click top-left of table        
            mouseMove(p) 
            
            # Hold mouse down 
            mouseDown(Button.LEFT)
    
            # --- scroll until end ---
            end = Pattern("end.png").targetOffset(-99,-7)
    
            MAX_SCROLLS = 80
            count = 0
    
            while count < MAX_SCROLLS:
                if exists(end, 0.05):
                    log("Table end detected")
                    break
                type(Key.DOWN)
                count += 1
            else:
                log("❌ End of table never found")
                return
    
            # --- shift + click to select ---
            if exists(next_button, 1):
                log("\n\n\n\n\n\n\n\n\n\n")
                mouseMove(next_button)
            else:
                mouseMove(end)
                
            wait(0.15)
            type("c", Key.CMD)
            log("✅ Table copied")
            mouseUp(Button.LEFT)
            wait(0.2)
                
            raw_text = getClipboardText()
            
            if raw_text.strip():
                log("📋 \n\n\n\n\nCopied %d chars" % len(raw_text))
            else:
                log("\n\n\n\nClipboard empty")
     
            output_file = "/Users/mishkamusaelyan/automation-data/bis_complaints.txt"

            columns, rows = extract_last_month_rows(raw_text)
            email_body = format_table_for_email(columns, rows)
            
            append_table_once(output_file, email_body)

            

            # next_button_copied = Pattern("1766112610113.png").similar(.83) 
            # click(next_button)
            
    except FindFailed:
        log("❌ Table not found")

def getClipboardText():
    try:
        return subprocess.check_output("pbpaste", shell=True).decode("utf-8")
    except:
        return ""

def extract_last_month_rows(raw_text):
    # ---- column names ----
    columns = [
        "Complaint Number",
        "Address",
        "Date Entered",
        "Category",
        "Inspection Date",
        "Disposition",
        "Status"
    ]

    # ---- calculate last calendar month ----
    today = date.today()
    cutoff_date = today - timedelta(days=30)
    first_of_this_month = today.replace(day=1)
    last_month_end = first_of_this_month - timedelta(days=1)
    last_month_start = last_month_end.replace(day=1)

    # ---- regex for a valid row (starts with complaint number) ----
    pattern = (
        r'^(\S+)\s+(.+?)\s+'
        r'(\d{2}/\d{2}/\d{4})\s+'
        r'(\S+)'
        r'\s*(\d{2}/\d{2}/\d{4})?'
        r'\s*(\S+)?'
        r'\s*(\S+)?$'
    )
    
    row_pattern = re.compile(pattern)


    rows = []

    for line in raw_text.splitlines():
        line = line.strip()
        if not line:
            continue

        match = row_pattern.match(line)
        if not match:
            continue  # skip description lines

        (
            complaint_no,
            address,
            date_entered,
            category,
            inspection_date,
            disposition,
            status
        ) = match.groups()

        # ---- normalize disposition vs status ----
        disp = disposition or ""
        stat = status or ""

        # If disposition looks like a STATUS (3 chars), move it
        if disp and len(disp) == 3 and not stat:
            stat = disp
            disp = ""

        # If status looks like a DISPOSITION (2 chars), move it
        if stat and len(stat) == 2 and not disp:
            disp = stat
            stat = ""

        entered_date = datetime.strptime(date_entered, "%m/%d/%Y").date()

        # ---- filter last month ----
        if entered_date < cutoff_date:
            continue

        rows.append({
            "Complaint Number": complaint_no,
            "Address": address,
            "Date Entered": date_entered,
            "Category": category,
            "Inspection Date": inspection_date or "",
            "Disposition": disp,
            "Status": stat
        })

    return columns, rows

def format_table_for_email(columns, rows):
    # ---- minimum column widths (tweak as needed) ----
    MIN_WIDTHS = {
        "Complaint Number": 16,
        "Address": 45,
        "Date Entered": 14,
        "Category": 10,
        "Inspection Date": 16,
        "Disposition": 12,
        "Status": 8
    }

    # start widths at the max of header length or defined minimum
    widths = {
        col: max(len(col), MIN_WIDTHS.get(col, len(col)))
        for col in columns
    }

    # expand widths if any row value exceeds the minimum
    for row in rows:
        for col in columns:
            widths[col] = max(widths[col], len(str(row.get(col, ""))))

    # header
    header = " | ".join(col.ljust(widths[col]) for col in columns)

    # separator
    separator = "-" * len(header)

    # rows
    lines = []
    for row in rows:
        line = " | ".join(
            str(row.get(col, "")).ljust(widths[col]) for col in columns
        )
        lines.append(line)

    return "\n".join([header, separator] + lines)

def append_table_once(filepath, table_text):
    # Split table into lines
    lines = table_text.splitlines()

    if len(lines) < 3:
        return  # nothing to write

    header = lines[0]
    separator = lines[1]
    rows = lines[2:]

    file_exists = os.path.exists(filepath)
    file_has_content = file_exists and os.path.getsize(filepath) > 0

    with open(filepath, "a") as f:
        if not file_has_content:
            # Write everything
            f.write(header + "\n")
            f.write(separator + "\n")

        # Always append rows
        for row in rows:
            f.write(row + "\n")
            
def main():
    url = "https://a810-bisweb.nyc.gov/bisweb/bispi00.jsp"
    addresses = load_addresses()

    if not addresses:
        log("⚠️ No addresses to process.")
        return
    
    open_chrome(url)

    for idx, addr in enumerate(addresses, start=1):
        log("🏁 Processing %d/%d: %s" % (idx, len(addresses), addr))
        parsed = addr.get("parsedAddress", {})
        house = parsed.get("house_no", "")
        street = parsed.get("street", "")
        borough = parsed.get("borough", "BROOKLYN")

        log(house + " " + street + " " + borough)

        search_address(house, street, borough, url)
        log("Finished #%d" % idx)
        wait(1)  # small pause between each address

    log("🎯 All addresses processed!")

main()
