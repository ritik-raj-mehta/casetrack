import {beforeAll,afterAll,describe,it,expect} from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
import {randomUUID} from 'node:crypto';
import {db} from '../apps/api/src/lib/db';
import {createApp} from '../apps/api/src/app';
import {sessionPool} from '../apps/api/src/modules/identity/session';
const suite=process.env.RUN_DB_TESTS==='true'?describe:describe.skip;
suite('server-backed identity and permissions',()=>{
 const app=createApp();const suffix=randomUUID().slice(0,8);const slug=`identity-${suffix}`;const email=`owner-${suffix}@test.invalid`;const password='Synthetic-test-passphrase-83';let orgId:string;let ownerId:string;let memberId:string;
 const agent=request.agent(app);let csrf='';
 beforeAll(async()=>{const org=await db.organisation.create({data:{name:'Test identity',slug}});orgId=org.id;const user=await db.user.create({data:{email,name:'Test Owner',passwordHash:await argon2.hash(password)}});ownerId=user.id;memberId=(await db.membership.create({data:{orgId,userId:ownerId,role:'owner'}})).id;});
 afterAll(async()=>{await db.$disconnect();await sessionPool.end();});
 it('rejects missing CSRF, rotates the session at login and sets private cookies',async()=>{
  const initial=await agent.get('/api/auth/session');csrf=initial.body.csrf;
  expect((await agent.post('/api/auth/login').send({email,password,organisation:slug})).status).toBe(403);
  const result=await agent.post('/api/auth/login').set('Origin','http://localhost:3000').set('X-CSRF-Token',csrf).send({email,password,organisation:slug});expect(result.status).toBe(200);expect(result.body.csrf).not.toBe(csrf);csrf=result.body.csrf;
  expect(String(result.headers['set-cookie'])).toContain('HttpOnly');expect(String(result.headers['set-cookie'])).toContain('SameSite=Lax');expect(String(result.headers['set-cookie'])).not.toContain('Domain=');
  const me=await agent.get('/api/auth/me');expect(me.body.organisation.id).toBe(orgId);expect(me.body.user.role).toBe('owner');expect(JSON.stringify(me.body)).not.toContain('passwordHash');
 });
 it('prevents final-owner removal and rejects role forgery at registration',async()=>{
  const result=await agent.patch(`/api/staff/${memberId}`).set('Origin','http://localhost:3000').set('X-CSRF-Token',csrf).send({role:'technician',active:true});expect(result.status).toBe(409);
  const registration=await agent.post('/api/auth/register').set('Origin','http://localhost:3000').set('X-CSRF-Token',csrf).send({email:`forged-${suffix}@test.invalid`,password,name:'Attacker',organisation:slug,role:'owner'});expect(registration.status).toBe(400);
 });
 it('rechecks membership on every request and revokes logout sessions',async()=>{
  await db.membership.update({where:{id:memberId},data:{active:false}});expect((await agent.get('/api/auth/me')).status).toBe(401);await db.membership.update({where:{id:memberId},data:{active:true}});
  csrf=(await agent.get('/api/auth/session')).body.csrf;const result=await agent.post('/api/auth/login').set('Origin','http://localhost:3000').set('X-CSRF-Token',csrf).send({email,password,organisation:slug});csrf=result.body.csrf;
  expect((await agent.post('/api/auth/logout').set('Origin','http://localhost:3000').set('X-CSRF-Token',csrf)).status).toBe(204);expect((await agent.get('/api/auth/me')).status).toBe(401);
 });
});
