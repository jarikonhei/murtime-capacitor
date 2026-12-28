const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('widget',{
 onState:fn=>ipcRenderer.on('update',(_,clock)=>fn(clock)),
 restore:()=>ipcRenderer.send('restore'),
 dismiss:()=>ipcRenderer.send('dismiss')
});
