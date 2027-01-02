import { z } from 'zod';
export const roles = ['customer','receptionist','technician','inventory_manager','service_manager','owner','auditor','platform_operator'] as const;
export const roleSchema = z.enum(roles);
export type Role = z.infer<typeof roleSchema>;
export const states = ['submitted','awaiting_intake','received','under_inspection','awaiting_warranty_review','awaiting_estimate_approval','awaiting_parts','in_repair','quality_check','ready_for_collection','closed','cancelled','unrepairable'] as const;
export type CaseState = typeof states[number];
export const text = z.string().trim().min(1).max(4000);
export const shortText = z.string().trim().min(1).max(160);
export const versioned = {version:z.number().int().nonnegative(),key:z.string().uuid()};
export const assetSchema = z.object({brand:shortText,model:shortText,serial:shortText,category:shortText,purchasedAt:z.iso.date(),customerId:z.string().uuid().optional()}).strict();
export const requestSchema = z.object({assetId:z.string().uuid(),problem:text,consent:z.literal(true),priority:z.enum(['normal','urgent']).default('normal')}).strict();
export const lineSchema = z.object({description:shortText,quantity:z.number().int().min(1).max(1000),unitMinor:z.number().int().min(0).max(10000000),partId:z.string().uuid().nullable().default(null)}).strict();
export const estimateSchema = z.object({...versioned,lines:z.array(lineSchema).min(1).max(40),discountMinor:z.number().int().min(0).max(100000000),coverageMinor:z.number().int().min(0).max(100000000),expiresAt:z.iso.datetime()}).strict();
export type EstimateLineInput=z.infer<typeof lineSchema>;
export function estimateTotal(lines:EstimateLineInput[],discount:number,coverage:number) {
  const subtotal=lines.reduce((sum,line)=>sum+line.quantity*line.unitMinor,0);
  if (!Number.isSafeInteger(subtotal) || subtotal>100000000 || discount>subtotal || coverage>subtotal-discount) throw new Error('Invalid estimate amounts');
  return {subtotalMinor:subtotal,totalMinor:subtotal-discount-coverage};
}
export function warrantyActive(purchase:string,days:number,at:Date) {
  const start=new Date(`${purchase.slice(0,10)}T00:00:00Z`).getTime();
  return at.getTime()>=start && at.getTime()<start+days*86400000;
}
export function overdue(target:string|null,state:string,now:Date) {return !!target && !['closed','cancelled','unrepairable'].includes(state) && new Date(target).getTime()<now.getTime();}
export function draftConflict(draftVersion:number,serverVersion:number) {return draftVersion!==serverVersion;}
export function approvalEligible(estimateId:string,currentId:string,expiresAt:Date,now:Date,alreadyDecided:boolean){return estimateId===currentId&&expiresAt.getTime()>now.getTime()&&!alreadyDecided;}
export function businessDate(value:Date,timezone:string){const parts=new Intl.DateTimeFormat('en',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);return ['year','month','day'].map(type=>parts.find(p=>p.type===type)!.value).join('-');}
