const test=require('node:test');
const assert=require('node:assert/strict');
const {delivery}=require('../notifications/functions/delivery');
test('push only for pending requests and unexpired invitations to the other member',()=>{
 const pair={members:['a','b'],accepted:false};
 assert.equal(delivery(pair,10,20).uid,'b');
 assert.equal(delivery(pair,10,86400010),undefined);
 pair.accepted=true;
 assert.equal(delivery(pair,10,20),undefined);
 pair.duo={id:'123',host:'b',at:{toMillis:()=>100},running:false};
 assert.deepEqual(delivery(pair,10,110),{uid:'a',id:'123',end:120100});
 assert.equal(delivery(pair,10,120100),undefined);
 pair.duo.running=true;
 assert.equal(delivery(pair,10,110),undefined);
 assert.equal(delivery(undefined,10,110),undefined);
});
