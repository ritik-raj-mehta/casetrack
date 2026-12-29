import express from 'express';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
export function createApp() {
  const app=express(); app.disable('x-powered-by');
  app.use(helmet()); app.use(express.json({limit:'128kb'}));
  app.use((_req,res,next)=>{res.setHeader('X-Request-Id',randomUUID());res.setHeader('Cache-Control','no-store');next();});
  app.get('/api/health',(_req,res)=>res.json({status:'ok',service:'casetrack'}));
  return app;
}
