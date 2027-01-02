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
const customer=await db.user.findUniqueOrThrow({where:{email:'customer@demo.casetrack.test'}});
const seedOwner=await db.user.findUniqueOrThrow({where:{email:'owner@demo.casetrack.test'}});
const operations=await db.organisation.upsert({where:{slug:'platform-ops'},update:{registrationOpen:false},create:{slug:'platform-ops',name:'CaseTrack Platform Operations',registrationOpen:false}});
const operator=await db.user.upsert({where:{email:'platform_operator@demo.casetrack.test'},update:{},create:{email:'platform_operator@demo.casetrack.test',name:'Platform Operator',passwordHash:hash}});
await db.membership.upsert({where:{orgId_userId:{orgId:operations.id,userId:operator.id}},update:{},create:{orgId:operations.id,userId:operator.id,role:'platform_operator'}});
for(const [sku,name,unitMinor,quantity] of [['BAT-054','Laptop battery module',480000,4],['DSP-021','OLED display assembly',920000,2],['USB-011','USB-C connector',65000,0]] as const){
 if(!await db.part.findUnique({where:{orgId_sku:{orgId:org.id,sku}}}))await db.$transaction(async tx=>{const part=await tx.part.create({data:{orgId:org.id,sku,name,unitMinor,onHand:quantity,reorderPoint:2}});await tx.stockMovement.create({data:{orgId:org.id,partId:part.id,actorId:seedOwner.id,kind:'receive',quantity,onHandDelta:quantity,reservedDelta:0,reason:'Synthetic opening receipt'}});});
}
await db.inspectionTemplateVersion.upsert({where:{orgId_name_version:{orgId:org.id,name:'General electronics',version:1}},update:{},create:{orgId:org.id,name:'General electronics',version:1,checklist:['Power and safety','Functional test','Visible condition']}});
await db.warrantyPolicyVersion.upsert({where:{orgId_name_version:{orgId:org.id,name:'Standard demonstration policy',version:1}},update:{},create:{orgId:org.id,name:'Standard demonstration policy',version:1,coverageDays:365,terms:'Demonstration business policy: manufacturing faults assessed within 365 days of purchase. Accidental/liquid damage and consumables excluded. This is not a statement of legal entitlement.'}});
const products=[['Apple','MacBook Air M2','Laptop','NS-MBA-2084','Battery drains quickly and the product gets warm during charging.'],['Samsung','Galaxy S24','Phone','NS-S24-1192','Display flickers intermittently at low brightness.'],['Sony','WH-1000XM5','Headphones','NS-XM5-0376','Left speaker has no audio over Bluetooth.'],['Dell','UltraSharp U2723QE','Monitor','NS-DELL-4518','USB-C input is not detected.'],['Canon','EOS R50','Camera','NS-R50-6201','Camera powers off when recording video.'],['Apple','iPad Air','Tablet','NS-IPA-9032','Touch input is not responding near the edge.']];
for(const [index,p] of products.entries()){
 const asset=await db.asset.upsert({where:{orgId_serial:{orgId:org.id,serial:p[3]}},update:{},create:{orgId:org.id,customerId:customer.id,brand:p[0],model:p[1],category:p[2],serial:p[3],purchasedAt:new Date('2026-04-18')}});
 const reference=`CT-DEMO-${String(index+1).padStart(3,'0')}`;
 if(!await db.repairCase.findUnique({where:{reference}}))await db.repairCase.create({data:{orgId:org.id,customerId:customer.id,assetId:asset.id,reference,problem:p[4],consent:true,priority:index===1?'urgent':'normal',targetAt:new Date(Date.now()+5*86400000),createdAt:new Date(Date.now()-index*86400000),events:{create:{kind:'case.submitted',publicText:'Repair request submitted.'}}}});
}
console.log('Synthetic accounts, products and repair requests ready. Local credentials are in ignored .local/demo-accounts.json; they are not printed.');
await db.$disconnect();
