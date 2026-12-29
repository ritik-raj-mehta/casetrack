import type {ErrorRequestHandler} from 'express';
import {ZodError} from 'zod';
import {Prisma} from '@prisma/client';
import pino from 'pino';
export const logger=pino({redact:['password','passwordHash','cookie','authorization','token','DATABASE_URL','SESSION_SECRET']});
export class HttpError extends Error {constructor(public status:number,message:string){super(message);}}
export const errorHandler:ErrorRequestHandler=(err,_req,res,_next)=>{
  if(err instanceof ZodError){res.status(400).json({error:'Check the submitted fields',fields:err.issues.map(i=>({path:i.path.join('.'),message:i.message}))});return;}
  if(err instanceof HttpError){res.status(err.status).json({error:err.message});return;}
  if(err instanceof Prisma.PrismaClientKnownRequestError && ['P2002','P2003','P2034','P2025'].includes(err.code)){res.status(409).json({error:'Record changed or conflicts with an existing record. Refresh and review.'});return;}
  if(err?.type==='entity.too.large'){res.status(413).json({error:'Request too large'});return;}
  if(err?.name==='MulterError'){res.status(err.code==='LIMIT_FILE_SIZE'?413:400).json({error:'Upload exceeds permitted file or field limits'});return;}
  if(err instanceof SyntaxError){res.status(400).json({error:'Invalid JSON'});return;}
  logger.error({requestId:res.getHeader('X-Request-Id'),errorType:err?.name??'Error',code:typeof err?.code==='string'?err.code:undefined},'Request failed');
  res.status(500).json({error:'Request could not be completed',requestId:res.getHeader('X-Request-Id')});
};
