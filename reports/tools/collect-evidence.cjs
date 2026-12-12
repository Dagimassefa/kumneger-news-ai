const fs = require('node:fs');
const cp = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const git = (...args) => cp.execFileSync('git', ['-c', `safe.directory=${root.replaceAll('\\','/')}`, ...args], {cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trimEnd();
const status = git('status','--porcelain').split('\n').filter(x=>x&&!x.slice(3).startsWith('reports/')).map(x=>({status:x.slice(0,2),file:x.slice(3),modifiedAt:fs.statSync(path.join(root,x.slice(3))).mtime.toISOString()}));
const audit = {
  reportPeriod:'October 12–16, 2026', timezone:'Africa/Nairobi', capturedAt:new Date().toISOString(),
  branch:git('branch','--show-current'), head:git('rev-parse','HEAD'),
  periodCommits:git('log','--all','--since=2026-10-12T00:00:00+03:00','--until=2026-10-16T23:59:59+03:00','--format=%h %aI %an %s'),
  history:git('log','--all','--format=%h %aI %an %s'),
  refs:git('branch','-avv'), reflog:git('reflog','--all','--date=iso','-25'), changes:status,
  note:'Local refs and reflog only. Push dates are not commit dates. Uncommitted changes have no reliable creation date; all present changes are included as requested.'
};
fs.writeFileSync(path.join(root,'reports/evidence/git-audit.json'),JSON.stringify(audit,null,2));
fs.writeFileSync(path.join(root,'reports/evidence/uncommitted-changes.patch'),git('diff','--no-ext-diff','--no-color'));
console.log(JSON.stringify({changedFiles:status.length,periodCommits:audit.periodCommits||'(none)',latest:audit.history.split('\n')[0]},null,2));
