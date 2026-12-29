'use client';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {api} from '../../lib/api';
export function Notifications({open}:{open:(id:string)=>void}){
 const client=useQueryClient();const notes=useQuery({queryKey:['notifications'],queryFn:()=>api<{id:string;caseId:string;message:string;readAt:string|null;createdAt:string}[]>('/notifications'),refetchInterval:30000});
 return <><div className="page-heading"><div><p className="eyebrow">CUSTOMER-SAFE UPDATES</p><h1>Notifications</h1><p className="muted">In-app delivery uses a durable queue. Updates arrive while the service is awake.</p></div></div><section className="surface">{notes.error&&<p className="error">{notes.error.message}</p>}{notes.data?.length?notes.data.map(n=><article className="notification-row" key={n.id}><div><span className="small muted">{new Date(n.createdAt).toLocaleString()}</span><p>{n.message}</p><button className="record-link" onClick={()=>open(n.caseId)}>View case</button></div><button className={n.readAt?'secondary':'primary'} disabled={!!n.readAt} onClick={async()=>{await api(`/notifications/${n.id}/read`,{});await client.invalidateQueries({queryKey:['notifications']});}}>{n.readAt?'Read':'Mark read'}</button></article>):<p className="empty">You have no notifications yet.</p>}</section></>;
}
