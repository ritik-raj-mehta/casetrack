export type Asset={id:string;brand:string;model:string;serial:string;category:string;purchasedAt:string;customerId:string};
export type CaseRecord={id:string;reference:string;problem:string;state:string;version:number;priority:string;createdAt:string;updatedAt:string;targetAt:string|null;condition:string|null;accessories:string|null;assigneeId:string|null;asset:Asset;customer:{user:{name:string;email?:string}};assignee:{user:{name:string}}|null;events?:{id:string;kind:string;publicText:string;internalText?:string;createdAt:string}[]};
export type Person={user:{id:string;name:string;email?:string}};
export const label=(value:string)=>value.replaceAll('_',' ').replace(/^./,s=>s.toUpperCase());
export const date=(value:string)=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
export const money=(minor:number,currency='INR')=>new Intl.NumberFormat('en-IN',{style:'currency',currency}).format(minor/100);
