// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import {it,expect,vi} from 'vitest';
import {createElement} from 'react';
import {render,fireEvent,screen,cleanup} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {draftDb} from '../apps/web/src/lib/drafts';
import {DraftEditor} from '../apps/web/src/features/offline/draft-editor';
import type {Me} from '../apps/web/src/features/identity/workspace';
import type {CaseRecord} from '../apps/web/src/features/cases/types';
import * as apiClient from '../apps/web/src/lib/api';
it('does not claim a local save before durable IndexedDB completion',async()=>{
 let resolveSave!:(value:string)=>void;const waiting=new Promise<string>(resolve=>{resolveSave=resolve;});const put=vi.spyOn(draftDb.drafts,'put').mockImplementationOnce(()=>waiting as never);
 const me={user:{id:crypto.randomUUID()},organisation:{id:crypto.randomUUID()}} as Me;const c={id:crypto.randomUUID(),reference:'TEST-LOCAL',version:2} as CaseRecord;
 render(createElement(QueryClientProvider,{client:new QueryClient()},createElement(DraftEditor,{title:'Work draft',fields:[{name:'note',label:'Work note'}],kind:'work',endpoint:'/test',build:raw=>raw,c,me})));
 fireEvent.change(screen.getByLabelText('Work note'),{target:{value:'Synthetic local note'}});fireEvent.click(screen.getByRole('button',{name:'Save draft locally'}));
 expect(screen.queryByText('Saved locally · pending sync')).toBeNull();resolveSave('saved');expect(await screen.findByText('Saved locally · pending sync')).toBeTruthy();expect(put).toHaveBeenCalledOnce();put.mockRestore();cleanup();
});
it('preserves the original draft and its base version when server sync conflicts',async()=>{
 const me={user:{id:crypto.randomUUID()},organisation:{id:crypto.randomUUID()}} as Me;const c={id:crypto.randomUUID(),reference:'TEST-CONFLICT',version:2} as CaseRecord;
 const apiMock=vi.spyOn(apiClient,'api').mockResolvedValueOnce(me).mockResolvedValueOnce({...c,version:3}).mockRejectedValueOnce(new apiClient.ApiError('Case changed. Refresh and review your draft.',409));
 render(createElement(QueryClientProvider,{client:new QueryClient()},createElement(DraftEditor,{title:'Conflict draft',fields:[{name:'note',label:'Conflict note'}],kind:'work',endpoint:'/test-conflict',build:raw=>raw,c,me})));
 fireEvent.change(screen.getByLabelText('Conflict note'),{target:{value:'Preserve this synthetic work'}});fireEvent.click(screen.getByRole('button',{name:'Validate & sync to server'}));
 expect(await screen.findByText('Pending sync · draft preserved')).toBeTruthy();const saved=await draftDb.drafts.where('caseId').equals(c.id).first();expect(saved?.baseVersion).toBe(2);expect(saved?.raw.note).toBe('Preserve this synthetic work');await draftDb.drafts.delete(saved!.id);apiMock.mockRestore();cleanup();
});
