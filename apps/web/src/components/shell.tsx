'use client';
import {useEffect,useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {LayoutList,Package,LogOut,ChevronRight,LifeBuoy,ShieldCheck,Boxes,Wrench,ClipboardCheck,Users,Bell,BarChart3,ScrollText,Settings as SettingsIcon,UserRoundCog,Activity} from 'lucide-react';
import type {Me} from '../features/identity/workspace';
import {api} from '../lib/api';
import {Cases,Products,NewRepair,CaseDetail} from '../features/cases/records';
import {InspectionPanel} from '../features/cases/inspection';
import {EstimatePanel} from '../features/cases/estimates';
import {Inventory,CaseStock} from '../features/inventory/inventory';
import {RepairPanel} from '../features/cases/repairs';
import {Notifications} from '../features/notifications/notifications';
import {AssignmentBoard} from '../features/cases/assignment-board';
import {Reports,Audit} from '../features/reports/reports';
import {Settings,Staff,Jobs,Operations} from '../features/administration/administration';
import {listDrafts,clearDrafts,guardDraftNavigation,hasUnsavedDraft} from '../lib/drafts';
export function Shell({me}:{me:Me}){
 const manager=['owner','service_manager'].includes(me.user.role);
 const technical=[...['owner','service_manager'],'technician'].includes(me.user.role);
 const navigation=[
  {id:'cases',label:'Repair cases',icon:LayoutList},
  {id:'assets',label:'Assets',icon:Package},
  {id:'notifications',label:'Notifications',icon:Bell},
  {id:'settings',label:'Settings',icon:SettingsIcon},
  ...(me.user.role==='owner'?[{id:'staff',label:'Staff & permissions',icon:UserRoundCog}]:[]),
  ...(me.user.role==='platform_operator'?[{id:'operations',label:'Operations',icon:Activity}]:[]),
  ...(manager?[{id:'jobs',label:'Notification jobs',icon:Activity}]:[]),
  ...(manager?[{id:'reports',label:'Reports',icon:BarChart3}]:[]),
  ...(['owner','service_manager','auditor'].includes(me.user.role)?[{id:'audit',label:'Audit',icon:ScrollText}]:[]),
  ...(manager?[{id:'assignments',label:'Assignments',icon:Users}]:[]),
  ...(technical?[{id:'workbench',label:'Workbench',icon:Wrench},{id:'quality',label:'Quality control',icon:ClipboardCheck}]:[]),
  ...(['owner','service_manager','inventory_manager','technician'].includes(me.user.role)?[{id:'inventory',label:'Inventory',icon:Boxes}]:[])
 ].filter(n=>!(['auditor','platform_operator'].includes(me.user.role)&&['cases','assets'].includes(n.id)));
 const defaultView=me.user.role==='auditor'?'audit':me.user.role==='platform_operator'?'operations':'cases';
 const [view,setView]=useState(defaultView);const client=useQueryClient();
 useEffect(()=>{const change=()=>setView(location.hash.slice(1)||defaultView);change();addEventListener('hashchange',change);return()=>removeEventListener('hashchange',change);},[defaultView]);
 const go=(value:string)=>{if(!guardDraftNavigation())return;location.hash=value;setView(value);window.scrollTo(0,0);};
 async function logout(){const pending=await listDrafts(me.organisation.id,me.user.id);if((pending.length||hasUnsavedDraft)&&!confirm('Signing out will discard unsynchronised local drafts and unsaved form edits. Continue?'))return;await clearDrafts(me.organisation.id,me.user.id);sessionStorage.removeItem('ct.draft-user');await api('/auth/logout',{});client.clear();location.reload();}
 const open=(id:string)=>go(`case/${id}`);
 const title=view.startsWith('case/')?'Case details':view==='new'?'New repair':navigation.find(n=>n.id===view)?.label??'Repair cases';
 function content(){
  if(view==='settings')return <Settings me={me}/>;
  if(view==='staff')return <Staff/>;
  if(view==='jobs')return <Jobs/>;
  if(view==='operations')return <Operations/>;
  if(view==='reports')return <Reports timezone={me.organisation.timezone}/>;
  if(view==='audit')return <Audit/>;
  if(view==='notifications')return <Notifications open={open}/>;
  if(view==='new')return <NewRepair done={open}/>;
  if(view==='assets')return <Products me={me}/>;
  if(view==='inventory')return <Inventory me={me}/>;
  if(view==='assignments')return <AssignmentBoard open={open}/>;
  if(view==='quality')return <Cases key={view} me={me} filter="quality_check" open={open} create={()=>go('new')}/>;
  if(view==='workbench')return <Cases key={view} title="Technician workbench" me={me} open={open} create={()=>go('new')}/>;
  if(view.startsWith('case/'))return <CaseDetail id={view.slice(5)} me={me} back={()=>go('cases')}>{c=><><RepairPanel c={c} me={me}/><CaseStock c={c} me={me}/><EstimatePanel c={c} me={me}/><InspectionPanel c={c} me={me}/></>}</CaseDetail>;
  return <Cases key={view} me={me} open={open} create={()=>go('new')}/>;
 }
 return <div className="app-shell">
  <aside className="sidebar"><a href={`#${defaultView}`} onClick={e=>{e.preventDefault();go(defaultView);}} className="brand">◈ <span>CaseTrack</span></a>
   <div className="org-switch"><span className="org-monogram">{me.organisation.name[0]}</span><div><strong>{me.organisation.name}</strong><span>Service centre workspace</span></div></div>
   <p className="nav-label">WORKSPACE</p>
   <nav aria-label="Main navigation">{navigation.map(n=><a key={n.id} href={`#${n.id}`} onClick={e=>{e.preventDefault();go(n.id);}} aria-current={view.startsWith(n.id)?'page':undefined} className={view.startsWith(n.id)?'active':''}><n.icon size={18}/>{n.label}<ChevronRight size={14}/></a>)}</nav>
   <div className="sidebar-bottom"><div className="safe-demo"><ShieldCheck size={19}/><strong>Portfolio demonstration</strong><p>Synthetic records. No real payments or customer documents.</p></div><a href="https://github.com/ritik-raj-mehta/casetrack" target="_blank" rel="noreferrer" className="help-link"><LifeBuoy size={16}/> Project repository</a></div>
  </aside>
  <div className="workspace"><header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14}/><strong>{title}</strong></div><div className="user-menu"><span className="avatar">{me.user.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</span><span className="user-name">{me.user.name}<small>{me.user.role.replaceAll('_',' ')}</small></span><button className="icon-button" aria-label="Sign out" onClick={()=>void logout()}><LogOut size={17}/></button></div></header>
   <main className="main-content">{content()}</main>
   <footer className="app-footer"><span>CaseTrack · Service operations</span><span>Local demo <span className="online-dot"/></span></footer>
  </div>
 </div>;
}
