import {it,expect} from 'vitest';
import {phaseDurations,csv} from '../apps/api/src/modules/reports/metrics';
import {businessDate} from '../packages/contracts/src/index';
it('separates elapsed waiting/active phases and controls turnaround boundaries',()=>{const at=(hours:number)=>new Date(Date.UTC(2026,0,1,hours));const events=[{kind:'case.received',createdAt:at(0)},{kind:'case.assigned',createdAt:at(1)},{kind:'inspection.completed',createdAt:at(2)},{kind:'repair.started',createdAt:at(4)},{kind:'repair.ready',createdAt:at(6)},{kind:'case.closed',createdAt:at(8)}];expect(phaseDurations(events,at(10))).toEqual({turnaroundMinutes:480,activePhaseMinutes:180,waitingMinutes:300});expect(phaseDurations([],at(10))).toBeNull();});
it('escapes CSV delimiters and spreadsheet formulas including whitespace prefixes',()=>{expect(csv([['=1+1','  @SUM(1)','a,"b"']])).toBe('"\'=1+1","\'  @SUM(1)","a,""b"""');});
it('uses the organisation timezone for date-filter defaults across UTC midnight',()=>{expect(businessDate(new Date('2026-12-31T20:00:00Z'),'Asia/Kolkata')).toBe('2027-01-01');expect(businessDate(new Date('2026-12-31T20:00:00Z'),'America/New_York')).toBe('2026-12-31');});
