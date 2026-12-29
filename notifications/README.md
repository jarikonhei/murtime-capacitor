# Android 1.4.0

Put the matching Firebase Android google-services.json in android/app/ before npm run apk. Without this file the daily reminder, widget and live in-app alerts still work, but FCM is unavailable. Enable Firebase Cloud Messaging HTTP v1 and deploy on Blaze using Node 22 and Firebase CLI from this folder.

```sh
npm --prefix functions install
firebase deploy --only functions:murtime-alerts --project murtime-3f313
```

Keep studyDevices private (the existing rules deny access). Configure Firestore TTL for studyDevices.expires to remove stale tokens. Include device registration token, UID and 30 day expiry in the privacy notice before release and remove device records on account deletion. Disabling notifications locally suppresses delivery immediately. Server registrations expire independently. No task titles or friend names in push messages.

On two Android devices sign in as confirmed friends and enable notifications under Settings. Send a study invitation while the recipient is on the home screen. Check that tapping opens Murtime, the banner permits accepting, and expired invites vanish after two minutes. Check permission denial, sign-out, reboot and timezone changes. Add the 2x1 widget, complete a session and check the tick and no reminder that day. The OS can delay alarms and widget updates in power saving mode. Force stop suspends delivery until reopen.

Publish the matching firestore.rules from the web repository before testing friends and the WebRTC handshake. Android settings now include a local test and a link to notification settings. The reminders, timer and agenda widgets are local. Study and friend requests while the application is closed require both deployed functions. The agenda widgets cache upcoming task titles and dates in private application preferences.

Before distributing an update, keep the same signing identity, increment versionCode, and run tools/check-update.sh new.apk previous.apk with ANDROID_HOME and JAVA_HOME set. The certificate check targets the 1.3.x sideload builds. Store the keystore securely outside Git.
