package io.github.jarikonhei.murtime;

import android.app.*;
import android.content.*;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.google.firebase.messaging.*;
import java.util.Map;
public class StudyMessages extends FirebaseMessagingService {
    @Override public void onMessageReceived(RemoteMessage message){
        Map<String,String> d=message.getData();
        if(!StreakWidget.prefs(this).getString("uid","").equals(d.get("uid")))return;
        try{StreakWidget.invite(this,d.get("id"),Long.parseLong(d.get("end")));}
        catch(NumberFormatException ignored){}
    }
}
