const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('widget',{
 onState:fn=>ipcRenderer.on('update',(_,clock)=>fn(clock)),
 move:(action,x,y)=>ipcRenderer.send('move-widget',action,x,y),
 restore:()=>ipcRenderer.send('restore'),
 dismiss:()=>ipcRenderer.send('dismiss')
});
