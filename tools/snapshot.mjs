import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync, renameSync, existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';

const remote='https://github.com/jarikonhei/murtime.git';
const local=process.argv.includes('--local');
const tmp=mkdtempSync(join(tmpdir(),'murtime-'));
const repo=local?'../murtime':join(tmp,'source');
const git=(...args)=>execFileSync('git',['-C',repo,...args],{maxBuffer:64*1024*1024});
try {
  if (!local) execFileSync('git',['clone','-q','--depth=1','--branch','main',remote,repo]);
  if (git('status','--porcelain').length || git('branch','--show-current').toString().trim()!=='main')
    throw Error('Commit shared changes on the web main branch first');
  if (execFileSync('git',['status','--porcelain','--','web','web-revision.txt']).length)
    throw Error('Snapshot already modified. Review and commit it before importing again.');
  const rev=git('rev-parse','HEAD').toString().trim();
  const files=git('ls-tree','-r','--name-only',rev).toString().trim().split('\n');
  if (!files.includes('app.js')||!files.includes('index.html')) throw Error('Invalid web source');
  const stage=mkdtempSync('.snapshot-');
  for (const name of files) {
    if (!/^(?:[\w.-]+\.(?:js|css|html|webmanifest|png|wav)|OFL.txt|sounds\/[\w.-]+\.mp3|tests\/[\w.-]+\.test\.cjs)$/.test(name)) continue;
    const out=join(stage,name);
    mkdirSync(dirname(out),{recursive:true});
    writeFileSync(out,git('show',rev+':'+name));
  }
  if (existsSync('web')) rmSync('web',{recursive:true});
  renameSync(stage,'web');
  writeFileSync('web-revision.txt',rev+'\n');
  console.log('Murtime web',rev);
} finally {
  rmSync(tmp,{recursive:true,force:true});
}
