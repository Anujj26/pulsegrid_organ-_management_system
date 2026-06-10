const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const OUT_DIR = 'C:\\Users\\Kaiwalya\\.gemini\\antigravity\\brain\\c77b0037-6d53-4837-8e0f-a39d627566ad';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  // Set a standard desktop resolution
  await page.setViewport({ width: 1280, height: 800 });

  const routes = [
    { name: 'home', url: 'http://localhost:3000/' },
    { name: 'login', url: 'http://localhost:3000/login' },
    { name: 'signup', url: 'http://localhost:3000/signup' },
    { name: 'dashboard', url: 'http://localhost:3000/dashboard' }
  ];

  for (const route of routes) {
    console.log(`Visiting ${route.name}...`);
    try {
      await page.goto(route.url, { waitUntil: 'networkidle2', timeout: 30000 });
      // Wait for any 3D models or animations to load
      await new Promise(r => setTimeout(r, 3000));
      
      const screenshotPath = path.join(OUT_DIR, `${route.name}_ui.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Saved screenshot to ${screenshotPath}`);
    } catch (e) {
      console.error(`Failed to screenshot ${route.name}:`, e.message);
    }
  }

  await browser.close();
  console.log('Done!');
})();
