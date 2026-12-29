import 'dotenv/config';
import {randomBytes} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import argon2 from 'argon2';
import {db} from '../src/lib/db.js';
import {roles} from '@casetrack/contracts';
if(process.env.NODE_ENV==='production')throw new Error('Production seed requires a separately reviewed demonstration procedure');
mkdirSync('.local',{recursive:true});
const file='.local/demo-accounts.json';
const credentials=existsSync(file)?JSON.parse(readFileSync(file,'utf8')) as {password:string}:{password:randomBytes(18).toString('base64url')};
const org=await db.organisation.upsert({where:{slug:'northstar'},update:{},create:{name:'Northstar Service Co.',slug:'northstar'}});
const other=await db.organisation.upsert({where:{slug:'harbour'},update:{},create:{name:'Harbour Repairs',slug:'harbour'}});
const hash=await argon2.hash(credentials.password,{type:argon2.argon2id});
for(const role of roles.filter(r=>r!=='platform_operator')){
 const email=`${role}@demo.casetrack.test`;
 const user=await db.user.upsert({where:{email},update:{},create:{email,name:role==='customer'?'Alex Morgan':role.split('_').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '),passwordHash:hash}});
 await db.membership.upsert({where:{orgId_userId:{orgId:org.id,userId:user.id}},update:{},create:{orgId:org.id,userId:user.id,role}});
}
const remote=await db.user.upsert({where:{email:'owner@harbour.casetrack.test'},update:{},create:{email:'owner@harbour.casetrack.test',name:'Harbour Owner',passwordHash:hash}});
await db.membership.upsert({where:{orgId_userId:{orgId:other.id,userId:remote.id}},update:{},create:{orgId:other.id,userId:remote.id,role:'owner'}});
writeFileSync(file,JSON.stringify({organisation:'northstar',...credentials,emails:roles.filter(r=>r!=='platform_operator').map(r=>`${r}@demo.casetrack.test`)},null,2),{mode:0o600});
console.log('Synthetic organisations and accounts ready. Local credentials are in ignored .local/demo-accounts.json; they are not printed.');
await db.$disconnect();
