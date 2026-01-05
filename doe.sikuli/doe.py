from sikuli import *
import os, time, json
import subprocess
import re
from datetime import datetime, date, timedelta

similarSRs = "/Users/automation/automation-data/SRAddresses.txt"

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
        # Launch Chrome
        os.system("open -a 'Google Chrome'")
        wait(0.5)

        # Wait until Chrome is focusable
        for _ in range(20):
            if App.focus("Google Chrome"):
                break
            wait(0.5)
        else:
            log("❌ Chrome never became focusable")
            return

        # Ensure a window exists
        os.system("""osascript -e '
            tell application "Google Chrome"
                activate
                if (count of windows) = 0 then make new window
            end tell
        '""")

        wait(0.3)

        # ⬇️ SET WINDOW SIZE MANUALLY (big but NOT maximized)
        os.system("""osascript -e '
            tell application "Google Chrome"
                set bounds of front window to {0, 0, 1550, 900}
            end tell
        '""")

        wait(0.4)

        # Load URL
        type("l", Key.CMD)
        paste(url)
        type(Key.ENTER)

        # Wait until the page loads. Prefer waiting for the known UI element
        # used later ('search_by_property.png'). This avoids blind sleeps and
        # ensures we don't scroll / interact before the page is ready.
        if exists(Pattern("search_by_property.png").similar(.80), 30):
            log("✅ Chrome opened and page appears loaded (search control found)")
        else:
            log("⚠️ search control not found within 30s — falling back to short wait")
            wait(5)

        log("✅ Chrome opened and resized (big, not maximized)")

    except Exception as e:
        log("❌ Could not open Chrome: %s" % e)
    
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
                log("⚠️\n\n\n\n\n\n\n findText() failed, clicked region center instead.")

        try:
            if borough_popup_region.exists(Pattern("house_no.png").similar(.80), 5):
                m = borough_popup_region.getLastMatch()
                label_center = m.getTarget()

                houseno_input_box = Location(label_center.getX() + 70, label_center.getY())
                click(houseno_input_box)
                paste(house_no)
                wait(0.3)
                log("Entered house number: %s" % house_no)

                street_input_box = Location(label_center.getX() + 150, label_center.getY())
                click(street_input_box)
                wait(0.3)
                paste(street)
                log("Entered street: %s" % street)

                go_button = Location(label_center.getX() + 315, label_center.getY())
                click(go_button)
                log("Clicked Go")

                # Immediate non-interactive check: use OCR to detect the
                # 'Please enter a valid house number' message and skip this
                # address if present (avoids relying on an image file).
                try:
                    if detect_missing_house_number_text():
                        log("❌ Blocking message detected via OCR — closing tab, opening new tab, and skipping this address")
                        type("w", Key.CMD)
                        wait(0.3)
                        type("t", Key.CMD)
                        wait(0.5)
                        return
                except Exception as e:
                    log("❌ Error during OCR popup detection (non-blocking): %s" % e)

                # Ensure the property overview appears within 15s. If it
                # doesn't, assume the search failed or another modal blocked
                # progress and skip this address to move on.
                if not exists(Pattern("property_file_overview.png").similar(.60), 2):
                    log("❌ property_file_overview not found within 15s — closing tab, opening new tab, and skipping this address")
                    type("w", Key.CMD)
                    wait(0.3)
                    type("t", Key.CMD)
                    wait(0.5)
                    return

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
     
            output_file = "/Users/automation/automation-data/bis_complaints.txt"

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


def detect_missing_house_number_text(max_checks=6, interval=0.5):
    """
    Use OCR to detect the 'Please enter a valid house number' message.
    Returns True if the message is detected, False otherwise.
    """
    # Detect either the missing-house-number message or the borough-selection
    # message (or close variants). We check for token groups to be more
    # tolerant to OCR variations.
    variants = [
        ["PLEASE ENTER", "HOUSE", "NUMBER"],
        ["PLEASE SELECT", "VALID", "BOROUGH"],
        ["PLEASE ENTER", "VALID", "STREET"],
        ["PLEASE SELECT A VALID BOROUGH"],
        ["Please enter a valid street before continuing."],
        ["Please enter a valid house number before continuing."],
        ["Please select a valid borough before continuing."]
    ]

    for i in range(max_checks):
        try:
            text = Screen().text().upper()
            if not text:
                wait(interval)
                continue

            # Normalize whitespace for more robust matching
            norm = " ".join(text.split())

            for tokens in variants:
                if all(tok in norm for tok in tokens):
                    log("❌ Detected blocking message via OCR: %s" % (norm[:200]))
                    return True
        except Exception as e:
            log("❌ Error during OCR check for blocking message: %s" % e)
        wait(interval)
    return False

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

    log("🧹 Forcing Chrome to quit (undo open_chrome)")
    os.system('osascript -e \'tell application "Google Chrome" to quit\'')
    wait(0.5)

main()
