import EmbeddedPostgres from 'embedded-postgres';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import path from 'node:path';
mkdirSync('.local',{recursive:true});
const credentialsPath='.local/db-credentials.json';
let credentials;
if(existsSync(credentialsPath)) credentials=JSON.parse(readFileSync(credentialsPath,'utf8'));
else {credentials={password:randomBytes(32).toString('hex')};writeFileSync(credentialsPath,JSON.stringify(credentials),{mode:0o600});}
const cluster=new EmbeddedPostgres({databaseDir:path.resolve('.local/postgres'),user:'casetrack',password:credentials.password,port:55432,persistent:true,authMethod:'scram-sha-256',postgresFlags:['-h','127.0.0.1','-c','shared_buffers=32MB','-c','max_connections=30','-c','work_mem=2MB','-c','maintenance_work_mem=32MB'],onLog:()=>{},onError:message=>console.error(String(message))});
if(!existsSync('.local/postgres/PG_VERSION')) await cluster.initialise();
await cluster.start();
const client=cluster.getPgClient();await client.connect();
for(const name of ['casetrack_dev','casetrack_test']) {
  const found=await client.query('SELECT 1 FROM pg_database WHERE datname=$1',[name]);
  if(!found.rowCount) await client.query(`CREATE DATABASE ${name}`);
}
const base=`postgresql://casetrack:${credentials.password}@127.0.0.1:55432/`;
if(!existsSync('.env')) writeFileSync('.env',`DATABASE_URL=${base}casetrack_dev\nTEST_DATABASE_URL=${base}casetrack_test\nSESSION_SECRET=${randomBytes(48).toString('hex')}\nAPP_ORIGIN=http://localhost:3000\nPORT=4000\nUPLOAD_DIR=.local/uploads\nUPLOADS_ENABLED=true\n`,{mode:0o600});
await client.end();
console.log('Local PostgreSQL ready on 127.0.0.1:55432 (development and isolated test databases). Keep this process running. .env is ignored.');
let stopping=false;
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,async()=>{if(stopping)return;stopping=true;await cluster.stop();process.exit(0);});
setInterval(()=>{},60000);
