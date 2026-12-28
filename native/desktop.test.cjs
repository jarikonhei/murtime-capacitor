const test=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

test('minimize, dismiss and restore never send a stop command or expose profile data',async()=>{
 const app=Object.assign(new EventEmitter(),{requestSingleInstanceLock:()=>true,whenReady:()=>Promise.resolve(),setAppUserModelId(){}});
 const ipcMain=new EventEmitter(),windows=[];
 class Window extends EventEmitter{
  constructor(options){
   super();
   this.options=options;
   this.webContents=Object.assign(new EventEmitter(),{setWindowOpenHandler(){},send:(event,data)=>this.last={event,data}});
   windows.push(this);
  }
  loadURL(){return Promise.resolve()}
  loadFile(){}
  getBounds(){return {}}
  showInactive(){this.shown=true}
  destroy(){this.emit('closed');this.destroyed=true}
  restore(){this.emit('restore')}
  focus(){this.focused=true}
  removeMenu(){}
 }
 const electron={app,ipcMain,BrowserWindow:Window,session:{defaultSession:{setPermissionRequestHandler(){}}},
  screen:{getDisplayMatching:()=>({workArea:{x:0,y:0,width:1920,height:1000}})}};
 vm.runInNewContext(readFileSync(__dirname+'/windows/main.cjs','utf8'),{__dirname,require:id=>id==='electron'?electron:require(id)});
 await new Promise(r=>setImmediate(r));
 const [main]=windows;
 const frame={url:'https://jarikonhei.github.io/murtime/'};
 ipcMain.emit('clock',{sender:main.webContents,senderFrame:frame},{active:true,start:123,watch:true,skin:'snow',email:'private'});
 main.emit('minimize');
 const mini=windows[1];
 mini.emit('ready-to-show');
 assert.ok(mini.shown&&mini.options.alwaysOnTop);
 assert.equal(mini.last.data.email,undefined);
 assert.equal(mini.last.data.skin,'snow');
 ipcMain.emit('dismiss',{sender:mini.webContents});
 assert.ok(mini.destroyed&&!main.focused);
 main.emit('minimize');
 const second=windows[2];
 second.emit('ready-to-show');
 assert.equal(second.last.data.start,123);
 ipcMain.emit('restore',{sender:second.webContents});
 assert.ok(second.destroyed&&main.focused);
});
