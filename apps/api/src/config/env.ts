import 'dotenv/config';
import { z } from 'zod';
const schema=z.object({NODE_ENV:z.enum(['development','test','production']).default('development'),DATABASE_URL:z.string().startsWith('postgresql://'),SESSION_SECRET:z.string().min(48),APP_ORIGIN:z.url(),PORT:z.coerce.number().int().min(1).max(65535).default(4000),UPLOAD_DIR:z.string().default('.local/uploads'),UPLOADS_ENABLED:z.enum(['true','false']).default('true'),TRUST_PROXY_HOPS:z.coerce.number().int().min(0).max(1).default(0)});
export const env=schema.parse(process.env);
if(env.NODE_ENV==='production' && !env.APP_ORIGIN.startsWith('https://')) throw new Error('Production requires HTTPS APP_ORIGIN');
