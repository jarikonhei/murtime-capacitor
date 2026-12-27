import {build} from 'esbuild';
import {readFileSync,writeFileSync,existsSync,rmSync,cpSync} from 'node:fs';

const read=file=>readFileSync(file,'utf8');
const config=JSON.parse(read(existsSync('google.config.json')?'google.config.json':'google.config.example.json'));
const webClientId=process.env.MURTIME_WEB_CLIENT_ID||config.webClientId||'1003029615491-gm00l1kirpr7ltcvuujjrt1sio3vgu5i.apps.googleusercontent.com';
const iOSClientId=process.env.MURTIME_IOS_CLIENT_ID||config.iOSClientId||'1003029615491-6hdves718jcfd0jp7ftf0ekmf85bff97.apps.googleusercontent.com';
for (const id of [webClientId,iOSClientId]) {
  if (id && !/^[0-9]+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(id)) throw Error('Invalid public Google client ID');
}
const plist='ios/App/App/Info.plist';
const urls=iOSClientId ? '<key>CFBundleURLTypes</key><array><dict><key>CFBundleURLSchemes</key><array><string>'+iOSClientId.split('.').reverse().join('.')+'</string></array></dict></array>' : '';
const marker=/<!-- GOOGLE:BEGIN -->[\s\S]*?<!-- GOOGLE:END -->/;
if(!marker.test(read(plist))) throw Error('Missing Google URL marker in Info.plist');
writeFileSync(plist,read(plist).replace(marker,'<!-- GOOGLE:BEGIN -->'+urls+'<!-- GOOGLE:END -->'));

const html=read('web/index.html');
const firstScript='<script src="language.js">';
if (!html.includes(firstScript)) throw Error('Check the native bridge entry point');
rmSync('www',{recursive:true,force:true});
cpSync('web','www',{recursive:true,filter:p=>!/[\\/](tests|sw\.js)$/.test(p)});
writeFileSync('www/index.html',html.replace(firstScript,'<script src="native.js"></script>\n'+firstScript));
// Keep the shared web snapshot untouched. Fail builds if integration points move.
function hook(file,marker,code){
 const path='www/'+file, source=read(path);
 if(source.split(marker).length!==2)throw Error('Check notification hook: '+file);
 writeFileSync(path,source.replace(marker,marker+'\n '+code));
}
hook('app.js',"$('streakValue').textContent=current;",'window.studyAlerts?.streak(current,current?key(done?today:dateAt(today,-1)):"");');
hook('cloud.js','async function attach(user,retry=false){','window.studyAlerts?.account(user);');
hook('together.js','if(incoming.length){','window.studyAlerts?.invite(incoming[0].duo);');
await build({
  entryPoints:['native/bridge.js'],outfile:'www/native.js',bundle:true,format:'iife',platform:'browser',
  minify:true,target:['safari15','chrome90'],legalComments:'external',
  define:{GOOGLE_CONFIG:JSON.stringify({webClientId,iOSClientId}),'process.env.NODE_ENV':'"production"'}
});
console.log('Built offline package from '+read('web-revision.txt').trim());
