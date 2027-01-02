import 'dotenv/config';
import {spawnSync} from 'node:child_process';
import pg from 'pg';
const url=new URL(process.env.TEST_DATABASE_URL??'');
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/casetrack_test')throw new Error('Tests require a dedicated loopback casetrack_test database');
const testEnv={...process.env,DATABASE_URL:url.toString(),NODE_ENV:'test',RUN_DB_TESTS:'true',APP_ORIGIN:'http://localhost:3000'};
const selected=process.argv.slice(2);
if(selected.some(file=>!/^tests\/[a-z-]+\.test\.ts$/.test(file)))throw new Error('Select test files under tests/');
for(const args of [['prisma','migrate','deploy'],['vitest','run',...selected]]){
 if(args[0]==='vitest'){const client=new pg.Client({connectionString:url.toString()});await client.connect();await client.query('DELETE FROM "RateLimit"');await client.end();}
 const result=spawnSync(process.execPath,[args[0]==='prisma'?'node_modules/prisma/build/index.js':'node_modules/vitest/vitest.mjs',...args.slice(1)],{stdio:'inherit',env:testEnv});
 if(result.status!==0)process.exit(result.status??1);
}
