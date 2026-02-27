const { chromium } = require('playwright');
(async () => {
    try {
        const browser = await chromium.launch();
        const page = await browser.newPage();
        await page.goto('http://localhost:5173/users');
        await page.click('button:has-text("Add User")');
        await page.waitForSelector('text=Add User');
        await page.fill('input[type="text"]:nth-child(2)', 'John Doe PW2');
        await page.fill('input[type="email"]', 'john_pw2@example.com');
        await page.fill('input[type="text"]:nth-of-type(1)', '123');
        await page.fill('input[type="password"]', 'password123');

        await page.evaluate(() => {
            document.querySelector('button[type="submit"]').click();
        });

        await page.waitForTimeout(2000);
        const text = await page.innerText('.Toastify');
        console.log('Toast Output:', text);
        await browser.close();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
