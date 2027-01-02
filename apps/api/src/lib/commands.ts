import {createHash} from 'node:crypto';
import type {Prisma} from '@prisma/client';
import type {Role} from '@casetrack/contracts';
import type {Context} from '../modules/identity/session.js';
import {recheck} from '../modules/cases/service.js';
import {transaction,audit} from './transaction.js';
import {HttpError} from './errors.js';
export async function recordCommand(ctx:Context,key:string,action:string,input:unknown,allowed:Role[],fn:(tx:Prisma.TransactionClient)=>Promise<{targetId:string;result:Prisma.InputJsonObject;metadata?:Prisma.InputJsonValue}>){
 return transaction(async tx=>{await recheck(tx,ctx,allowed);const fingerprint=createHash('sha256').update(JSON.stringify({userId:ctx.userId,action,input})).digest('hex');const prior=await tx.command.findUnique({where:{orgId_key:{orgId:ctx.orgId,key}}});if(prior){if(prior.fingerprint!==fingerprint)throw new HttpError(409,'Request key was already used for different input');return prior.result;}const output=await fn(tx);await audit(tx,ctx,action,output.targetId,output.metadata??{});await tx.command.create({data:{orgId:ctx.orgId,key,fingerprint,result:output.result}});return output.result;});
}
