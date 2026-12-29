import {createApp} from './app.js';
import {env} from './config/env.js';
import {db} from './lib/db.js';
import {sessionPool} from './modules/identity/session.js';
import {startOutbox} from './jobs/outbox.js';
const app=createApp();
const server=app.listen(env.PORT,'0.0.0.0',()=>console.log(`CaseTrack API listening on ${env.PORT}`));
const stopOutbox=startOutbox();
for(const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>{stopOutbox();server.close(()=>{void Promise.all([db.$disconnect(),sessionPool.end()]).then(()=>process.exit(0));});setTimeout(()=>process.exit(1),10000).unref();});
