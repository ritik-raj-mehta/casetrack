import {Router} from 'express';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {assetSchema,requestSchema,text,versioned} from '@casetrack/contracts';
import {db} from '../../lib/db.js';
import {transaction,audit} from '../../lib/transaction.js';
import {HttpError} from '../../lib/errors.js';
import {authenticate,allow,context} from '../identity/session.js';
import {caseScope,scopedCase,mutate,event,recheck,reception,managers,requireState} from './service.js';
export const records=Router();records.use(authenticate);
const id=z.string().uuid();
const page=z.object({limit:z.coerce.number().int().min(1).max(100).default(50),offset:z.coerce.number().int().min(0).max(100000).default(0),state:z.enum(['all','submitted','received','under_inspection','awaiting_warranty_review','awaiting_estimate_approval','awaiting_parts','in_repair','quality_check','ready_for_collection','closed','cancelled','unrepairable','awaiting_intake']).default('all'),q:z.string().max(100).default('')});
records.get('/customers',allow(...reception),async(req,res)=>res.json(await db.membership.findMany({where:{orgId:context(req).orgId,role:'customer',active:true},take:100,select:{user:{select:{id:true,name:true,email:true}}}})));
records.get('/technicians',allow(...managers),async(req,res)=>res.json(await db.membership.findMany({where:{orgId:context(req).orgId,role:'technician',active:true},take:100,select:{user:{select:{id:true,name:true}}}})));
records.get('/assets',async(req,res)=>{const ctx=context(req);caseScope(ctx);res.json(await db.asset.findMany({where:{orgId:ctx.orgId,archivedAt:null,...(ctx.role==='customer'?{customerId:ctx.userId}:ctx.role==='technician'?{cases:{some:{assigneeId:ctx.userId}}}:{})},orderBy:{createdAt:'desc'},take:100}));});
records.post('/assets',allow('customer',...reception),async(req,res)=>{
 const input=assetSchema.parse(req.body);const ctx=context(req);const customerId=ctx.role==='customer'?ctx.userId:input.customerId;
 if(!customerId)throw new HttpError(400,'Choose a customer');
 const result=await transaction(async tx=>{await recheck(tx,ctx,['customer',...reception]);const customer=await tx.membership.findUnique({where:{orgId_userId:{orgId:ctx.orgId,userId:customerId}}});if(!customer?.active||customer.role!=='customer')throw new HttpError(404,'Customer not found');const record=await tx.asset.create({data:{...input,customerId,orgId:ctx.orgId,purchasedAt:new Date(input.purchasedAt)}});await audit(tx,ctx,'asset.register',record.id);return record;});res.status(201).json(result);
});
records.get('/cases',async(req,res)=>{
 const ctx=context(req);const input=page.parse(req.query);const where={...caseScope(ctx),archivedAt:null,...(input.state==='all'?{}:{state:input.state}),...(input.q?{OR:[{reference:{contains:input.q,mode:'insensitive' as const}},{problem:{contains:input.q,mode:'insensitive' as const}},{asset:{serial:{contains:input.q,mode:'insensitive' as const}}}]}:{})};
 const [items,total]=await db.$transaction([
  db.repairCase.findMany({where,skip:input.offset,take:input.limit,orderBy:[{createdAt:'desc'},{id:'desc'}],include:{asset:true,customer:{select:{user:{select:{name:true}}}},assignee:{select:{user:{select:{name:true}}}}}}),
  db.repairCase.count({where})
 ]);res.json({items,total,limit:input.limit,offset:input.offset});
});
records.post('/cases',allow('customer',...reception),async(req,res)=>{
 const input=requestSchema.extend({key:z.string().uuid()}).parse(req.body);const ctx=context(req);
 const result=await transaction(async tx=>{await recheck(tx,ctx,['customer',...reception]);const prior=await tx.command.findUnique({where:{orgId_key:{orgId:ctx.orgId,key:input.key}}});const fingerprint=JSON.stringify({userId:ctx.userId,input});if(prior){if(prior.fingerprint!==fingerprint)throw new HttpError(409,'Request key reused');return prior.result;}const asset=await tx.asset.findFirst({where:{id:input.assetId,orgId:ctx.orgId,archivedAt:null,...(ctx.role==='customer'?{customerId:ctx.userId}:{})}});if(!asset)throw new HttpError(404,'Asset not found');const c=await tx.repairCase.create({data:{orgId:ctx.orgId,customerId:asset.customerId,assetId:asset.id,reference:`CT-${randomUUID().slice(0,8).toUpperCase()}`,problem:input.problem,consent:true,priority:input.priority,targetAt:new Date(Date.now()+7*86400000)}});await event(tx,ctx,c.id,'case.submitted','Repair request submitted.');const out={id:c.id,reference:c.reference,version:c.version};await tx.command.create({data:{orgId:ctx.orgId,key:input.key,fingerprint,result:out}});return out;});res.status(201).json(result);
});
records.get('/cases/:id',async(req,res)=>{
 const ctx=context(req);const caseId=id.parse(req.params.id);await scopedCase(db,ctx,caseId);
 const c=await db.repairCase.findUniqueOrThrow({where:{id:caseId},include:{asset:true,customer:{select:{user:{select:{name:true,email:true}}}},assignee:{select:{user:{select:{name:true}}}},events:{orderBy:{createdAt:'asc'},take:100,select:{id:true,kind:true,publicText:true,createdAt:true,...(ctx.role==='customer'?{}:{internalText:true})}}}});res.json(c);
});
records.post('/cases/:id/intake',allow(...reception),async(req,res)=>{
 const input=z.object({...versioned,condition:text,accessories:text,consent:z.literal(true)}).strict().parse(req.body);const ctx=context(req);const caseId=id.parse(req.params.id);
 res.json(await mutate(ctx,caseId,input,'case.intake',reception,async(tx,c)=>{requireState(c,'submitted','awaiting_intake');await tx.repairCase.update({where:{id:c.id},data:{state:'received',condition:input.condition,accessories:input.accessories,consent:true}});await event(tx,ctx,c.id,'case.received','Received at service centre. Accessories and visible condition recorded.');}));
});
records.post('/cases/:id/assign',allow(...managers),async(req,res)=>{
 const input=z.object({...versioned,technicianId:z.string().uuid()}).strict().parse(req.body);const ctx=context(req);const caseId=id.parse(req.params.id);
 res.json(await mutate(ctx,caseId,input,'case.assign',managers,async(tx,c)=>{requireState(c,'received','under_inspection');const m=await tx.membership.findUnique({where:{orgId_userId:{orgId:ctx.orgId,userId:input.technicianId}}});if(!m?.active||m.role!=='technician')throw new HttpError(404,'Technician not found');await tx.assignment.create({data:{orgId:ctx.orgId,caseId:c.id,technicianId:input.technicianId,actorId:ctx.userId}});await tx.repairCase.update({where:{id:c.id},data:{assigneeId:input.technicianId,state:'under_inspection'}});await event(tx,ctx,c.id,'case.assigned','A technician is inspecting your product.');}));
});
