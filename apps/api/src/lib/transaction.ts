import {Prisma} from '@prisma/client';
import {db} from './db.js';
export async function transaction<T>(fn:(tx:Prisma.TransactionClient)=>Promise<T>):Promise<T>{
  for(let attempt=0;;attempt++) try{return await db.$transaction(fn,{isolationLevel:'Serializable',maxWait:5000,timeout:15000});}catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==='P2034' && attempt<3)continue;throw error;}
}
export async function audit(tx:Prisma.TransactionClient,ctx:{orgId:string;userId:string},action:string,targetId:string,metadata:Prisma.InputJsonValue={}){await tx.auditEntry.create({data:{orgId:ctx.orgId,actorId:ctx.userId,action,targetId,metadata}});}
