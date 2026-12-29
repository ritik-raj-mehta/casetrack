import {execFileSync} from 'node:child_process';
const files=execFileSync('git',['diff','--cached','--name-only','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const forbidden=files.filter(f=>/(^|\/)(\.env(\..*)?|.*\.(pem|key)|db-credentials\.json)$/.test(f) && !f.endsWith('.env.example'));
const diff=execFileSync('git',['diff','--cached','--no-ext-diff','--unified=0'],{encoding:'utf8',maxBuffer:20e6});
const added=diff.split('\n').filter(l=>l.startsWith('+')&&!l.startsWith('+++')).join('\n');
const secret=/(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|postgres(?:ql)?:\/\/[^\s:@]+:(?!PASSWORD@|\$\{)[^\s@]{8,}@)/.test(added);
if(forbidden.length||secret){console.error('Staged secret inspection failed. Inspect staged files without printing credentials.');process.exit(1);}
console.log(`Staged secret inspection passed (${files.length} files). Manual diff review still required.`);
