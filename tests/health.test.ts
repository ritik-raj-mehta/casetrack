import {it,expect} from 'vitest';
import request from 'supertest';
import {createApp} from '../apps/api/src/app';
it('serves a non-cacheable health response with security headers and a request id',async()=>{
 const response=await request(createApp()).get('/api/health');
 expect(response.status).toBe(200);expect(response.body).toEqual({status:'ok',service:'casetrack'});
 expect(response.headers['cache-control']).toBe('no-store');expect(response.headers['x-content-type-options']).toBe('nosniff');expect(response.headers['x-request-id']).toBeTruthy();expect(response.headers['x-powered-by']).toBeUndefined();
});
