const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const OUT_DIR = 'C:\\Users\\Kaiwalya\\.gemini\\antigravity\\brain\\c77b0037-6d53-4837-8e0f-a39d627566ad';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  await page.setViewport({ width: 1280, height: 800 });

  console.log('Visiting login...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2', timeout: 30000 });

  // Type login credentials
  await page.type('input[type="text"]', 'admin');
  await page.type('input[type="password"]', 'admin@123');

  // Click login
  console.log('Logging in...');
  await page.click('button[type="submit"]');

  console.log('Waiting for soft navigation and rendering...');
  // Wait for 6 seconds to ensure dashboard is fully loaded
  await new Promise(r => setTimeout(r, 6000));
  
  const screenshotPath = path.join(OUT_DIR, 'dashboard_ui.png'); // Replace the old dashboard_ui.png
  await page.screenshot({ path: screenshotPath, fullPage: true });

  console.log(`Saved screenshot to ${screenshotPath}`);

  await browser.close();
})();
