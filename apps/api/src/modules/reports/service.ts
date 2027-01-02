import {z} from 'zod';
import {db} from '../../lib/db.js';
import {HttpError} from '../../lib/errors.js';
import {overdue} from '@casetrack/contracts';
import type {Context} from '../identity/session.js';
import {phaseDurations} from './metrics.js';
export const reportRange=z.object({from:z.iso.date(),to:z.iso.date()}).strict().refine(r=>new Date(r.to)>=new Date(r.from)&&new Date(r.to).getTime()-new Date(r.from).getTime()<=366*86400000,'Choose an ordered date range of at most 366 days');
export async function reportCases(ctx:Context,range:z.infer<typeof reportRange>){
 const org=await db.organisation.findUniqueOrThrow({where:{id:ctx.orgId}});
 const ids=await db.$queryRaw<{id:string}[]>`SELECT "id" FROM "RepairCase" WHERE "orgId"=${ctx.orgId}::uuid AND "createdAt">=(((${range.from}::date)::timestamp AT TIME ZONE ${org.timezone}) AT TIME ZONE 'UTC') AND "createdAt"<((((${range.to}::date+1)::timestamp) AT TIME ZONE ${org.timezone}) AT TIME ZONE 'UTC') ORDER BY "createdAt" DESC LIMIT 1001`;
 if(ids.length>1000)throw new HttpError(422,'More than 1000 cases match. Narrow the report date range.');
 const cases=await db.repairCase.findMany({where:{orgId:ctx.orgId,id:{in:ids.map(x=>x.id)}},orderBy:{createdAt:'desc'},include:{asset:true,assignee:{select:{user:{select:{name:true}}}},events:{orderBy:{createdAt:'asc'},select:{kind:true,createdAt:true}},workLogs:{select:{kind:true,minutes:true}},estimates:{select:{decision:{select:{accepted:true}}}}}});
 return {org,cases};
}
export async function operationalReport(ctx:Context,range:z.infer<typeof reportRange>,now=new Date()){
 const {org,cases}=await reportCases(ctx,range);const states:Record<string,number>={},workload:Record<string,number>={};const assets=new Map<string,number>();let activePhaseMinutes=0,waitingMinutes=0,recordedWorkMinutes=0,accepted=0,decided=0;const turnaround:number[]=[];let phaseCoverage=0;
 for(const c of cases){states[c.state]=(states[c.state]??0)+1;for(const e of c.estimates)if(e.decision){decided++;if(e.decision.accepted)accepted++;}
  if(!['cancelled','unrepairable'].includes(c.state)){assets.set(c.assetId,(assets.get(c.assetId)??0)+1);recordedWorkMinutes+=c.workLogs.filter(l=>l.kind==='repair').reduce((sum,l)=>sum+l.minutes,0);const phases=phaseDurations(c.events,now);if(phases){phaseCoverage++;activePhaseMinutes+=phases.activePhaseMinutes;waitingMinutes+=phases.waitingMinutes;if(phases.turnaroundMinutes!==null)turnaround.push(phases.turnaroundMinutes);}}
  if(!['closed','cancelled','unrepairable'].includes(c.state)){const name=c.assignee?.user.name??'Unassigned';workload[name]=(workload[name]??0)+1;}
 }
 const consumption=await db.stockMovement.aggregate({where:{orgId:ctx.orgId,caseId:{in:cases.map(c=>c.id)},kind:'consume'},_sum:{quantity:true}});
 return {filters:{...range,timezone:org.timezone,cohort:'Cases opened in the selected business dates',maximumCases:1000},totalCases:cases.length,casesByState:states,workload,overdueCases:cases.filter(c=>overdue(c.targetAt?.toISOString()??null,c.state,now)).length,repeatRequests:[...assets.values()].reduce((sum,n)=>sum+Math.max(0,n-1),0),partsConsumed:consumption._sum.quantity??0,estimates:{accepted,decided,acceptancePercent:decided?Math.round(100*accepted/decided):null},timing:{recordedWorkMinutes,activePhaseMinutes,waitingMinutes,phaseCoverage,closedWithTurnaround:turnaround.length,meanTurnaroundMinutes:turnaround.length?turnaround.reduce((sum,n)=>sum+n,0)/turnaround.length:null}};
}
