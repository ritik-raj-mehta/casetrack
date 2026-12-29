import './globals.css';
import type {Metadata} from 'next';
import {Providers} from '../components/providers';
export const metadata:Metadata={title:'CaseTrack · Service workspace',description:'Warranty and repair management. Synthetic portfolio demonstration.'};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body><Providers>{children}</Providers></body></html>;}
