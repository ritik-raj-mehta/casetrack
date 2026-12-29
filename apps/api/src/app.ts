import express from 'express';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import {env} from './config/env.js';
import {sessions,csrf,rateLimit} from './modules/identity/session.js';
import {identity,staff} from './modules/identity/routes.js';
import {errorHandler,HttpError} from './lib/errors.js';
import {records} from './modules/cases/routes.js';
import {inspections} from './modules/inspections/routes.js';
import {attachments} from './modules/attachments/routes.js';
import {estimates} from './modules/estimates/routes.js';
import {inventory} from './modules/inventory/routes.js';
export function createApp() {
  const app=express(); app.disable('x-powered-by');
  app.use(helmet()); app.use(express.json({limit:'128kb'}));
  app.use((_req,res,next)=>{res.setHeader('X-Request-Id',randomUUID());res.setHeader('Cache-Control','no-store');next();});
  app.get('/api/health',(_req,res)=>res.json({status:'ok',service:'casetrack'}));
  app.set('trust proxy',env.TRUST_PROXY_HOPS);
  app.use('/api',sessions,csrf,rateLimit('api',1000));
  app.use('/api/auth',identity);app.use('/api/staff',staff);
  app.use('/api',records);
  app.use('/api',inspections,attachments);
  app.use('/api',estimates);
  app.use('/api',inventory);
  app.use((_req,_res,next)=>next(new HttpError(404,'Route not found')));
  app.use(errorHandler);
  return app;
}
