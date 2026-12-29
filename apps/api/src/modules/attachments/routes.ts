import {Router} from 'express';
import multer from 'multer';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import path from 'node:path';
import {db} from '../../lib/db.js';
import {env} from '../../config/env.js';
import {HttpError} from '../../lib/errors.js';
import {authenticate,allow,context} from '../identity/session.js';
import {scopedCase,mutate,event,technical,reception} from '../cases/service.js';
import {sanitiseImage} from './images.js';
export const attachments=Router();attachments.use(authenticate);
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:4}});
const id=z.string().uuid();
attachments.get('/cases/:id/attachments',async(req,res)=>{const ctx=context(req);const caseId=id.parse(req.params.id);await scopedCase(db,ctx,caseId);res.json(await db.attachment.findMany({where:{orgId:ctx.orgId,caseId},take:50,orderBy:{createdAt:'asc'},select:{id:true,purpose:true,width:true,height:true,createdAt:true,annotations:{take:20,orderBy:{createdAt:'desc'},select:{id:true,layer:true,createdAt:true}}}}));});
attachments.post('/cases/:id/attachments',allow('customer',...reception,'technician'),upload.single('image'),async(req,res)=>{
 if(env.UPLOADS_ENABLED!=='true')throw new HttpError(503,'New uploads are disabled in this environment; durable private storage is not configured');
 if(!req.file)throw new HttpError(400,'Choose an image');const ctx=context(req);const caseId=id.parse(req.params.id);await scopedCase(db,ctx,caseId);
 const input=z.object({version:z.coerce.number().int().min(0),key:id,purpose:z.enum(['condition','inspection','purchase_proof'])}).strict().parse(req.body);const img=await sanitiseImage(req.file.buffer);const filename=`${randomUUID()}.webp`;const file=path.resolve(env.UPLOAD_DIR,filename);await mkdir(path.dirname(file),{recursive:true});await writeFile(file,img.data,{flag:'wx'});
 try{const result=await mutate(ctx,caseId,input,'attachment.upload',['customer',...reception,'technician'],async(tx,c)=>{await tx.attachment.create({data:{orgId:ctx.orgId,caseId:c.id,authorId:ctx.userId,purpose:input.purpose,filename,width:img.width,height:img.height,size:img.data.length}});await event(tx,ctx,c.id,'evidence.added',`Private ${input.purpose.replaceAll('_',' ')} image added.`);});if(!await db.attachment.findFirst({where:{orgId:ctx.orgId,filename}}))await unlink(file).catch(()=>{});res.status(201).json(result);}catch(e){await unlink(file).catch(()=>{});throw e;}
});
attachments.get('/attachments/:id/file',async(req,res)=>{const ctx=context(req);const attachment=await db.attachment.findFirst({where:{id:id.parse(req.params.id),orgId:ctx.orgId}});if(!attachment)throw new HttpError(404,'Image not found');await scopedCase(db,ctx,attachment.caseId);res.type('webp').set('Content-Disposition','inline; filename="evidence.webp"').set('Cache-Control','private, no-store').sendFile(path.resolve(env.UPLOAD_DIR,attachment.filename),{dotfiles:'allow'});});
attachments.post('/attachments/:id/annotations',allow(...technical),async(req,res)=>{
 const input=z.object({version:z.number().int().min(0),key:id,layer:z.array(z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1),label:z.string().trim().min(1).max(160)}).strict()).min(1).max(50)}).strict().parse(req.body);const ctx=context(req);const attachment=await db.attachment.findFirst({where:{id:id.parse(req.params.id),orgId:ctx.orgId}});if(!attachment)throw new HttpError(404,'Image not found');res.json(await mutate(ctx,attachment.caseId,input,'annotation.saved',technical,async(tx,c)=>{await tx.annotation.create({data:{orgId:ctx.orgId,attachmentId:attachment.id,authorId:ctx.userId,layer:input.layer}});await event(tx,ctx,c.id,'annotation.saved','Inspection image annotated.');}));
});
