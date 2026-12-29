import {chromium} from 'playwright';
import {readFileSync,mkdirSync} from 'node:fs';
const credentials=JSON.parse(readFileSync('.local/demo-accounts.json','utf8'));
mkdirSync('.local/screenshots',{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage();await page.goto('http://localhost:3000');
await page.getByLabel('Email address').fill('owner@demo.casetrack.test');await page.getByLabel('Password',{exact:true}).fill(credentials.password);await page.getByRole('button',{name:'Sign in →'}).click();await page.getByRole('heading',{name:'Repair cases',exact:true}).waitFor();await page.getByRole('button',{name:'CT-DEMO-001',exact:true}).waitFor();
for(const width of [360,390,768,1024,1440]){
 await page.setViewportSize({width,height:1000});await page.screenshot({path:`.local/screenshots/cases-${width}.png`,fullPage:true});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 console.log({width,noPageOverflow:!overflow});if(overflow)throw new Error('Page overflow');
}
await page.getByRole('button',{name:'CT-DEMO-001',exact:true}).click();await page.getByRole('heading',{name:'Apple MacBook Air M2',exact:true}).waitFor();await page.screenshot({path:'.local/screenshots/case-detail.png',fullPage:true});console.log('Case detail/receipt action rendered.');
await page.getByRole('link',{name:'Inventory',exact:true}).click();await page.getByRole('heading',{name:'Inventory',exact:true}).waitFor();await page.getByText('Laptop battery module',{exact:true}).waitFor();await page.screenshot({path:'.local/screenshots/inventory.png',fullPage:true});await page.setViewportSize({width:390,height:1000});if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('Inventory overflow');console.log('Inventory persisted records and mobile no-overflow passed.');await browser.close();
