import {Router} from 'express';
import {z} from 'zod';
import {estimateSchema,estimateTotal,versioned,approvalEligible} from '@casetrack/contracts';
import type {Prisma} from '@prisma/client';
import {db} from '../../lib/db.js';
import {HttpError} from '../../lib/errors.js';
import {authenticate,allow,context} from '../identity/session.js';
import {scopedCase,mutate,event,managers,requireState} from '../cases/service.js';
export const estimates=Router();estimates.use(authenticate);
const id=z.string().uuid();
export async function acceptedScope(tx:Prisma.TransactionClient,orgId:string,caseId:string){const estimate=await tx.estimateVersion.findFirst({where:{orgId,caseId},orderBy:{version:'desc'},include:{decision:true,lines:true}});if(!estimate?.decision?.accepted)throw new HttpError(409,'Current estimate scope must be approved by the customer');return estimate;}
estimates.get('/cases/:id/estimates',async(req,res)=>{const ctx=context(req);const caseId=id.parse(req.params.id);await scopedCase(db,ctx,caseId);res.json(await db.estimateVersion.findMany({where:{orgId:ctx.orgId,caseId},orderBy:{version:'desc'},take:50,include:{lines:true,decision:true}}));});
estimates.post('/cases/:id/estimates',allow(...managers),async(req,res)=>{
 const input=estimateSchema.parse(req.body);const ctx=context(req);
 let totals;try{totals=estimateTotal(input.lines,input.discountMinor,input.coverageMinor);}catch{throw new HttpError(400,'Discount or coverage exceeds the permitted estimate subtotal');}
 if(new Date(input.expiresAt).getTime()<=Date.now()||new Date(input.expiresAt).getTime()>Date.now()+90*86400000)throw new HttpError(400,'Estimate expiry must be in the next 90 days');
 res.status(201).json(await mutate(ctx,id.parse(req.params.id),input,'estimate.published',managers,async(tx,c)=>{requireState(c,'awaiting_warranty_review','awaiting_estimate_approval','awaiting_parts');if(!await tx.warrantyAssessment.findFirst({where:{orgId:ctx.orgId,caseId:c.id}}))throw new HttpError(409,'Record the warranty decision first');if(await tx.partReservation.count({where:{orgId:ctx.orgId,caseId:c.id,status:{in:['reserved','issued']}}}))throw new HttpError(409,'Resolve reservations and issued parts before revising scope');for(const line of input.lines){if(line.partId&&!await tx.part.findFirst({where:{orgId:ctx.orgId,id:line.partId,archivedAt:null}}))throw new HttpError(404,'Part not found');}const organisation=await tx.organisation.findUniqueOrThrow({where:{id:ctx.orgId}});const previous=await tx.estimateVersion.findFirst({where:{orgId:ctx.orgId,caseId:c.id},orderBy:{version:'desc'}});await tx.estimateVersion.create({data:{orgId:ctx.orgId,caseId:c.id,version:(previous?.version??0)+1,currency:organisation.currency,...totals,discountMinor:input.discountMinor,coverageMinor:input.coverageMinor,expiresAt:new Date(input.expiresAt),publisherId:ctx.userId,lines:{create:input.lines}}});await tx.repairCase.update({where:{id:c.id},data:{state:'awaiting_estimate_approval'}});await event(tx,ctx,c.id,'estimate.published','A new estimate version is ready for your review. Earlier approvals do not apply to this version.');}));
});
estimates.post('/cases/:id/estimate-decision',allow('customer'),async(req,res)=>{
 const input=z.object({...versioned,estimateId:id,accepted:z.boolean()}).strict().parse(req.body);const ctx=context(req);
 res.json(await mutate(ctx,id.parse(req.params.id),input,'estimate.decision',['customer'],async(tx,c)=>{requireState(c,'awaiting_estimate_approval');const current=await tx.estimateVersion.findFirst({where:{orgId:ctx.orgId,caseId:c.id},orderBy:{version:'desc'},include:{decision:true}});if(!current||!approvalEligible(input.estimateId,current.id,current.expiresAt,new Date(),!!current.decision))throw new HttpError(409,'Estimate is stale, expired or already decided. Review the current version.');await tx.estimateDecision.create({data:{orgId:ctx.orgId,estimateId:current.id,customerId:ctx.userId,accepted:input.accepted}});if(input.accepted)await tx.repairCase.update({where:{id:c.id},data:{state:'awaiting_parts'}});await event(tx,ctx,c.id,'estimate.decided',input.accepted?`Estimate v${current.version} approved by the customer.`:`Estimate v${current.version} declined. The service centre will arrange revised terms or return.`);}));
});
