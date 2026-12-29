const {app, BrowserWindow, ipcMain, screen, session} = require('electron');
const path = require('node:path');
const home = 'https://jarikonhei.github.io/murtime/';
const auth = ['https://murtime-3f313.firebaseapp.com/', 'https://accounts.google.com/'];
let main, mini, clock = {active:false};
const prefs = {sandbox:true, contextIsolation:true, nodeIntegration:false, backgroundThrottling:false};
let anchor,position;
function fit(point,area){
 return {x:Math.round(Math.max(area.x,Math.min(point.x,area.x+area.width-176))),
  y:Math.round(Math.max(area.y,Math.min(point.y,area.y+area.height-232)))};
}
ipcMain.on('move-widget',(e,action,x,y)=>{
 if(!mini||e.sender!==mini.webContents)return;
 if(action==='start'&&Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=176&&y<=232){
  anchor={x,y};return;
 }
 if(action==='end'){anchor=null;return}
 if(!anchor||action!=='move')return;
 const cursor=screen.getCursorScreenPoint();
 position=fit({x:cursor.x-anchor.x,y:cursor.y-anchor.y},screen.getDisplayNearestPoint(cursor).workArea);
 mini.setPosition(position.x,position.y);
});
function dismiss(){
 anchor=null;
 const old = mini;
 mini = null;
 old?.destroy();
}
function restore(){
 main.restore();
 main.focus();
 dismiss();
}
function minimized(){
 if (mini) return;
 const {x,y,width,height} = screen.getDisplayMatching(main.getBounds()).workArea;
 const origin=position?fit(position,screen.getDisplayNearestPoint(position).workArea):{x:x+width-186,y:y+height-240};
 const w = mini = new BrowserWindow({
  width:176, height:232, ...origin,
  frame:false, transparent:true, alwaysOnTop:true, skipTaskbar:true,
  resizable:false, show:false, webPreferences:{...prefs,preload:path.join(__dirname,'mini.cjs')}
 });
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 w.webContents.on('will-navigate',e=>e.preventDefault());
 w.once('closed',()=>{if(mini===w) mini=null});
 w.once('ready-to-show',()=>{
  if(w!==mini) return;
  w.webContents.send('update',clock);
  w.showInactive();
 });
 w.loadFile('widget.html');
}
ipcMain.on('restore',e=>{if(e.sender===mini?.webContents)restore()});
ipcMain.on('dismiss',e=>{if(e.sender===mini?.webContents)dismiss()});
ipcMain.on('clock',(e,data)=>{
 if(e.sender!==main?.webContents || !e.senderFrame?.url.startsWith(home) || !data)return;
 clock={active:!!data.active, dead:!!data.dead, watch:!!data.watch};
 for(const k of ['start','end'])clock[k]=Number.isSafeInteger(data[k])?data[k]:0;
 for(const k of ['skin','hat','suit','lang'])clock[k]=typeof data[k]==='string'&&/^[a-zA-Z0-9_-]{1,36}$/.test(data[k])?data[k]:'';
 mini?.webContents.send('update',clock);
});
function launch(){
 app.setAppUserModelId('io.github.jarikonhei.murtime');
 session.defaultSession.setPermissionRequestHandler((wc,p,cb)=>cb(p==='notifications'&&wc===main?.webContents));
 main=new BrowserWindow({title:'Murtime',icon:path.join(__dirname,'icon-192.png'),
  width:1180,height:790,minWidth:370,minHeight:550,autoHideMenuBar:true,
  webPreferences:{...prefs,preload:path.join(__dirname,'preload.cjs')}});
 main.removeMenu();
 main.webContents.setWindowOpenHandler(({url})=>auth.some(a=>url.startsWith(a))?
  {action:'allow',overrideBrowserWindowOptions:{autoHideMenuBar:true,webPreferences:prefs}}:{action:'deny'});
 main.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(home))e.preventDefault()});
 main.on('minimize',minimized);
 main.on('restore',dismiss);
 main.on('closed',()=>{main=null;dismiss();app.quit()});
 main.loadURL(home).catch(()=>{
  if(main)main.loadFile('offline.html');
 });
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(main)restore()});
 app.whenReady().then(launch);
}
