'use client';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {api,ApiError} from '../../lib/api';
import {Login} from './login';
import {Shell} from '../../components/shell';
import {OfflineRecovery} from '../offline/recovery';
import {useEffect} from 'react';
export type Me={user:{id:string;name:string;email:string;role:string};organisation:{id:string;name:string;slug:string;currency:string;timezone:string};csrf:string};
export function Workspace(){const client=useQueryClient();const me=useQuery({queryKey:['me'],networkMode:'always',refetchOnReconnect:false,queryFn:()=>api<Me>('/auth/me')});useEffect(()=>{if(me.data)sessionStorage.setItem('ct.draft-user',JSON.stringify({orgId:me.data.organisation.id,userId:me.data.user.id}));},[me.data]);if(me.isPending)return <main className="welcome" role="status">Opening workspace…</main>;if(me.error){if(typeof navigator!=="undefined"&&!navigator.onLine)return <OfflineRecovery/>;if(me.error instanceof ApiError&&me.error.status===401)return <Login onSuccess={()=>void client.invalidateQueries()}/>;return <main className="welcome"><h1>Workspace unavailable</h1><p role="alert">{me.error.message}</p><button onClick={()=>void me.refetch()}>Try again</button></main>;}return <Shell me={me.data}/>;}
