import 'dotenv/config';
import {spawnSync,spawn} from 'node:child_process';
import {existsSync,readFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const url=new URL(process.env.TEST_DATABASE_URL??'');
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/casetrack_test')throw new Error('Browser tests require isolated loopback casetrack_test');
const testEnv={...process.env,DATABASE_URL:url.toString(),NODE_ENV:'test',APP_ORIGIN:'http://localhost:3100',PORT:'4100',API_INTERNAL_URL:'http://127.0.0.1:4100',NEXT_BUILD_DIR:'.next-e2e'};
const commands=[['node_modules/prisma/build/index.js','migrate','deploy'],['--import','tsx','tests/e2e/seed.ts'],['node_modules/next/dist/bin/next','build','apps/web','--webpack']];
const skipBuild=process.argv.includes('--skip-build');
if(skipBuild&&!existsSync('apps/web/.next-e2e/BUILD_ID'))throw new Error('No successful browser build to reuse');
for(const args of commands){if(skipBuild&&args[0].includes('/next/'))continue;const result=spawnSync(process.execPath,args,{stdio:'inherit',env:{...testEnv,...(args[0].includes('/next/')?{NODE_ENV:'production'}:{})}});if(result.status!==0)process.exit(result.status??1);}
if(process.argv.includes('--runner')){const result=spawnSync(process.execPath,['node_modules/@playwright/test/cli.js','test'],{stdio:'inherit',env:testEnv});process.exit(result.status??1);}
// The same Playwright assertions run in one process to reduce memory on 8 GB hosts.
const children=[];let browser;
async function ready(endpoint,child){const deadline=Date.now()+60000;while(Date.now()<deadline){if(child.exitCode!==null)throw new Error('Local test server exited');try{if((await fetch(endpoint,{signal:AbortSignal.timeout(1000)})).ok)return;}catch{}await new Promise(resolve=>setTimeout(resolve,200));}throw new Error('Local test server readiness timed out');}
try{
 const api=spawn(process.execPath,['--import','tsx','apps/api/src/server.ts'],{stdio:'inherit',env:testEnv});children.push(api);await ready('http://127.0.0.1:4100/api/health',api);
 const web=spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),'start','-p','3100','--hostname','127.0.0.1'],{cwd:path.resolve('apps/web'),stdio:'inherit',env:{...testEnv,NODE_ENV:'production'}});children.push(web);await ready('http://127.0.0.1:3100/api/health',web);
 const {chromium}=await import('playwright');const {runJourney}=await import('../tests/e2e/journey.ts');browser=await chromium.launch();const context=await browser.newContext({baseURL:'http://localhost:3100',viewport:{width:390,height:844}});const page=await context.newPage();page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(20000);mkdirSync('.local/screenshots',{recursive:true});
 try{await runJourney(page,context);console.log('PASS: full Playwright repair journey, offline refresh/reconnect, and five-width overflow checks.');}catch(error){await page.screenshot({path:'.local/screenshots/e2e-failure.png',fullPage:true}).catch(()=>{});throw error;}finally{await context.close();}
}catch(error){const password=JSON.parse(readFileSync('.local/e2e-accounts.json','utf8')).password;console.error(String(error?.message??error).replaceAll(password,'[redacted]'));process.exitCode=1;}
finally{await browser?.close();for(const child of children)child.kill();}
