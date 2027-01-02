import {Router} from 'express';
import {z} from 'zod';
import argon2 from 'argon2';
import {randomBytes} from 'node:crypto';
import {db} from '../../lib/db.js';
import {HttpError} from '../../lib/errors.js';
import {authenticate,context,allow,recentAuth,rateLimit} from './session.js';
import {transaction,audit} from '../../lib/transaction.js';
import {roleSchema} from '@casetrack/contracts';
export const identity=Router();
const login=z.object({email:z.email().max(254).transform(s=>s.toLowerCase()),password:z.string().min(1).max(128),organisation:z.string().min(1).max(80)}).strict();
identity.get('/session',(req,res)=>res.json({csrf:req.session.csrf,signedIn:!!req.session.userId}));
identity.post('/login',rateLimit('login',30),async(req,res)=>{
  const input=login.parse(req.body);
  const user=await db.user.findUnique({where:{email:input.email},include:{memberships:{include:{organisation:true}}}});
  const membership=user?.memberships.find(m=>m.active&&m.organisation.slug===input.organisation);
  const fallback='$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHRzb21lc2FsdA$MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE';
  const valid=await argon2.verify(user?.passwordHash??fallback,input.password).catch(()=>false);
  if(!user||!membership||!valid)throw new HttpError(401,'Email, password or organisation was not recognised');
  await new Promise<void>((resolve,reject)=>req.session.regenerate(e=>e?reject(e):resolve()));
  Object.assign(req.session,{userId:user.id,orgId:membership.orgId,authVersion:user.sessionVersion,authenticatedAt:Date.now(),csrf:randomBytes(32).toString('hex')});
  await new Promise<void>((resolve,reject)=>req.session.save(e=>e?reject(e):resolve()));
  res.json({csrf:req.session.csrf});
});
identity.post('/register',rateLimit('register',10),async(req,res)=>{
  const input=login.extend({password:z.string().min(12).max(128),name:z.string().trim().min(1).max(100)}).parse(req.body);
  const org=await db.organisation.findUnique({where:{slug:input.organisation}});
  if(!org||!org.registrationOpen)throw new HttpError(400,'Registration unavailable for this organisation');
  const hash=await argon2.hash(input.password,{type:argon2.argon2id});
  try{await transaction(async tx=>{const user=await tx.user.create({data:{email:input.email,name:input.name,passwordHash:hash}});await tx.membership.create({data:{orgId:org.id,userId:user.id,role:'customer'}});await audit(tx,{orgId:org.id,userId:user.id},'account.register',user.id);});}catch(e){if((e as {code?:string}).code!=='P2002')throw e;}
  res.status(202).json({message:'If registration is available, you can now sign in. Existing accounts are unchanged.'});
});
identity.get('/me',authenticate,async(req,res)=>{const ctx=context(req);const organisation=await db.organisation.findUnique({where:{id:ctx.orgId},select:{id:true,name:true,slug:true,currency:true,timezone:true}});res.json({user:{id:ctx.userId,name:ctx.name,email:ctx.email,role:ctx.role},organisation,csrf:req.session.csrf});});
identity.post('/logout',(req,res,next)=>{req.session.destroy(err=>{if(err){next(err);return;}res.clearCookie('ct.sid',{path:'/',httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'});res.status(204).end();});});
identity.post('/revoke-all',authenticate,recentAuth,async(req,res)=>{await db.user.update({where:{id:context(req).userId},data:{sessionVersion:{increment:1}}});req.session.destroy(()=>{});res.clearCookie('ct.sid',{path:'/'});res.status(204).end();});
identity.post('/join',authenticate,allow('customer'),recentAuth,rateLimit('join',10),async(req,res)=>{const input=z.object({organisation:z.string().trim().min(1).max(80)}).strict().parse(req.body);const ctx=context(req);await transaction(async tx=>{const org=await tx.organisation.findUnique({where:{slug:input.organisation}});if(!org?.registrationOpen)throw new HttpError(400,'Customer registration unavailable for this organisation');const existing=await tx.membership.findUnique({where:{orgId_userId:{orgId:org.id,userId:ctx.userId}}});if(existing&&!existing.active)throw new HttpError(403,'Contact the organisation owner about this membership');if(!existing){await tx.membership.create({data:{orgId:org.id,userId:ctx.userId,role:'customer'}});await audit(tx,{orgId:org.id,userId:ctx.userId},'customer.joined',ctx.userId);}});res.json({message:'Customer membership is available. Sign out and sign in with this organisation slug to use it.'});});
export const staff=Router();staff.use(authenticate,allow('owner'),recentAuth);
staff.get('/',async(req,res)=>res.json(await db.membership.findMany({where:{orgId:context(req).orgId},take:100,orderBy:{id:'asc'},select:{id:true,userId:true,role:true,active:true,user:{select:{name:true,email:true}}}})));
staff.patch('/:id',async(req,res)=>{
  const input=z.object({role:roleSchema.exclude(['platform_operator']),active:z.boolean()}).strict().parse(req.body);const ctx=context(req);
  await transaction(async tx=>{
    await tx.$queryRaw`SELECT id FROM "Organisation" WHERE id=${ctx.orgId}::uuid FOR UPDATE`;
    const actor=await tx.membership.findUnique({where:{orgId_userId:{orgId:ctx.orgId,userId:ctx.userId}}});if(!actor?.active||actor.role!=='owner')throw new HttpError(403,'Owner membership required');
    const target=await tx.membership.findFirst({where:{id:String(req.params.id),orgId:ctx.orgId}});if(!target)throw new HttpError(404,'Membership not found');
    if(target.role==='owner'&&target.active&&(!input.active||input.role!=='owner')&&await tx.membership.count({where:{orgId:ctx.orgId,role:'owner',active:true}})<=1)throw new HttpError(409,'The final owner must remain active');
    await tx.membership.update({where:{id:target.id},data:input});await audit(tx,ctx,'membership.change',target.id,{role:input.role,active:input.active});
  });res.json({ok:true});
});
