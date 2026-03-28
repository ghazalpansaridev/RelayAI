from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    print("Launching Chromium...")
    browser = p.chromium.launch(
        headless=True,
        args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']
    )
    
    context = browser.new_context(
        permissions=['camera', 'microphone', 'geolocation'],
        geolocation={'longitude': 48.858455, 'latitude': 2.294474}
    )
    
    page = context.new_page()
    page.on("console", lambda msg: print(f"Browser Console: {msg.type}: {msg.text}"))
    page.on("pageerror", lambda exc: print(f"Uncaught Exception: {exc}"))
    
    print("Navigating to http://localhost:5174")
    page.goto('http://localhost:5174')
    page.wait_for_load_state('networkidle')
    print("Page loaded successfully.")
    
    print("Waiting for RELAY element...")
    try:
        relay_button = page.wait_for_selector('text="RELAY"', timeout=3000)
        # click it
        relay_button.click()
        
        print("Waiting for inference to complete...")
        page.wait_for_selector('h1:has-text("Threat:")', timeout=15000)
        print(">> Inference Result UI detected!")
        threat = page.locator('h1').inner_text()
        print(f">> {threat}")
        
    except Exception as e:
        print(f"Error during test: {e}")
        print("--- DOM Dump ---")
        print(page.locator('body').inner_html())
        
    browser.close()
