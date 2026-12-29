import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'CaseTrack · Service workspace',description:'Warranty and repair management. Synthetic portfolio demonstration.'};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}
