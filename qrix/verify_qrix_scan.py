import asyncio
from playwright.async_api import async_playwright
import os
import json
import base64

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(
            viewport={'width': 390, 'height': 844},
            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 14_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1'
        )
        page = await context.new_page()
        page.on("console", lambda msg: print(f"CONSOLE: {msg.text}"))
        page.on("pageerror", lambda err: print(f"PAGE ERROR: {err.message}"))

        # Skip splash
        await page.goto('http://localhost:5173/')
        await page.evaluate("sessionStorage.setItem('qrix-splash-shown', 'true')")

        # vCard
        vcard_data = "BEGIN:VCARD\nVERSION:3.0\nFN:Akhil Behara\nEND:VCARD"
        encoded_data = base64.b64encode(vcard_data.encode('ascii')).decode('ascii')

        print("Navigating...")
        await page.goto(f'http://localhost:5173/?data={encoded_data}')

        try:
            await page.wait_for_url("**/result", timeout=10000)
            print("Successfully navigated to /result")
        except:
            print(f"Failed to navigate. URL: {page.url}")

        await page.wait_for_timeout(5000) # Give it plenty of time to animate in

        await page.screenshot(path='verification/08_tap_card_scan_result.png')

        # Check for specific text
        has_name = await page.is_visible("text=Akhil Behara")
        print(f"Name visible: {has_name}")

        # Check if raw data is NOT there
        has_raw = await page.is_visible("text=BEGIN:VCARD")
        print(f"Raw data visible: {has_raw}")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
