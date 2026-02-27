import { chromium } from 'playwright';
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/users');
  await page.waitForSelector('text=Add User');
  await page.click('button:has-text(\"Add User\")');
  await page.fill('input[type=\"text\"]:eq(0)', 'John Doe');
  await page.fill('input[type=\"email\"]', 'john@example.com');
  await page.fill('input[type=\"text\"]:eq(1)', '1234567890');
  await page.fill('input[type=\"password\"]', 'password123');
  await page.click('button:has-text(\"Save\")');
  await page.waitForTimeout(2000);
  const html = await page.content();
  console.log(html.includes('john@example.com') ? 'Success' : 'Failed');
  await browser.close();
})();
