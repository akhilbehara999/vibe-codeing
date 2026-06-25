import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={"width": 390, "height": 844})
        page = await context.new_page()

        # Navigate with mock=true
        await page.goto("http://localhost:5173/result?mock=true")

        # Wait for Result page
        await page.wait_for_selector("text=Akhil Behara")
        await asyncio.sleep(1)

        await page.screenshot(path="verification/vcard_result_final.png")

        has_name = await page.is_visible("text=Akhil Behara")
        has_title = await page.is_visible("text=Software Developer")
        has_org = await page.is_visible("text=Qrix Inc.")
        has_add_button = await page.is_visible("text=Add to Contacts")

        print(f"Name visible: {has_name}")
        print(f"Title visible: {has_title}")
        print(f"Org visible: {has_org}")
        print(f"Add button visible: {has_add_button}")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
