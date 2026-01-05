from sikuli import *
import os, time, sys

def log(msg):
    timestamp = time.strftime("[%H:%M:%S]")
    print(timestamp, msg)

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

                    count += 1
                    if count >= 2:
                        log("🔒 Reached 2 clicks — stopping circle loop")
                        break
                        
                run_new_sikuli_script("/Users/automation/Desktop/doe.sikuli")
              
                    
    except Exception as e:
        log(e)

def run_new_sikuli_script(path):
    try:
        jar_path = os.path.expanduser(
            "~/Downloads/sikulixidemacm-2.0.6-20230417.154405-2.jar"
        )

        cmd = [
            "java",
            "--enable-native-access=ALL-UNNAMED",
            "-jar",
            jar_path,
            "-r",
            path
        ]

        log("🚀 Running new Sikuli script: %s" % path)

        # synchronous (same behavior as os.system): blocks until finished
        exit_code = subprocess.call(cmd)

        # optional: keep this or remove it; does not change behavior
        if exit_code != 0:
            log("⚠️ Sikuli script exited with code %s" % exit_code)

    except Exception as e:
        log("❌ Failed to run new Sikuli script: %s" % e)

import subprocess

def runPlaywright(mode="default", firstLaunch="False"):
    try:
        log("▶️ Running Playwright (background)...")
        cmd = "cd /Users/automation/Development/Back_End_Development/crawler && npx ts-node src/ha.ts {} {}".format(mode, firstLaunch)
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
        if os.path.exists("/Users/automation/automation-data/playwright_flag.txt"):
            log("🟡 Playwright started (flag found)")
            break
        log("… waiting for flag to appear")
        wait(1)
    else:
        log("⚠️ No flag appeared — Playwright may not have started")
        return

    # Now wait for flag to disappear
    while os.path.exists("/Users/automation/automation-data/playwright_flag.txt"):
        log("yes it is there, still running")
        wait(1)
    log("🟢 Playwright done — continuing.")


url = "https://nyc311.microsoftcrmportals.com/check-status/"
open_clean_chrome_and_scroll(url)
log("🎯 Script finished.")
log("SIKULI_DONE")