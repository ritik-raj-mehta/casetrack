'use client';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {api,ApiError} from '../../lib/api';
import {Login} from './login';
import {Shell} from '../../components/shell';
export type Me={user:{id:string;name:string;email:string;role:string};organisation:{id:string;name:string;slug:string;currency:string;timezone:string};csrf:string};
export function Workspace(){const client=useQueryClient();const me=useQuery({queryKey:['me'],queryFn:()=>api<Me>('/auth/me')});if(me.isPending)return <main className="welcome" role="status">Opening workspace…</main>;if(me.error){if(me.error instanceof ApiError&&me.error.status===401)return <Login onSuccess={()=>void client.invalidateQueries()}/>;return <main className="welcome"><h1>Workspace unavailable</h1><p role="alert">{me.error.message}</p><button onClick={()=>void me.refetch()}>Try again</button></main>;}return <Shell me={me.data}/>;}
