let csrf='';
export class ApiError extends Error{constructor(message:string,public status:number){super(message);}}
export async function api<T=unknown>(path:string,body?:unknown,method?:string):Promise<T>{
  if(body!==undefined&&!csrf){const r=await fetch('/api/auth/session',{cache:'no-store'});csrf=(await r.json()).csrf;}
  const response=await fetch(`/api${path}`,{method:method??(body===undefined?'GET':'POST'),credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:body===undefined?undefined:JSON.stringify(body)});
  if(response.status===204){if(path==='/auth/logout')csrf='';return undefined as T;}
  const data=await response.json();if(!response.ok){if(response.status===401||String(data.error).includes('CSRF'))csrf='';throw new ApiError(data.error??'Request failed',response.status);}
  if(data.csrf)csrf=data.csrf;return data as T;
}
export async function apiForm(path:string,body:FormData){
 if(!csrf)await api('/auth/session');
 const response=await fetch(`/api${path}`,{method:'POST',headers:{'X-CSRF-Token':csrf},credentials:'same-origin',body});
 const data=await response.json();if(!response.ok)throw new ApiError(data.error??'Upload failed',response.status);return data;
}
