import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={"width": 390, "height": 844})
        page = await context.new_page()

        await page.goto("http://localhost:5173")
        await page.wait_for_selector("text=Tap to Scan")

        # Inject using indexedDB
        await page.evaluate("""
            async () => {
                const item = {
                    id: 'test-vcard-' + Date.now(),
                    content: 'BEGIN:VCARD\\nVERSION:3.0\\nFN:Akhil Behara\\nN:Behara;Akhil;;;\\nTITLE:Software Developer\\nORG:Qrix Inc.\\nTEL;TYPE=cell:+1-555-123-4567\\nEMAIL;TYPE=internet,work:akhilbehara97@gmail.com\\nEND:VCARD',
                    timestamp: Date.now(),
                    type: 'contact'
                };

                const openRequest = indexedDB.open("localforage");
                openRequest.onsuccess = (event) => {
                    const db = event.target.result;
                    const transaction = db.transaction("keyvaluepairs", "readwrite");
                    const store = transaction.objectStore("keyvaluepairs");
                    const getRequest = store.get("scanned-history");

                    getRequest.onsuccess = () => {
                        const existing = getRequest.result || [];
                        store.put([item, ...existing], "scanned-history");
                    };
                };
            }
        """)

        # Wait a bit for DB transaction
        await asyncio.sleep(1)

        # Navigate to History - Use the icon or the text
        # Try clicking the nav item by its text "History"
        await page.click("nav >> text=History")

        # Verify item exists
        await page.wait_for_selector("text=Akhil Behara")

        # Click the item
        await page.click("text=Akhil Behara")

        # Wait for Result page
        await page.wait_for_selector("text=Contact Details")
        await asyncio.sleep(1)

        await page.screenshot(path="verification/vcard_result.png")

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
