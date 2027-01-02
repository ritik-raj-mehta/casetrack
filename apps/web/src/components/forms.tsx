'use client';
import {useState} from 'react';
import {DraftEditor} from '../features/offline/draft-editor';
import type {Me} from '../features/identity/workspace';
import type {CaseRecord} from '../features/cases/types';
export type Field={name:string;label:string;type?:'text'|'textarea'|'number'|'date'|'checkbox'|'select'|'datetime-local';options?:{value:string;label:string}[];value?:string;checked?:boolean;required?:boolean;min?:number};
type ActionProps={title:string;description?:string;fields:Field[];submit:string;onSubmit:(data:Record<string,string>)=>Promise<void>;draftConfig?:{kind:'inspection'|'work';endpoint:string;c:CaseRecord;me:Me;build:(raw:Record<string,string>)=>Record<string,unknown>}};
export function ActionForm(props:ActionProps){return props.draftConfig?<DraftEditor title={props.title} fields={props.fields} {...props.draftConfig}/>:<OnlineActionForm {...props}/>;}
function OnlineActionForm({title,description,fields,submit,onSubmit}:ActionProps){
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [success,setSuccess]=useState(false);
 return <section className="surface action-form"><h3>{title}</h3>{description&&<p className="small muted">{description}</p>}<form onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries()) as Record<string,string>;setBusy(true);setError('');setSuccess(false);try{await onSubmit(data);setSuccess(true);}catch(err){setError((err as Error).message);}finally{setBusy(false);}}}>{fields.map(f=><label key={f.name} className={f.type==='checkbox'?'check':''}>{f.label}{f.type==='textarea'?<textarea name={f.name} required={f.required!==false} defaultValue={f.value} maxLength={4000}/>:f.type==='select'?<select name={f.name} required={f.required!==false} defaultValue={f.value??''}><option value="" disabled>Choose…</option>{f.options?.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<input name={f.name} type={f.type??'text'} required={f.required!==false} defaultValue={f.value} defaultChecked={f.type==='checkbox'?f.checked:undefined} min={f.min} maxLength={4000}/>}</label>)}{error&&<p className="error" role="alert">{error}</p>}{success&&<p className="success" role="status">Saved successfully.</p>}<button className="primary" disabled={busy}>{busy?'Saving…':submit}</button></form></section>;
}
