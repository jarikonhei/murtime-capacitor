// Invitations contain only an opaque ID, recipient and expiry, never study content.
function delivery(after,createdAt,now){
 if(!after||after.members?.length!==2)return;
 const [a,b]=after.members;
 if(after.accepted===false&&createdAt){
  const end=createdAt+86400000;
  if(end>now)return {uid:b,id:'friend-'+createdAt,end};
  return;
 }
 const d=after.duo;
 if(!after.accepted||!d||d.running||!after.members.includes(d.host))return;
 const end=d.at.toMillis()+120000;
 if(end>now)return {uid:a===d.host?b:a,id:d.id,end};
}
module.exports={delivery};
