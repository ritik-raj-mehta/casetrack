import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import type {RequestHandler,Request} from 'express';
import {db} from '../../lib/db.js';
import {env} from '../../config/env.js';
import {HttpError} from '../../lib/errors.js';
import type {Role} from '@casetrack/contracts';
declare module 'express-session' {interface SessionData {userId?:string;orgId?:string;authVersion?:number;authenticatedAt?:number;csrf?:string;}}
export type Context={userId:string;orgId:string;role:Role;name:string;email:string;authenticatedAt:number};
declare global {namespace Express {interface Request {ctx?:Context;}}}
export const sessionPool=new pg.Pool({connectionString:env.DATABASE_URL,max:2,connectionTimeoutMillis:5000});
const PgStore=connectPgSimple(session);
export const sessions=session({name:'ct.sid',store:new PgStore({pool:sessionPool,tableName:'session',createTableIfMissing:false,pruneSessionInterval:900}),secret:env.SESSION_SECRET,resave:false,saveUninitialized:false,rolling:true,cookie:{httpOnly:true,secure:env.NODE_ENV==='production',sameSite:'lax',maxAge:8*60*60*1000,path:'/'}});
export const csrf:RequestHandler=(req,res,next)=>{
  if(!req.session.csrf)req.session.csrf=randomBytes(32).toString('hex');
  if(['GET','HEAD','OPTIONS'].includes(req.method)){next();return;}
  const value=req.get('X-CSRF-Token')??'';const expected=req.session.csrf;
  if(req.get('Origin')!==env.APP_ORIGIN || !/^[a-f0-9]{64}$/.test(value) || value.length!==expected.length || !timingSafeEqual(Buffer.from(value),Buffer.from(expected))) {next(new HttpError(403,'Invalid origin or CSRF token'));return;}
  next();
};
export const authenticate:RequestHandler=async(req,_res,next)=>{
  const {userId,orgId}=req.session;if(!userId||!orgId){next(new HttpError(401,'Sign in to continue'));return;}
  const membership=await db.membership.findUnique({where:{orgId_userId:{orgId,userId}},include:{user:true}});
  if(!membership?.active||membership.user.sessionVersion!==req.session.authVersion){req.session.destroy(()=>{});next(new HttpError(401,'Session expired'));return;}
  req.ctx={userId,orgId,role:membership.role,name:membership.user.name,email:membership.user.email,authenticatedAt:req.session.authenticatedAt??0};next();
};
export function context(req:Request){if(!req.ctx)throw new HttpError(401,'Sign in to continue');return req.ctx;}
export function allow(...roles:Role[]):RequestHandler{return (req,_res,next)=>{if(!req.ctx||!roles.includes(req.ctx.role)){next(new HttpError(403,'You do not have permission for this action'));return;}next();};}
export const recentAuth:RequestHandler=(req,_res,next)=>{if(Date.now()-(req.ctx?.authenticatedAt??0)>15*60*1000){next(new HttpError(403,'Sign in again before changing sensitive settings'));return;}next();};
export function rateLimit(bucket:string,max:number,windowSeconds=900):RequestHandler {return async(req,_res,next)=>{
  const key=createHash('sha256').update(`${bucket}:${req.ip}`).digest('hex');
  const rows=await db.$queryRaw<{count:number}[]>`INSERT INTO "RateLimit" ("key","count","expiresAt") VALUES (${key},1,now()+${windowSeconds}*interval '1 second') ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "RateLimit"."expiresAt"<now() THEN 1 ELSE "RateLimit"."count"+1 END,"expiresAt"=CASE WHEN "RateLimit"."expiresAt"<now() THEN now()+${windowSeconds}*interval '1 second' ELSE "RateLimit"."expiresAt" END RETURNING "count"`;
  if(rows[0].count>max){next(new HttpError(429,'Too many requests. Try again later.'));return;}next();
};}
