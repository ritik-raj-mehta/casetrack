type TimelineEvent={kind:string;createdAt:Date};
export function phaseDurations(events:TimelineEvent[],now:Date){
 const ordered=[...events].sort((a,b)=>a.createdAt.getTime()-b.createdAt.getTime());
 const received=ordered.find(e=>e.kind==='case.received');
 if(!received)return null;
 const closed=ordered.find(e=>e.kind==='case.closed');const end=closed?.createdAt??now;
 if(end<received.createdAt)return null;
 let cursor=received.createdAt.getTime(),active=false,activeMs=0,waitingMs=0;
 for(const e of ordered){const time=e.createdAt.getTime();if(time<cursor||time>end.getTime())continue;const gap=time-cursor;if(active)activeMs+=gap;else waitingMs+=gap;cursor=time;
  if(['case.assigned','repair.started','repair.submitted_qc','repair.rework','repair.work_logged'].includes(e.kind))active=true;
  if(['case.received','inspection.completed','repair.ready','repair.blocked','case.closed'].includes(e.kind))active=false;
 }
 const remaining=end.getTime()-cursor;if(active)activeMs+=remaining;else waitingMs+=remaining;
 return {turnaroundMinutes:closed?(end.getTime()-received.createdAt.getTime())/60000:null,activePhaseMinutes:activeMs/60000,waitingMinutes:waitingMs/60000};
}
export function csvCell(value:unknown){let text=String(value??'');if(/^[\s\u0000-\u0020]*[=+@-]/.test(text))text=`'${text}`;return `"${text.replaceAll('"','""')}"`;}
export function csv(rows:unknown[][]){return rows.map(row=>row.map(csvCell).join(',')).join('\r\n');}
