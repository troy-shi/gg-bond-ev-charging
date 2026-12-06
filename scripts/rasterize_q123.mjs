// Optional raster step: npm install --no-save --package-lock=false playwright
// then npx playwright install chromium, and node scripts/rasterize_q123.mjs.
import fs from 'node:fs';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
try {
 const page=await browser.newPage({viewport:{width:1250,height:1800},deviceScaleFactor:2});
 for(const file of fs.readdirSync('docs/final/figures').filter(f=>f.endsWith('.svg'))) {
   const svg=fs.readFileSync(`docs/final/figures/${file}`,'utf8').replace('<svg ','<svg style="width:1200px;height:auto;display:block" ');
   await page.setContent(`<html><body style="margin:0;background:white">${svg}</body></html>`);
   await page.locator('svg').first().screenshot({path:`docs/final/figures/${file.replace('.svg','.png')}`});
   console.log(`Exported ${file.replace('.svg','.png')} at 2400 pixels wide.`);
 }
} finally {await browser.close();}
