// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import {it,expect} from 'vitest';
import {DraftDatabase,draftId,type Draft} from '../apps/web/src/lib/drafts';
it('persists drafts across database re-open and partitions users and organisations',async()=>{
 const name=`draft-test-${crypto.randomUUID()}`;const first=new DraftDatabase(name);const base:Draft={id:draftId('org-a','user-a','case-a','work'),orgId:'org-a',userId:'user-a',caseId:'case-a',reference:'SYNTHETIC',kind:'work',endpoint:'/cases/case-a/work',baseVersion:4,raw:{note:'Local only'},payload:{version:4,key:crypto.randomUUID(),note:'Local only'},updatedAt:new Date().toISOString()};await first.drafts.put(base);first.close();const reopened=new DraftDatabase(name);expect((await reopened.drafts.get(base.id))?.payload.key).toBe(base.payload.key);expect(await reopened.drafts.where('[orgId+userId]').equals(['org-a','user-b']).count()).toBe(0);expect(await reopened.drafts.where('[orgId+userId]').equals(['org-b','user-a']).count()).toBe(0);await reopened.drafts.where('[orgId+userId]').equals(['org-a','user-a']).delete();expect(await reopened.drafts.count()).toBe(0);await reopened.delete();
});
