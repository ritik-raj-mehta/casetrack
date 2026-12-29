import {describe,it,expect} from 'vitest';
import {estimateTotal,warrantyActive,overdue,draftConflict,approvalEligible} from '../packages/contracts/src/index';
describe('domain boundaries',()=>{
  it('calculates bounded minor-unit totals and rejects excess coverage',()=>{const lines=[{description:'Labour',quantity:3,unitMinor:125,partId:null}];expect(estimateTotal(lines,25,50).totalMinor).toBe(300);expect(()=>estimateTotal(lines,0,400)).toThrow();});
  it('uses an exclusive warranty expiry and inclusive purchase date',()=>{expect(warrantyActive('2026-01-01',1,new Date('2026-01-01T00:00Z'))).toBe(true);expect(warrantyActive('2026-01-01',1,new Date('2026-01-02T00:00Z'))).toBe(false);});
  it('rejects stale, expired and already-decided estimate versions',()=>{const now=new Date('2026-01-01T00:00Z');const later=new Date('2026-01-02T00:00Z');expect(approvalEligible('a','a',later,now,false)).toBe(true);expect(approvalEligible('a','b',later,now,false)).toBe(false);expect(approvalEligible('a','a',now,now,false)).toBe(false);expect(approvalEligible('a','a',later,now,true)).toBe(false);});
  it('calculates overdue from timestamps and preserves terminal history',()=>{expect(overdue('2026-01-01','in_repair',new Date('2026-01-02'))).toBe(true);expect(overdue('2026-01-01','closed',new Date('2026-01-02'))).toBe(false);expect(draftConflict(2,3)).toBe(true);});
});
