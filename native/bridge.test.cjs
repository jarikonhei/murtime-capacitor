const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const {runInNewContext}=require('node:vm');

test('all cached PWA resources and soundtracks are in the native snapshot',()=>{
  const sw=readFileSync('web/sw.js','utf8');
  const resources=runInNewContext(sw.match(/const resources = (\[[^;]+\]);/)[1]);
  for (const file of resources) assert.ok(existsSync('web/'+file),file);
  const audio=readFileSync('web/ambience.js','utf8');
  for (const name of ['birds','crickets','bells','fire','gulls','ice','river','sand','street','surf','waves','wind','woods']) {
    assert.ok(audio.includes(name) && existsSync('web/sounds/'+name+'.mp3'),name);
  }
});

async function mockAccount() {
  const auth={currentUser:null};
  const scopes=[];
  const api={
    initializeAuth:()=>auth,onAuthStateChanged(){},
    GoogleAuthProvider:{credential:id=>id},
    signInWithCredential:async(a,uid)=>{a.currentUser={uid}},
    reauthenticateWithCredential:async(user,uid)=>({user:{uid}}),
    signOut:async a=>{a.currentUser=null}
  };
  const native={
    firebase:[{initializeApp(){}},api,{initializeFirestore(){}}],
    uid:'owner',scopes,
    async google(scope){scopes.push(scope);return {idToken:this.uid,accessToken:{token:'tasks.token'}}},
    async signOut(){this.loggedOut=true}
  };
  const cloud=runInNewContext(readFileSync('web/cloud.js','utf8')+'\nstudyCloud',{window:{MurtimeNative:native}});
  const action=await cloud.connect({},{});
  await action();
  return {native,action,auth};
}

test('native sign-in requests Tasks only on demand and signs out both sessions',async()=>{
  const {action,native,auth}=await mockAccount();
  assert.equal(auth.currentUser.uid,'owner');
  assert.deepEqual(native.scopes,[undefined]);
  assert.equal(await action.authorizeTasks('owner'),'tasks.token');
  assert.equal(native.scopes[1],'https://www.googleapis.com/auth/tasks');
  await action();
  assert.equal(auth.currentUser,null);
  assert.ok(native.loggedOut);
});

test('a different Google account cannot supply the planner token',async()=>{
  const {native,action}=await mockAccount();
  native.uid='other';
  await assert.rejects(action.authorizeTasks('owner'),{code:'auth/user-mismatch'});
  await assert.rejects(action.authorizeTasks('other'),{code:'auth/user-mismatch'});
});
