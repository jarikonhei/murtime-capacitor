const {contextBridge,ipcRenderer}=require('electron');
if(process.isMainFrame && location.href.startsWith('https://jarikonhei.github.io/murtime/')){
 contextBridge.exposeInMainWorld('murDesktop',{timer:data=>ipcRenderer.send('clock',data)});
}
