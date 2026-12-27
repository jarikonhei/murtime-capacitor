import './alerts.js';
import {v4 as uuid} from 'uuid';
import {sha256} from '@noble/hashes/sha2';
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {KeepAwake} from '@capacitor-community/keep-awake';
import {SocialLogin} from '@capgo/capacitor-social-login';
import * as core from 'firebase/app';
import * as auth from 'firebase/auth';
import * as firestore from 'firebase/firestore';

if (Capacitor.isNativePlatform()) {
  // Custom WKWebView schemes may omit secure-context methods.
  if (!crypto.randomUUID) Object.defineProperty(crypto,"randomUUID",{value:()=>uuid()});
  if (!Object.hasOwn) Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const {webClientId,iOSClientId}=GOOGLE_CONFIG;
  const ios=Capacitor.getPlatform()==='ios';
  let initialized;
  async function prepare() {
    if (!webClientId || (ios && !iOSClientId)) {
      throw Object.assign(new Error('Missing OAuth client ID'),{code:'auth/native-setup'});
    }
    initialized ??= SocialLogin.initialize({google:{
      webClientId,mode:'online',...(ios ? {iOSClientId,iOSServerClientId:webClientId} : {})
    }}).catch(error=>{initialized=undefined;throw error});
    await initialized;
  }
  window.MurtimeNative={
    giftDigest:sha256,
    firebase:[core,auth,firestore],
    async google(scope) {
      await prepare();
      const {result}=await SocialLogin.login({provider:'google',options:scope?{scopes:[scope]}:{}});
      if (!result.idToken) throw new Error('No Google ID token');
      return result;
    },
    async signOut(){
      // Firebase already signed out. Clear any restored provider session, too.
      try {await prepare(); await SocialLogin.logout({provider:'google'})} catch {}
    },
    screenLock:{
      async request(){
        await KeepAwake.keepAwake();
        return {released:false, async release(){await KeepAwake.allowSleep();this.released=true}};
      }
    }
  };
  if (!ios) App.addListener('backButton',()=>{
    if (!window.back?.()) App.minimizeApp();
  });
}
