import Dexie,{type Table} from 'dexie';
export type Draft={id:string;orgId:string;userId:string;caseId:string;reference:string;kind:'inspection'|'work';endpoint:string;baseVersion:number;raw:Record<string,string>;payload:Record<string,unknown>;updatedAt:string};
export class DraftDatabase extends Dexie{
 drafts!:Table<Draft,string>;
 constructor(name='casetrack-drafts-v1'){super(name);this.version(1).stores({drafts:'id,[orgId+userId],caseId'});}
}
export const draftDb=new DraftDatabase();
export const draftId=(orgId:string,userId:string,caseId:string,kind:string)=>`${orgId}:${userId}:${caseId}:${kind}`;
export const listDrafts=(orgId:string,userId:string)=>draftDb.drafts.where('[orgId+userId]').equals([orgId,userId]).toArray();
export const clearDrafts=(orgId:string,userId:string)=>draftDb.drafts.where('[orgId+userId]').equals([orgId,userId]).delete();
export let hasUnsavedDraft=false;
export function setUnsavedDraft(value:boolean){hasUnsavedDraft=value;}
export function guardDraftNavigation(){return !hasUnsavedDraft||window.confirm('This form has edits that have not been saved locally. Leave and discard those edits?');}
