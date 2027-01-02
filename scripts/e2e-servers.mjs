import 'dotenv/config';
import {spawn} from 'node:child_process';
import path from 'node:path';
const url=new URL(process.env.TEST_DATABASE_URL??'');
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/casetrack_test')throw new Error('Refusing non-local browser test database');
const shared={...process.env,DATABASE_URL:url.toString(),APP_ORIGIN:'http://localhost:3100',PORT:'4100',API_INTERNAL_URL:'http://127.0.0.1:4100',NEXT_BUILD_DIR:'.next-e2e'};
const api=spawn(process.execPath,['--import','tsx','apps/api/src/server.ts'],{stdio:'inherit',env:{...shared,NODE_ENV:'test'}});
const web=spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),'start','-p','3100','--hostname','127.0.0.1'],{cwd:path.resolve('apps/web'),stdio:'inherit',env:{...shared,NODE_ENV:'production'}});
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;api.kill();web.kill();setTimeout(()=>process.exit(code),300).unref();}
api.on('exit',code=>stop(code??1));web.on('exit',code=>stop(code??1));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>stop());
