'use client';
import {useQuery} from '@tanstack/react-query';
import {api} from '../../lib/api';
import {Status} from './records';
import {type CaseRecord,date} from './types';
export function AssignmentBoard({open}:{open:(id:string)=>void}){
 const cases=useQuery({queryKey:['assignment-board'],queryFn:()=>api<{items:CaseRecord[];total:number}>('/cases?limit=100')});
 return <><div className="page-heading"><div><p className="eyebrow">CAPACITY & OWNERSHIP</p><h1>Assignment board</h1><p className="muted">Open a record to assign or review its next action. Showing the latest 100 authorised repairs.</p></div></div>{cases.error&&<p className="error">{cases.error.message}</p>}<div className="board">{[{title:'Awaiting assignment',states:['received']},{title:'Inspection',states:['under_inspection']},{title:'Workshop',states:['awaiting_parts','in_repair','quality_check']}].map(column=>{const items=cases.data?.items.filter(c=>column.states.includes(c.state))??[];return <section key={column.title} className="board-column"><div className="section-heading"><h2>{column.title}</h2><span>{items.length}</span></div>{items.length?items.map(c=><button className="board-case" key={c.id} onClick={()=>open(c.id)}><span className="small muted">{c.reference}</span><strong>{c.asset.brand} {c.asset.model}</strong><Status state={c.state}/><span className="small">{c.assignee?.user.name??'Unassigned'}</span><span className="small muted">Opened {date(c.createdAt)}</span></button>):<p className="small muted">No cases in this stage.</p>}</section>;})}</div></>;
}
