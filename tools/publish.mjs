import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
for (const repo of ['.','../murtime']) {
  if (git('-C',repo,'branch','--show-current')!=='main'||git('-C',repo,'status','--porcelain'))
    throw Error('Commit pending work on main in '+repo+' first.');
  const name=repo==='.'?'murtime-capacitor':'murtime';
  if (!git('-C',repo,'remote','get-url','--push','origin').replace(/\.git$/,'').endsWith('jarikonhei/'+name))
    throw Error('Unexpected origin in '+repo);
}
execFileSync(process.execPath,['tools/snapshot.mjs','--local'],{stdio:'inherit'});
execFileSync(process.execPath,[process.env.npm_execpath,'run','sync:pinned'],{stdio:'inherit'});
const sha=readFileSync('web-revision.txt','utf8').trim();
if (git('-C','../murtime','rev-parse','HEAD')!==sha) throw Error('Web HEAD moved during build');
git('add','--','web','web-revision.txt');
if (git('diff','--cached','--name-only')) git('commit','-m','Sync Murtime web '+sha.slice(0,10));
git('-C','../murtime','push','--atomic','origin','main','main:gh-pages');
git('push','origin','main');
console.log('Published web '+sha+' and native '+git('rev-parse','HEAD'));
