'use client';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {useState,useEffect} from 'react';
export function Providers({children}:{children:React.ReactNode}){const [client]=useState(()=>new QueryClient({defaultOptions:{queries:{retry:false,staleTime:15000}}}));useEffect(()=>{if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator)void navigator.serviceWorker.register('/sw.js').catch(()=>{});},[]);return <QueryClientProvider client={client}>{children}</QueryClientProvider>;}
