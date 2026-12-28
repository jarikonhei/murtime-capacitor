import {Capacitor,registerPlugin} from '@capacitor/core';
import {getFunctions,httpsCallable} from 'firebase/functions';
if(Capacitor.getPlatform()==='android'){
 const alerts=registerPlugin('StudyAlerts');
 let clock=null;
 let user,version=0,previous='';
 const input=document.createElement('input'),title=document.createElement('span'),info=document.createElement('small');
 input.type='checkbox';
 const tr=(ru,en,es)=>({ru,es}[document.documentElement.lang]||en);
 function label(){
  title.textContent=tr('Уведомления','Notifications','Notificaciones');
 }
 async function refresh(change=false){
  const n=++version,uid=user?.uid||'';
  info.textContent=tr('В 18:00, если ещё не занимались · Приглашения','6 pm if you haven’t studied · Invitations','18:00 si aún no has estudiado · Invitaciones');
  try{
   const result=await alerts[change?'configure':'state']({enabled:input.checked,uid});
   if(n!==version)return;
   input.checked=result.enabled;
   if(clock)alerts.timer(clock).catch(()=>{});
   if(!result.enabled){
    if(change&&input.dataset.wanted==='true')info.textContent=tr('Разрешите уведомления в Android','Allow notifications in Android settings','Permite notificaciones en Android');
    return;
   }
   if(!uid)return;
   if(!result.token)throw Error();
   await httpsCallable(getFunctions(),'registerStudyDevice')({token:result.token});
  }catch{
   if(n===version)info.textContent=tr('Проверьте подключение. Приглашения доступны в приложении','Check connection. Invitations available in app','Comprueba la conexión. Invitaciones en la app');
  }
 }
 window.studyAlerts={
  timer({active,watch,start,end,lang}){
   clock={active,watch,start,end,lang};
   alerts.timer(clock).catch(()=>{});
  },
  account(u){user=u;refresh()},
  invite(d){alerts.invitation({id:d.id,end:d.at.toMillis()+120000}).catch(()=>{})},
  streak(days,last){
   const lang=document.documentElement.lang;
   const value=lang+last+days;
   if(previous===value)return;
   previous=value;
   label();
   alerts.update({days,last,lang}).catch(()=>{previous=''});
  }
 };
 document.addEventListener('DOMContentLoaded',()=>{
  const row=document.createElement('label'),copy=document.createElement('span');
  copy.append(title,info);row.append(copy,input);
  document.getElementById('sound').closest('label').after(row);
  input.onchange=()=>{input.dataset.wanted=String(input.checked);refresh(true)};
  label();refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 });
}
