import {randomUUID} from 'node:crypto';
import type {OutboxJob} from '@prisma/client';
import {db} from '../lib/db.js';
import {transaction} from '../lib/transaction.js';
import {logger} from '../lib/errors.js';
type Options={now?:Date;orgId?:string;beforeDeliver?:(job:OutboxJob)=>Promise<void>};
export async function processOutbox(options:Options={}){
 const now=options.now??new Date();const lease=new Date(now.getTime()+60000);const token=randomUUID();const orgId=options.orgId??null;
 await db.outboxJob.updateMany({where:{status:'processing',attempts:{gte:5},leaseExpiresAt:{lte:now},...(orgId?{orgId}:{})},data:{status:'failed',leaseToken:null,leaseExpiresAt:null,lastError:'lease_exhausted'}});
 const jobs=await db.$queryRaw<OutboxJob[]>`UPDATE "OutboxJob" SET "status"='processing',"leaseToken"=${token}::uuid,"leaseExpiresAt"=${lease},"attempts"="attempts"+1 WHERE "id" IN (SELECT "id" FROM "OutboxJob" WHERE ((${orgId}::uuid IS NULL) OR "orgId"=${orgId}::uuid) AND "attempts"<5 AND (("status"='pending' AND "availableAt"<=${now}) OR ("status"='processing' AND "leaseExpiresAt"<=${now})) ORDER BY "createdAt" FOR UPDATE SKIP LOCKED LIMIT 10) RETURNING *`;
 for(const job of jobs)try{
  await options.beforeDeliver?.(job);
  await transaction(async tx=>{const current=await tx.outboxJob.findUniqueOrThrow({where:{id:job.id}});if(current.status!=='processing'||current.leaseToken!==token||!current.leaseExpiresAt||current.leaseExpiresAt<=now)return;const profile=await tx.customerProfile.findUnique({where:{orgId_userId:{orgId:job.orgId,userId:job.customerId}}});if(profile?.contactPreference!=='none')await tx.notification.upsert({where:{orgId_sourceKey:{orgId:job.orgId,sourceKey:job.sourceKey}},update:{},create:{orgId:job.orgId,caseId:job.caseId,userId:job.customerId,sourceKey:job.sourceKey,message:job.message}});await tx.outboxJob.update({where:{id:job.id},data:{status:'done',leaseToken:null,leaseExpiresAt:null,lastError:null}});});
 }catch{
  await db.outboxJob.updateMany({where:{id:job.id,status:'processing',leaseToken:token},data:{status:job.attempts>=5?'failed':'pending',availableAt:new Date(now.getTime()+Math.min(3600000,1000*2**job.attempts)),leaseToken:null,leaseExpiresAt:null,lastError:'delivery_failed'}});
 }
 return jobs.length;
}
export function startOutbox(){let busy=false;const run=async()=>{if(busy)return;busy=true;try{await processOutbox();}catch{logger.error('Outbox cycle failed; jobs remain durable');}finally{busy=false;}};void run();const timer=setInterval(()=>void run(),10000);timer.unref();return()=>clearInterval(timer);}
