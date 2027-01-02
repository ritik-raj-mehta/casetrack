import {mkdirSync,writeFileSync} from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import argon2 from 'argon2';
import {db} from '../../apps/api/src/lib/db';
const url=new URL(process.env.DATABASE_URL??'');
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/casetrack_test')throw new Error('Unsafe browser fixture database');
const slug=`browser-${randomUUID().slice(0,8)}`;const password=randomBytes(24).toString('base64url');const org=await db.organisation.create({data:{slug,name:'Browser Test Service'}});const hash=await argon2.hash(password);
const accounts:Record<string,{id:string;email:string;name:string}>={};
for(const role of ['owner','customer','receptionist','technician','service_manager','inventory_manager','auditor'] as const){const user=await db.user.create({data:{email:`${role}-${slug}@test.invalid`,name:`Test ${role.replaceAll('_',' ')}`,passwordHash:hash}});await db.membership.create({data:{orgId:org.id,userId:user.id,role}});accounts[role]={id:user.id,email:user.email,name:user.name};}
await db.inspectionTemplateVersion.create({data:{orgId:org.id,name:'Electronics checklist',version:1,checklist:['Power and safety','Functional test','Visible condition']}});
await db.warrantyPolicyVersion.create({data:{orgId:org.id,name:'Synthetic warranty terms',version:1,coverageDays:365,terms:'Manufacturing faults covered for demonstration; accidental damage excluded. Business assessment only.'}});
const part=await db.part.create({data:{orgId:org.id,sku:'E2E-BAT',name:'Test battery module',unitMinor:10000,onHand:1,reorderPoint:1}});await db.stockMovement.create({data:{orgId:org.id,partId:part.id,actorId:accounts.owner.id,kind:'receive',quantity:1,onHandDelta:1,reservedDelta:0,reason:'Isolated synthetic browser fixture'}});
await db.rateLimit.deleteMany();mkdirSync('.local',{recursive:true});writeFileSync('.local/e2e-accounts.json',JSON.stringify({slug,password,accounts,partId:part.id,orgId:org.id}),{mode:0o600});await db.$disconnect();console.log('Isolated browser fixtures ready; generated credentials remain in ignored local storage.');
