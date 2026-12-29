import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const web=resolve(process.argv[3]||join(here,'../../web'));
const dest=resolve(process.argv[2]);
const app=join(dest,'resources/app');
mkdirSync(app,{recursive:true});
for(const f of ['preload.cjs','mini.cjs','main.cjs','widget.js','widget.css','offline.html'])copyFileSync(join(here,f),join(app,f));
for(const f of ['catalog.js','truffle.js','style.css','shop.css','icon-192.png'])copyFileSync(join(web,f),join(app,f));
const read=file=>readFileSync(file,'utf8');
const page=read(join(web,'index.html'));
const land=page.match(/<svg id="land"[\s\S]+?<\/svg>\s*<\/div>\s*<div id="homeTools">/)[0].split('</div>')[0];
const paw=page.match(/<symbol id="paw"[\s\S]+?<\/symbol>/)[0];
writeFileSync(join(app,'widget.html'),read(join(here,'widget.html')).replace('<!--cat-->',()=>'<svg width="0" height="0">'+paw+'</svg>'+land));
writeFileSync(join(app,'package.json'),JSON.stringify({name:'murtime',productName:'Murtime',version:'1.4.0',main:'main.cjs'}));
const cleanup=[];
function list(folder){
 for(const f of readdirSync(join(dest,folder),{withFileTypes:true})){
  const rel=join(folder,f.name);
  if(f.isDirectory())list(rel);
  cleanup.push((f.isDirectory()?'RMDir':'Delete')+' "$INSTDIR\\'+rel.replaceAll('/','\\')+'"');
 }
}
list('');
writeFileSync(join(dest,'../cleanup.nsh'),cleanup.join('\n'));
