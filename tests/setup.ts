import {randomBytes} from 'node:crypto';
process.env.SESSION_SECRET??=randomBytes(48).toString('hex');
process.env.APP_ORIGIN??='http://localhost:3000';
process.env.DATABASE_URL??='postgresql://unused@127.0.0.1:55432/casetrack_test';
