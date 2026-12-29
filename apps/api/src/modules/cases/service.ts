import {Prisma,type RepairCase} from '@prisma/client';
import {createHash} from 'node:crypto';
import {transaction,audit} from '../../lib/transaction.js';
import {HttpError} from '../../lib/errors.js';
import type {Context} from '../identity/session.js';
import type {Role} from '@casetrack/contracts';
export const managers:Role[]=['owner','service_manager'];
export const reception:Role[]=['owner','service_manager','receptionist'];
export const technical:Role[]=['owner','service_manager','technician'];
export function caseScope(ctx:Context):Prisma.RepairCaseWhereInput {
  if(['auditor','platform_operator'].includes(ctx.role))throw new HttpError(403,'Case content is not available to this role');
  return {orgId:ctx.orgId,...(ctx.role==='customer'?{customerId:ctx.userId}:ctx.role==='technician'?{assigneeId:ctx.userId}:{})};
}
export async function scopedCase(tx:Prisma.TransactionClient,ctx:Context,id:string){
  const record=await tx.repairCase.findFirst({where:{...caseScope(ctx),id}});if(!record)throw new HttpError(404,'Case not found');return record;
}
export async function recheck(tx:Prisma.TransactionClient,ctx:Context,roles:Role[]){
  const actor=await tx.membership.findUnique({where:{orgId_userId:{orgId:ctx.orgId,userId:ctx.userId}}});
  if(!actor?.active||actor.role!==ctx.role||!roles.includes(actor.role))throw new HttpError(403,'Permission changed. Sign in again.');
}
export async function event(tx:Prisma.TransactionClient,ctx:Context,id:string,kind:string,publicText:string,internalText?:string){
  const record=await tx.caseEvent.create({data:{orgId:ctx.orgId,caseId:id,kind,publicText,internalText}});await audit(tx,ctx,kind,id);
  const c=await tx.repairCase.findUniqueOrThrow({where:{id}});await tx.outboxJob.create({data:{orgId:ctx.orgId,caseId:id,customerId:c.customerId,sourceKey:record.id,message:publicText}});
}
export type MutationInput={version:number;key:string};
export async function mutate(ctx:Context,id:string,input:MutationInput,action:string,roles:Role[],fn:(tx:Prisma.TransactionClient,c:RepairCase)=>Promise<void>){
 return transaction(async tx=>{
  await recheck(tx,ctx,roles);const c=await scopedCase(tx,ctx,id);
  const fingerprint=createHash('sha256').update(JSON.stringify({id,input,action,userId:ctx.userId})).digest('hex');
  const prior=await tx.command.findUnique({where:{orgId_key:{orgId:ctx.orgId,key:input.key}}});
  if(prior){if(prior.fingerprint!==fingerprint)throw new HttpError(409,'Request key was already used for different input');return prior.result;}
  if(c.version!==input.version)throw new HttpError(409,'Case changed. Refresh and review your draft.');
  if(['closed','cancelled','unrepairable'].includes(c.state))throw new HttpError(409,'Completed history is read-only. Create a new repair request.');
  await fn(tx,c);
  const next=await tx.repairCase.updateMany({where:{id,orgId:ctx.orgId,version:input.version},data:{version:{increment:1}}});if(!next.count)throw new HttpError(409,'Concurrent case update');
  const result={id,version:input.version+1};await tx.command.create({data:{orgId:ctx.orgId,key:input.key,fingerprint,result}});return result;
 });
}
export function requireState(c:RepairCase,...states:string[]){if(!states.includes(c.state))throw new HttpError(409,`Action unavailable while case is ${c.state.replaceAll('_',' ')}`);}
