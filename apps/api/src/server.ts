import {createApp} from './app.js';
import {env} from './config/env.js';
import {db} from './lib/db.js';
const app=createApp();
const server=app.listen(env.PORT,'0.0.0.0',()=>console.log(`CaseTrack API listening on ${env.PORT}`));
for(const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>{server.close(()=>{void db.$disconnect().then(()=>process.exit(0));});setTimeout(()=>process.exit(1),10000).unref();});
