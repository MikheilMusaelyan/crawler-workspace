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
