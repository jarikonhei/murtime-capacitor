const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {onDocumentWritten}=require('firebase-functions/v2/firestore');
const {createHash}=require('node:crypto');
initializeApp();
const db=getFirestore();
// Server-only collection. No client Firestore rules should grant access.
const devices=db.collection('studyDevices');
exports.registerStudyDevice=onCall({maxInstances:3},async req=>{
 const token=req.data?.token;
 if(req.auth?.token.firebase?.sign_in_provider!=='google.com')throw new HttpsError('unauthenticated','Sign in');
 if(typeof token!=='string'||!/^[-_a-zA-Z0-9:]{40,4096}$/.test(token))throw new HttpsError('invalid-argument','Token');
 const ref=devices.doc(createHash('sha256').update(token).digest('hex'));
 const old=(await ref.get()).data();
 if(old?.uid!==req.auth.uid||old.expires.toMillis()<Date.now()+29*86400000)
  await ref.set({uid:req.auth.uid,token,expires:Timestamp.fromMillis(Date.now()+30*86400000)});
 return true;
});
exports.studyInvitation=onDocumentWritten({document:'links/{pair}',maxInstances:3},async event=>{
 const after=event.data?.after.data(),d=after?.duo;
 if(!after?.accepted||!d||d.running||!after.members.includes(d.host))return;
 const uid=after.members.find(x=>x!==d.host);
 const end=d.at.toMillis()+120000;
 if(end<=Date.now())return;
 const rows=await devices.where('uid','==',uid).limit(50).get();
 const current=(await event.data.after.ref.get()).data()?.duo;
 if(!current||current.running||current.id!==d.id)return;
 await Promise.all(rows.docs.map(async row=>{
  const {token,expires}=row.data();
  const ttl=end-Date.now();
  if(ttl<=0||expires.toMillis()<=Date.now())return;
  try{
   await getMessaging().send({token,data:{uid,id:d.id,end:String(end)},android:{priority:'high',ttl}});
  }catch(error){
   if(error.code==='messaging/registration-token-not-registered')await row.ref.delete({lastUpdateTime:row.updateTime});
   else throw error;
  }
 }));
});
